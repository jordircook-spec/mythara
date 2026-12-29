import Capacitor
import Foundation
import GoogleMobileAds
import UIKit
import UserMessagingPlatform

/// One advert, only when the player asks for one. Nothing is fetched, and nobody is asked anything, before then.
@objc(AdvertsPlugin)
public class AdvertsPlugin: CAPPlugin, CAPBridgedPlugin, FullScreenContentDelegate {
    public let identifier = "AdvertsPlugin"
    public let jsName = "Adverts"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "watch", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "choices", returnType: CAPPluginReturnPromise)
    ]
    private var started = false
    private var showing: RewardedAd?
    private var earned = false
    private var waiting: CAPPluginCall?

    @objc func watch(_ call: CAPPluginCall) {
        guard let unit = call.getString("unit") else { return call.reject("No advert was named") }
        Task { @MainActor in
            guard self.waiting == nil, let screen = self.bridge?.viewController else { return call.resolve(["state": "none"]) }
            self.waiting = call
            guard await self.allowed(on: screen) else { return self.finish("refused") }
            if !self.started {
                self.started = true
                // suitable for everybody, and never matched to who is watching
                MobileAds.shared.requestConfiguration.maxAdContentRating = .parentalGuidance
                await MobileAds.shared.start()
            }
            let request = Request()
            let extras = Extras()
            extras.additionalParameters = ["npa": "1"]
            request.register(extras)
            do {
                let advert = try await RewardedAd.load(with: unit, request: request)
                self.earned = false
                self.showing = advert
                advert.fullScreenContentDelegate = self
                advert.present(from: screen) { [weak self] in self?.earned = true }
            } catch {
                self.finish("none")
            }
        }
    }

    /// Consent, where the law asks for it. The form itself is Google's, set up in the AdMob account.
    @MainActor
    private func allowed(on screen: UIViewController) async -> Bool {
        try? await ConsentInformation.shared.requestConsentInfoUpdate(with: RequestParameters())
        try? await ConsentForm.loadAndPresentIfRequired(from: screen)
        return ConsentInformation.shared.canRequestAds
    }

    @objc func choices(_ call: CAPPluginCall) {
        Task { @MainActor in
            guard let screen = self.bridge?.viewController else { return call.resolve(["shown": false]) }
            do {
                try await ConsentInformation.shared.requestConsentInfoUpdate(with: RequestParameters())
                guard ConsentInformation.shared.privacyOptionsRequirementStatus == .required else { return call.resolve(["shown": false]) }
                try await ConsentForm.presentPrivacyOptionsForm(from: screen)
                call.resolve(["shown": true])
            } catch {
                call.reject("Your advert choices could not be opened", nil, error)
            }
        }
    }

    public func adDidDismissFullScreenContent(_ advert: FullScreenPresentingAd) { finish(earned ? "earned" : "closed") }
    public func ad(_ advert: FullScreenPresentingAd, didFailToPresentFullScreenContentWithError error: Error) { finish("none") }

    private func finish(_ state: String) {
        waiting?.resolve(["state": state])
        waiting = nil
        showing = nil
    }
}
