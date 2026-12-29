// swift-tools-version: 5.9
import PackageDescription

let package = Package(
    name: "StarmendNative",
    platforms: [.iOS(.v16)],
    products: [
        .library(name: "StarmendNative", targets: ["StarmendNative"])
    ],
    dependencies: [
        .package(name: "capacitor-ios", path: "../ios/App/CapApp-SPM/symlinks/capacitor-ios"),
        .package(url: "https://github.com/googleads/swift-package-manager-google-mobile-ads.git", from: "13.0.0"),
        .package(url: "https://github.com/googleads/swift-package-manager-google-user-messaging-platform.git", from: "3.0.0")
    ],
    targets: [
        .target(
            name: "StarmendNative",
            dependencies: [
                .product(name: "Capacitor", package: "capacitor-ios"),
                .product(name: "GoogleMobileAds", package: "swift-package-manager-google-mobile-ads"),
                .product(name: "GoogleUserMessagingPlatform", package: "swift-package-manager-google-user-messaging-platform")
            ],
            path: "ios/Sources/StarmendNative")
    ]
)
