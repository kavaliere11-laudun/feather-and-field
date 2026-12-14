import Foundation
import UIKit
import StoreKit
import Capacitor

// Apple's own rating stars ("Enjoying Feather & Field?"), asked for by the game after a win (14 Dec 2026, Audrey: "Ask for a
// rating after a win"; when, in web3d/src/review.js and game.js REVIEW). Apple decides whether it really shows (at most 3
// times a year, never in TestFlight) and tells the app nothing of the answer.
//   ask(): { asked } (false: no window on screen just now)
@objc(FFReviewPlugin)
public class FFReviewPlugin: CAPInstancePlugin, CAPBridgedPlugin {
    public let identifier = "FFReviewPlugin"
    public let jsName = "FFReview"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "ask", returnType: CAPPluginReturnPromise)
    ]

    @objc func ask(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            let scene = UIApplication.shared.connectedScenes.first { $0.activationState == .foregroundActive } as? UIWindowScene
            guard let scene = scene else { call.resolve(["asked": false]); return }
            AppStore.requestReview(in: scene)
            call.resolve(["asked": true])
        }
    }
}
