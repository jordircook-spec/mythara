import Capacitor
import Foundation
import StoreKit

/// The App Store. The phone itself checks every purchase, so there is no server and nothing about the player leaves the device.
@objc(ShopPlugin)
public class ShopPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "ShopPlugin"
    public let jsName = "Shop"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "products", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "buy", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "owned", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "restore", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "rate", returnType: CAPPluginReturnPromise)
    ]
    private var watching: Task<Void, Never>?

    /// Purchases that finish outside the game: approved by a parent, refunded, or made on another device.
    override public func load() {
        watching = Task { [weak self] in
            for await update in Transaction.updates {
                guard case .verified(let bought) = update else { continue }
                await bought.finish()
                self?.notifyListeners("changed", data: ["id": bought.productID, "gone": bought.revocationDate != nil])
            }
        }
    }

    deinit { watching?.cancel() }

    @objc func products(_ call: CAPPluginCall) {
        let ids = call.getArray("ids", String.self) ?? []
        Task {
            do {
                let found = try await Product.products(for: ids)
                call.resolve(["products": found.map { ["id": $0.id, "name": $0.displayName, "price": $0.displayPrice] }])
            } catch {
                call.reject("The App Store could not be reached", nil, error)
            }
        }
    }

    @objc func buy(_ call: CAPPluginCall) {
        guard let id = call.getString("id") else { return call.reject("Nothing was asked for") }
        Task {
            do {
                guard let product = try await Product.products(for: [id]).first else { return call.resolve(["state": "missing"]) }
                call.resolve(["state": try await self.pay(for: product)])
            } catch {
                call.reject("The purchase did not go through", nil, error)
            }
        }
    }

    @MainActor
    private func pay(for product: Product) async throws -> String {
        switch try await product.purchase() {
        case .success(.verified(let bought)):
            await bought.finish()
            return "bought"
        case .success(.unverified):
            return "unverified"
        case .userCancelled:
            return "cancelled"
        case .pending:
            return "pending"
        @unknown default:
            return "unverified"
        }
    }

    @objc func owned(_ call: CAPPluginCall) {
        Task { call.resolve(["ids": await Self.owned()]) }
    }

    @objc func restore(_ call: CAPPluginCall) {
        Task {
            do {
                try await AppStore.sync()
                call.resolve(["ids": await Self.owned()])
            } catch {
                call.reject("The App Store could not be reached", nil, error)
            }
        }
    }

    /// Apple's own small box with the stars in it. Apple decides whether it is really shown.
    @objc func rate(_ call: CAPPluginCall) {
        Task { @MainActor in
            if let scene = self.bridge?.viewController?.view.window?.windowScene { AppStore.requestReview(in: scene) }
            call.resolve()
        }
    }

    /// Everything paid for once and not refunded. The game asks for this on its way in, so anything Apple still thinks is on its way is signed for here.
    private static func owned() async -> [String] {
        for await waiting in Transaction.unfinished {
            if case .verified(let bought) = waiting { await bought.finish() }
        }
        var ids: [String] = []
        for await entitlement in Transaction.currentEntitlements {
            if case .verified(let bought) = entitlement, bought.revocationDate == nil { ids.append(bought.productID) }
        }
        return ids
    }
}
