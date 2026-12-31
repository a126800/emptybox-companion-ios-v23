import XCTest

final class KeyboardUITests: XCTestCase {
    override func setUpWithError() throws {
        continueAfterFailure = false
        XCUIDevice.shared.orientation = .portrait
    }
    override func tearDownWithError() throws {
        XCUIDevice.shared.orientation = .portrait
    }

    func testLoadKeyboardKeepsCharacterOnScreen() throws { try checkCharacter("load", name: "Load") }
    func testZuoKeyboardKeepsCharacterOnScreen() throws { try checkCharacter("zuo", name: "左见") }
    func testLinKeyboardKeepsCharacterOnScreen() throws { try checkCharacter("lin", name: "林创") }

    func testCompanionAllCharactersKeepComposerVisibleInSmallAndFullMode() throws {
        for name in ["Load", "左见", "林创"] {
            let app = XCUIApplication(); app.terminate(); app.launchArguments = ["--ui-test-character", "load"]; app.launch()
            let daily = app.webViews["daily.web"]
            returnToDailyHome(app, daily: daily)
            // v2.3 home: switch character via avatar, then the 聊天 button.
            tapWhenHittable(daily.buttons["切换到" + name].firstMatch, timeout: 20, app: app)
            tapWhenHittable(daily.buttons["聊天"].firstMatch, timeout: 10, app: app)
            let companion = app.webViews["companion.web"], input = companion.textViews["聊天输入"].firstMatch
            XCTAssertTrue(input.waitForExistence(timeout: 30), app.debugDescription)
            XCTAssertTrue(waitHittable(input, timeout: 10), app.debugDescription)
            let character = companion.images[name + "立绘"].firstMatch
            XCTAssertTrue(character.waitForExistence(timeout: 10), app.debugDescription)
            let smallBefore = stableFrame(character)
            input.tap()
            XCTAssertTrue(app.keyboards.firstMatch.waitForExistence(timeout: 10))
            input.typeText("small keyboard test")
            waitComposerAboveKeyboard(app, input: input)
            let smallDuring = stableFrame(character)
            XCTAssertLessThan(abs(smallDuring.minY - smallBefore.minY), 3, "Small character moved when keyboard opened")
            XCTAssertLessThan(abs(smallDuring.height - smallBefore.height), 3, "Small character resized when keyboard opened")
            XCTAssertGreaterThanOrEqual(smallDuring.minY, 0, "Character head left the screen")
            XCTAssertLessThanOrEqual(input.frame.maxY, app.keyboards.firstMatch.frame.minY + 3)
            screenshot(name + "-small-keyboard-character-fixed")
            tapWhenHittable(companion.buttons["收起聊天键盘"].firstMatch, timeout: 10, app: app)
            waitKeyboardDismissed(app)
            waitComposerVisible(app, input: input)
            XCTAssertLessThan(input.frame.maxY, app.frame.maxY - 20)
            screenshot(name + "-small-composer-visible")
            tapWhenHittable(companion.buttons["切换人物全屏"].firstMatch, timeout: 10, app: app)
            let exit = companion.buttons["退出全屏"].firstMatch
            XCTAssertTrue(exit.waitForExistence(timeout: 10), app.debugDescription)
            XCTAssertTrue(waitHittable(input, timeout: 10), app.debugDescription)
            waitComposerVisible(app, input: input)
            XCTAssertLessThan(input.frame.maxY, app.frame.maxY - 20)
            let fullBefore = stableFrame(character)
            input.tap()
            XCTAssertTrue(app.keyboards.firstMatch.waitForExistence(timeout: 10))
            input.typeText("visible input")
            waitComposerAboveKeyboard(app, input: input)
            let fullDuring = stableFrame(character)
            XCTAssertLessThan(abs(fullDuring.minY - fullBefore.minY), 3, "Fullscreen character moved when keyboard opened")
            XCTAssertLessThan(abs(fullDuring.height - fullBefore.height), 3, "Fullscreen character resized when keyboard opened")
            XCTAssertLessThanOrEqual(input.frame.maxY, app.keyboards.firstMatch.frame.minY + 3)
            screenshot(name + "-fullscreen-keyboard-composer-visible")
            // The dismiss control must stay reachable in fullscreen too (it
            // lives on body, not inside the hidden topbar).
            tapWhenHittable(companion.buttons["收起聊天键盘"].firstMatch, timeout: 10, app: app)
            waitKeyboardDismissed(app)
            tapWhenHittable(exit, timeout: 10, app: app)
            XCTAssertTrue(waitHittable(companion.buttons["返回主页"].firstMatch, timeout: 20), app.debugDescription)
            app.terminate()
        }
    }

    func testCompanionEntryAndReturnPreserveOriginalApp() throws {
        let app = XCUIApplication(); app.terminate(); app.launchArguments = ["--ui-test-character", "load"]; app.launch()
        let daily = app.webViews["daily.web"]
        returnToDailyHome(app, daily: daily)
        tapWhenHittable(daily.buttons["聊天"].firstMatch, timeout: 20, app: app)
        let companion = app.webViews["companion.web"]
        XCTAssertTrue(companion.waitForExistence(timeout: 35), app.debugDescription)
        let exit = companion.buttons["退出全屏"].firstMatch
        if waitHittable(exit, timeout: 3) { exit.tap() }
        let close = companion.buttons["返回主页"].firstMatch
        XCTAssertTrue(waitHittable(close, timeout: 20), app.debugDescription)
        screenshot("merged-home-chat")
        close.tap()
        // The companion dismissal animates; only tap 设置 once the companion
        // web view is gone or 设置 is genuinely hittable again.
        let settings = daily.buttons["设置"].firstMatch
        let returned = XCTNSPredicateExpectation(predicate: NSPredicate { _, _ in
            !companion.exists || settings.isHittable
        }, object: app)
        XCTAssertEqual(XCTWaiter.wait(for: [returned], timeout: 20), .completed, app.debugDescription)
        tapWhenHittable(settings, timeout: 20, app: app)
        let field = daily.secureTextFields.firstMatch
        XCTAssertTrue(field.waitForExistence(timeout: 20), app.debugDescription)
        screenshot("unified-settings-native")
        app.terminate()
    }

    // MARK: - Synchronization helpers

    @discardableResult
    private func waitHittable(_ element: XCUIElement, timeout: TimeInterval) -> Bool {
        let expectation = XCTNSPredicateExpectation(
            predicate: NSPredicate(format: "exists == true AND hittable == true"), object: element)
        return XCTWaiter.wait(for: [expectation], timeout: timeout) == .completed
    }

    private func tapWhenHittable(_ element: XCUIElement, timeout: TimeInterval, app: XCUIApplication) {
        XCTAssertTrue(waitHittable(element, timeout: timeout), app.debugDescription)
        element.tap()
    }

    /// Sample until the frame stops moving (two samples 300ms apart within
    /// 0.5pt), so 3pt comparisons never measure an in-flight layout/animation.
    private func stableFrame(_ element: XCUIElement) -> CGRect {
        var previous = element.frame
        for _ in 0..<20 {
            usleep(300_000)
            let current = element.frame
            if abs(current.minX - previous.minX) < 0.5, abs(current.minY - previous.minY) < 0.5,
               abs(current.width - previous.width) < 0.5, abs(current.height - previous.height) < 0.5 {
                return current
            }
            previous = current
        }
        return previous
    }

    private func waitComposerAboveKeyboard(_ app: XCUIApplication, input: XCUIElement) {
        let keyboard = app.keyboards.firstMatch
        let expectation = XCTNSPredicateExpectation(predicate: NSPredicate { _, _ in
            keyboard.exists && input.frame.maxY <= keyboard.frame.minY + 3
        }, object: app)
        XCTAssertEqual(XCTWaiter.wait(for: [expectation], timeout: 10), .completed, app.debugDescription)
    }

    private func waitComposerVisible(_ app: XCUIApplication, input: XCUIElement) {
        let expectation = XCTNSPredicateExpectation(predicate: NSPredicate { _, _ in
            input.exists && input.frame.maxY < app.frame.maxY - 20
        }, object: app)
        XCTAssertEqual(XCTWaiter.wait(for: [expectation], timeout: 10), .completed, app.debugDescription)
    }

    private func waitKeyboardDismissed(_ app: XCUIApplication) {
        let closed = XCTNSPredicateExpectation(
            predicate: NSPredicate(format: "exists == false"), object: app.keyboards.firstMatch)
        XCTAssertEqual(XCTWaiter.wait(for: [closed], timeout: 8), .completed)
    }

    private func screenshot(_ name: String) {
        let attachment = XCTAttachment(screenshot: XCUIScreen.main.screenshot())
        attachment.name = name; attachment.lifetime = .keepAlways; add(attachment)
    }

    /// Home is proven by the 聊天 button being hittable (a stable, visible
    /// control), not by an h1 static text whose exposure is unverified.
    private func returnToDailyHome(_ app: XCUIApplication, daily: XCUIElement) {
        let chat = daily.buttons["聊天"].firstMatch
        let back = daily.buttons["返回"].firstMatch
        for _ in 0..<4 {
            if waitHittable(chat, timeout: 8) { return }
            if back.exists && back.isHittable { back.tap() }
        }
        XCTAssertTrue(chat.isHittable, app.debugDescription)
    }

    private func checkCharacter(_ id: String, name: String) throws {
        let app = XCUIApplication()
        app.terminate()
        app.launchArguments = ["--ui-test-character", id]
        app.launch()
        let character = app.webViews.images[name + "立绘"].firstMatch
        XCTAssertTrue(character.waitForExistence(timeout: 25), app.debugDescription)
        let input = app.webViews.textFields["聊天输入"].firstMatch
        let advance = app.webViews.buttons["继续对话"].firstMatch
        XCTAssertTrue(input.waitForExistence(timeout: 10), app.debugDescription)
        for _ in 0..<4 {
            if waitHittable(input, timeout: 3) { break }
            if advance.exists && advance.isHittable { advance.tap() }
        }
        XCTAssertTrue(waitHittable(input, timeout: 5), app.debugDescription)
        let before = stableFrame(character)
        screenshot(id + "-before-keyboard")
        input.tap()
        XCTAssertTrue(app.keyboards.firstMatch.waitForExistence(timeout: 8), "Software keyboard did not open")
        input.typeText("keyboard test")
        waitComposerAboveKeyboard(app, input: input)
        screenshot(id + "-keyboard-open")
        let during = stableFrame(character)
        XCTAssertGreaterThan(during.maxY, 100, "Character moved entirely above the screen")
        XCTAssertGreaterThanOrEqual(during.minY, 0, "Character top moved above the screen")
        XCTAssertLessThan(abs(during.minY - before.minY), 12, "Character shifted when the keyboard opened")
        XCTAssertLessThan(abs(during.height - before.height), 12, "Character resized when the keyboard opened")
        XCTAssertLessThanOrEqual(input.frame.maxY, app.keyboards.firstMatch.frame.minY + 3, "Input is behind keyboard")
        tapWhenHittable(app.webViews.buttons["收起键盘"].firstMatch, timeout: 10, app: app)
        waitKeyboardDismissed(app)
        let restored = XCTNSPredicateExpectation(predicate: NSPredicate { _, _ in
            abs(character.frame.minY - before.minY) < 12
        }, object: app)
        XCTAssertEqual(XCTWaiter.wait(for: [restored], timeout: 10), .completed, app.debugDescription)
        XCTAssertLessThan(abs(stableFrame(character).minY - before.minY), 12)
        screenshot(id + "-keyboard-closed")
        app.terminate()
    }
}
