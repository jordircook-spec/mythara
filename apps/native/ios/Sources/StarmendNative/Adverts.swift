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
    private var closing = false
    private var asked = Date()
    private var shown: Date?

    @objc func watch(_ call: CAPPluginCall) {
        guard let unit = call.getString("unit") else { return call.reject("No advert was named") }
        Task { @MainActor in
            guard self.waiting == nil, let screen = self.bridge?.viewController else { return call.resolve(["state": "none"]) }
            self.waiting = call
            self.asked = Date()
            self.shown = nil
            self.closing = false
            self.earned = false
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
                self.showing = advert
                self.shown = Date()
                advert.fullScreenContentDelegate = self
                advert.present(from: screen) { [weak self, weak advert] in
                    if let self, let advert, self.showing === advert { self.earned = true }
                }
                await self.follow(call, on: screen)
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

    public func adDidDismissFullScreenContent(_ advert: FullScreenPresentingAd) { closed(told: true) }
    public func ad(_ advert: FullScreenPresentingAd, didFailToPresentFullScreenContentWithError error: Error) { finish("none") }

    /// Google does not promise that word of the reward comes before word of the closing. Nobody who watched to the end goes without:
    /// a closed advert has two more seconds to say so.
    private func closed(told: Bool) {
        guard !closing, let call = waiting else { return }
        closing = true
        let before = earned
        Task { @MainActor in
            for _ in 0..<20 where !self.earned { try? await Task.sleep(nanoseconds: 100_000_000) }
            guard self.waiting === call else { return }
            self.finish(self.earned ? "earned" : "closed", late: self.earned && !before, told: told)
        }
    }

    /// Word of the closing has been known not to come at all, which would leave the button waiting for good. So this looks as well.
    /// It is slow to say that an advert was left early (half a minute with nothing over the game), so that it can never cut one short.
    @MainActor
    private func follow(_ call: CAPPluginCall, on screen: UIViewController) async {
        var up = false, away = 0
        while waiting === call, !closing, away < (earned ? 3 : 30) {
            try? await Task.sleep(nanoseconds: 1_000_000_000)
            if screen.presentedViewController != nil { up = true; away = 0 } else if up { away += 1 }
        }
        if waiting === call { closed(told: false) }
    }

    private func finish(_ state: String, late: Bool = false, told: Bool = true) {
        let now = Date()
        waiting?.resolve(["state": state, "late": late, "told": told, "asked": Int(asked.timeIntervalSince1970), "finding": Int((shown ?? now).timeIntervalSince(asked)), "showing": shown.map { Int(now.timeIntervalSince($0)) } ?? 0])
        waiting = nil
        showing = nil
    }
}
