import StoreKit
import StoreKitTest
import UIKit
import WebKit
import XCTest

/// Buys things in the real app, by pressing its real buttons, from the practice App Store that comes with Xcode.
/// None of this is in the app people get.
@MainActor
final class ShopTests: XCTestCase {
    struct Missing: Error, CustomStringConvertible { let description: String }

    private var shop: SKTestSession!
    private var web: WKWebView!

    override func setUp() async throws {
        guard let shelf = Bundle(for: ShopTests.self).url(forResource: "Practice", withExtension: "storekit") else { throw Missing(description: "Practice.storekit is not in the tests") }
        do {
            shop = try SKTestSession(contentsOf: shelf)
        } catch {
            throw XCTSkip("NO PRACTICE SHOP: it would not open: \(error)")
        }
        shop.resetToDefaultState()
        shop.disableDialogs = true
        shop.clearTransactions()
        let found = try await Product.products(for: ["com.starmendgame.keeper", "com.starmendgame.looks", "com.starmendgame.tip"])
        guard found.count == 3 else { throw XCTSkip("NO PRACTICE SHOP: \(found.count) of 3 things on the shelf") }
        try await arrive()
    }

    func testBuying() async throws {
        try await see("three prices", "['Lantern Keeper', 'Three more heroes', 'Leave a tip'].every((t) => /[0-9]/.test(button(t)?.textContent ?? ''))")
        print("PRICES:", try await js("return ['Lantern Keeper', 'Three more heroes', 'Leave a tip'].map((t) => button(t).textContent).join(' ')"))

        // Apple asks for a picture of what is on sale, too (promo/app-store/lamp)
        try await see("no messages in the way", "!document.querySelector('.toasts')?.textContent")
        _ = try await js("panel('Lantern Keeper').scrollIntoView(); return ''")
        try await Task.sleep(nanoseconds: 1_500_000_000)
        let picture = XCTAttachment(image: try await web.takeSnapshot(configuration: nil))
        picture.name = "shop"
        picture.lifetime = .keepAlways
        add(picture)

        // paid once, kept for good
        try await press("Lantern Keeper")
        try await see("the lamp become the player's", "panel('Lantern Keeper').textContent.includes('Yours.')")
        try await see("the lamp stay lit", "panel('Lamp oil').textContent.includes('never needs filling')")
        web.reload()
        try await Task.sleep(nanoseconds: 2_000_000_000)
        try await arrive()
        try await see("the lamp still theirs after opening the game again", "panel('Lantern Keeper').textContent.includes('Yours.')")

        // a tip can be left more than once, and buys nothing
        for _ in 1...2 {
            try await press("Leave a tip")
            try await see("thanks for the tip", "document.body.textContent.includes('That was kind, and it helps.')")
            try await see("the thanks go away", "!document.body.textContent.includes('That was kind, and it helps.')")
        }
        try await see("the tip still for sale", "/[0-9]/.test(button('Leave a tip')?.textContent ?? '')")

        // Apple gives somebody their money back
        guard let keeper = shop.allTransactions().first(where: { $0.productIdentifier == "com.starmendgame.keeper" }) else { throw Missing(description: "the shop has no record of the sale") }
        try shop.refundTransaction(identifier: keeper.identifier)
        try await see("the lamp for sale again after a refund", "/[0-9]/.test(button('Lantern Keeper')?.textContent ?? '')")
    }

    func testAskingAParent() async throws {
        shop.askToBuyEnabled = true
        try await press("Three more heroes")
        try await see("the game say that it is waiting", "document.body.textContent.includes('Waiting for somebody to approve it')")
        try await see("nothing handed over yet", "!panel('Three more heroes').textContent.includes('Yours.')")
        guard let asked = shop.allTransactions().first(where: { $0.pendingAskToBuyConfirmation }) else { throw Missing(description: "nobody was asked") }
        try shop.approveAskToBuyTransaction(identifier: asked.identifier)
        do {
            try await see("the heroes turn up by themselves", "panel('Three more heroes').textContent.includes('Yours.')", within: 20)
            print("APPROVED: it turned up by itself")
        } catch {
            // the practice shop does not always say so out loud: come back to the game, as somebody would after asking
            var owned: [String] = []
            for await entitlement in Transaction.currentEntitlements { owned.append(entitlement.unsafePayloadValue.productID) }
            print("APPROVED: nobody said so. The shop's list:", shop.allTransactions().map { "\($0.productIdentifier) \($0.state.rawValue) waiting=\($0.pendingAskToBuyConfirmation)" }, "owned:", owned)
            NotificationCenter.default.post(name: UIApplication.willEnterForegroundNotification, object: nil)
            try await see("the heroes there on coming back to the game", "panel('Three more heroes').textContent.includes('Yours.')")
            print("APPROVED: it was there on coming back to the game")
        }
    }

    func testRestoring() async throws {
        _ = try await js("[...document.querySelectorAll('button')].find((b) => b.textContent === 'Restore what I bought').click(); return ''")
        try await see("an answer about nothing", "document.body.textContent.includes('Nothing has been bought with this Apple account')")
        try await press("Three more heroes")
        try await see("the heroes bought", "panel('Three more heroes').textContent.includes('Yours.')")
        _ = try await js("[...document.querySelectorAll('button')].find((b) => b.textContent === 'Restore what I bought').click(); return ''")
        try await see("an answer about something", "document.body.textContent.includes('Everything you bought is back')")
    }

    // MARK: getting about

    /// to the page with the shop on it, making a hero on the way if there is none
    private func arrive() async throws {
        let end = Date().addingTimeInterval(60)
        while web == nil {
            web = UIApplication.shared.connectedScenes.compactMap { $0 as? UIWindowScene }.flatMap(\.windows).lazy.compactMap { Self.page(in: $0) }.first
            if web == nil, Date() > end { throw Missing(description: "the app never put a page up") }
            try await Task.sleep(nanoseconds: 300_000_000)
        }
        try await see("the front door or a hero", "document.querySelector('#begin-name, #main h1')", within: 90)
        if try await js("return !!document.querySelector('#begin-name')") == "true" {
            _ = try await js("const n = document.querySelector('#begin-name'); n.value = 'Pip'; n.dispatchEvent(new Event('input', { bubbles: true })); return ''")
            try await Task.sleep(nanoseconds: 500_000_000)
            _ = try await js("document.querySelector('.begin button[type=submit]').click(); return ''")
            try await see("the hero begin", "document.querySelector('#main h1')")
        }
        // away and back, so that the page asks the shop afresh
        _ = try await js("location.hash = 'home'; return ''")
        try await Task.sleep(nanoseconds: 700_000_000)
        _ = try await js("location.hash = 'lamp'; return ''")
        try await see("the lamp", "panel('Lamp oil')")
    }

    private static func page(in view: UIView) -> WKWebView? {
        if let found = view as? WKWebView { return found }
        for inner in view.subviews { if let found = page(in: inner) { return found } }
        return nil
    }

    private func press(_ title: String) async throws {
        try await see("a price on \(title)", "button('\(title)') && !button('\(title)').disabled && /[0-9]/.test(button('\(title)').textContent)")
        _ = try await js("button('\(title)').click(); return ''")
    }

    private func js(_ code: String) async throws -> String {
        let whole = """
        String((() => {
          const panel = (t) => [...document.querySelectorAll('.panel')].find((p) => p.querySelector('h2')?.textContent === t), button = (t) => panel(t)?.querySelector('button.btn');
          \(code)
        })())
        """
        return try await withCheckedThrowingContinuation { (done: CheckedContinuation<String, Error>) in
            web.evaluateJavaScript(whole) { value, error in
                if let error { done.resume(throwing: error) } else { done.resume(returning: value as? String ?? "") }
            }
        }
    }

    private func see(_ what: String, _ test: String, within seconds: Double = 45) async throws {
        let end = Date().addingTimeInterval(seconds)
        while Date() < end {
            // the page may be between two pages
            if let answer = try? await js("return !!(\(test))"), answer == "true" { return }
            try await Task.sleep(nanoseconds: 250_000_000)
        }
        let page = (try? await js("return document.body.innerText.slice(0, 1200)")) ?? "nothing"
        throw Missing(description: "never saw \(what). The page said: \(page)")
    }
}
