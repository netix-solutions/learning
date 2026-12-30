import Vision
import XCTest

/// Runs the real app against a local copy of the website (see .github/workflows/ios.yml).
/// mobile/tests/website-switch.mjs stops and starts that website, to act out losing the internet.
final class AppUITests: XCTestCase {
    private let app = XCUIApplication()
    private let wait: TimeInterval = 45

    /// A simulator that has just started can take longer to open its first web page than the
    /// app is willing to wait, so the app is opened once before anything is judged.
    override class func setUp() {
        super.setUp()
        let app = XCUIApplication()
        let start = Date()
        app.launch()
        for words in ["Who's here?", "Practice anywhere"] {
            let seen = app.webViews.descendants(matching: .any).matching(NSPredicate(format: "label CONTAINS[c] %@", words)).firstMatch
            if seen.waitForExistence(timeout: 60) {
                print("WARM-UP: “\(words)” after \(Int(Date().timeIntervalSince(start)))s")
                break
            }
        }
        app.terminate()
    }

    override func setUp() {
        continueAfterFailure = false
    }

    private func shot(_ name: String) {
        let picture = XCTAttachment(screenshot: XCUIScreen.main.screenshot())
        picture.name = name
        picture.lifetime = .keepAlways
        add(picture)
    }

    /// Finds anything on the page by its words, whatever kind of element it is.
    private func item(_ words: String) -> XCUIElement {
        app.webViews.descendants(matching: .any).matching(NSPredicate(format: "label CONTAINS[c] %@", words)).firstMatch
    }

    /// What is on the screen, for the log when a test fails.
    private func onScreen() -> String {
        app.webViews.staticTexts.allElementsBoundByIndex.prefix(25).map(\.label).joined(separator: " | ")
    }

    private func tap(_ words: String) {
        let element = item(words)
        XCTAssert(element.waitForExistence(timeout: wait), "Never saw “\(words)”. On screen: \(onScreen()). In the picture: \(inPicture())")
        element.tap()
    }

    private func see(_ words: String) {
        XCTAssert(item(words).waitForExistence(timeout: wait), "Never saw “\(words)”. On screen: \(onScreen()). In the picture: \(inPicture())")
    }

    /// The words that can be read in a screenshot. If these are there and `onScreen()`
    /// has none, the page is fine and only the test can't see into it.
    private func inPicture() -> String {
        guard let picture = XCUIScreen.main.screenshot().image.cgImage else { return "no picture" }
        let request = VNRecognizeTextRequest()
        do { try VNImageRequestHandler(cgImage: picture).perform([request]) } catch { return "unreadable: \(error)" }
        return (request.results ?? []).compactMap { $0.topCandidates(1).first?.string }.joined(separator: " | ")
    }

    private func website(_ command: String) throws {
        let done = expectation(description: command)
        let url = try XCTUnwrap(URL(string: "http://localhost:4999/\(command)"))
        URLSession.shared.dataTask(with: url) { _, response, error in
            XCTAssertNil(error)
            XCTAssertEqual((response as? HTTPURLResponse)?.statusCode, 200)
            done.fulfill()
        }.resume()
        wait(for: [done], timeout: 60)
    }

    func test1PracticeWithoutAnAccount() {
        app.launch()
        see("Who's here?")
        sleep(1)
        shot("1-welcome")
        tap("Just practice")
        see("Practice anywhere")
        sleep(1)
        shot("2-offline-home")
        tap("Math")
        XCTAssert(app.webViews.buttons.element(boundBy: 1).waitForExistence(timeout: wait))
        sleep(1)
        shot("3-offline-question")
        app.webViews.buttons.element(boundBy: 1).tap()
        see("Next")
        sleep(1)
        shot("4-offline-answer")
        tap("Stop and go back")
        tap("Go to my account")
        see("Who's here?")
    }

    func test2GrownUpsCheck() {
        app.launch()
        tap("Create a family account")
        see("Grown-ups only")
        shot("5-grown-ups-check")
        tap("Go back")
        see("Who's here?")
    }

    func test3ParentSignsInAndSetsAReminder() {
        app.launch()
        tap("I'm a grown-up")
        let email = app.webViews.textFields.firstMatch
        XCTAssert(email.waitForExistence(timeout: wait))
        email.tap()
        email.typeText("parent@example.com")
        let password = app.webViews.secureTextFields.firstMatch
        password.tap()
        password.typeText("sunny-day-1\n")
        see("Robin")
        dismissSavePassword()
        shot("6-parent")
        tap("Account")
        see("Practice reminder")
        shot("7-account")
        tap("Turn on")
        let allow = XCUIApplication(bundleIdentifier: "com.apple.springboard").buttons["Allow"]
        XCTAssert(allow.waitForExistence(timeout: wait), "iOS never asked about notifications")
        // While the question is still sliding in, a tap goes to the page behind it.
        sleep(3)
        allow.tap()
        XCTAssert(allow.waitForNonExistence(timeout: wait), "The notification question stayed open")
        see("We'll remind you every day")
        shot("8-reminder")

        // Still signed in, with the reminder kept, after the app is closed.
        app.terminate()
        app.launch()
        see("Robin")
        tap("Account")
        see("Turn off")
    }

    func test4OpensWithNoInternet() throws {
        try website("stop")
        defer { try? website("start") }
        app.launch()
        see("Practice anywhere")
        shot("9-no-internet")
        try website("start")
        tap("Go to my account")
        see("Robin")
    }

    /// Opening the app again while signed in is what families do most.
    func test5ReopensSignedIn() {
        for time in 1...4 {
            app.terminate()
            app.launch()
            see("Robin")
            shot("10-reopened-\(time)")
        }
    }

    /// The app is told its page has stopped drawing, and opens it again.
    func test6RecoversFromAStuckPage() {
        app.launchArguments = ["-PretendStall"]
        app.launch()
        see("Robin")
        sleep(10)
        see("Robin")
        shot("11-recovered")
        tap("Account")
        see("Turn off")
    }

    /// iOS may offer to save the password on top of the page.
    private func dismissSavePassword() {
        for owner in [app, XCUIApplication(bundleIdentifier: "com.apple.springboard")] {
            let notNow = owner.buttons["Not Now"]
            if notNow.waitForExistence(timeout: 3) { notNow.tap() }
        }
    }
}
