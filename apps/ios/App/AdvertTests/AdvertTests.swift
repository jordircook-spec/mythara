import XCTest

/// Presses the button, watches one of Google's practice adverts to the end, closes it like a person would, and looks at the lamp.
/// None of this is in the app people get.
final class AdvertTests: XCTestCase {
    @MainActor
    func testAnAdvertFillsTheLamp() throws {
        continueAfterFailure = false
        let app = XCUIApplication()
        app.launchArguments = ["-CapacitorStorage.open", "lamp"]
        if let save = ProcessInfo.processInfo.environment["SAVE"], !save.isEmpty { app.launchArguments += ["-CapacitorStorage.starmend.save", save] }
        app.launch()

        let watch = app.webViews.buttons.matching(NSPredicate(format: "label BEGINSWITH 'Watch an advert'")).firstMatch
        XCTAssertTrue(watch.waitForExistence(timeout: 120), "the button is not there:\n\(app.debugDescription)")
        keep(app, "advert-1-before")
        watch.tap()

        // a rewarded advert is about half a minute long, leaving early earns nothing, and a slow Mac can take a minute to begin: it says when it is done
        let done = app.descendants(matching: .any).matching(NSPredicate(format: "label CONTAINS[c] 'reward granted' OR label CONTAINS[c] 'reward earned'")).firstMatch
        print("REWARD: \(done.waitForExistence(timeout: 100) ? "the advert says it is done" : "the advert never said it was done")")
        sleep(3)
        keep(app, "advert-2-watched")
        let lit = app.webViews.staticTexts.matching(NSPredicate(format: "label CONTAINS '% experience' AND label BEGINSWITH '+'")).firstMatch
        let corners = [CGVector(dx: 0.945, dy: 0.085), CGVector(dx: 0.945, dy: 0.065), CGVector(dx: 0.945, dy: 0.03)]
        for go in 0..<18 {
            if watch.exists, watch.isHittable { break }
            let close = app.buttons.matching(NSPredicate(format: "label CONTAINS[c] 'close'")).firstMatch
            if go % 2 == 0, close.exists, close.isHittable { close.tap() } else { app.coordinate(withNormalizedOffset: corners[go % corners.count]).tap() }
            sleep(3)
        }
        keep(app, "advert-3-closed")
        XCTAssertTrue(watch.waitForExistence(timeout: 20) && watch.isHittable, "the advert would not close:\n\(app.debugDescription)")
        XCTAssertTrue(lit.waitForExistence(timeout: 20), "the lamp was not filled:\n\(app.debugDescription)")
    }

    /// nothing under the notch, and nothing under the line at the bottom
    @MainActor
    func testOnItsSide() throws {
        let app = XCUIApplication()
        app.launchArguments = ["-CapacitorStorage.open", "world"]
        if let save = ProcessInfo.processInfo.environment["SAVE"], !save.isEmpty { app.launchArguments += ["-CapacitorStorage.starmend.save", save] }
        app.launch()
        XCTAssertTrue(app.webViews.staticTexts["The Kingdoms"].waitForExistence(timeout: 120), "the map is not there:\n\(app.debugDescription)")
        XCUIDevice.shared.orientation = .landscapeLeft
        sleep(25)
        keep(app, "side-world")
        XCUIDevice.shared.orientation = .portrait
        sleep(2)
    }

    @MainActor
    private func keep(_ app: XCUIApplication, _ name: String) {
        let picture = XCTAttachment(screenshot: XCUIScreen.main.screenshot())
        picture.name = name
        picture.lifetime = .keepAlways
        add(picture)
    }
}
