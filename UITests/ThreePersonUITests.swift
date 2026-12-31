import XCTest

final class ThreePersonUITests: XCTestCase {
    override func setUpWithError() throws {
        continueAfterFailure = false
        // A previous landscape test must not leak its orientation into this one.
        XCUIDevice.shared.orientation = .portrait
    }
    override func tearDownWithError() throws {
        XCUIDevice.shared.orientation = .portrait
    }

    func testLandscapeStageKeyboardAndReturnToPortrait() throws { try checkScene(portraitMode: false) }
    func testPortraitStageKeyboardAndReturnToPortrait() throws { try checkScene(portraitMode: true) }

    func testRepeatedLandscapeAndPortraitEntryAlwaysFillsScreen() throws {
        let app = XCUIApplication(); app.launchArguments = ["--ui-test-character", "load"]; app.launch(); defer { app.terminate() }
        let web = app.webViews["daily.web"]
        returnToDailyHome(app, web: web)
        for portraitMode in [false, true, false, true] {
            enterScene(app, web: web, portraitMode: portraitMode)
            waitActorsGrounded(app, web: web)
            for name in ["Load", "左见", "林创"] {
                let actor = web.images[name + "立绘"].firstMatch
                XCTAssertTrue(actor.exists)
                XCTAssertLessThan(abs(actor.frame.maxY - app.frame.maxY), 3, "Reentry must not retain previous landscape height")
            }
            XCTAssertFalse(web.buttons["修罗场"].firstMatch.isHittable, "Underlying home must not remain visible behind a half-height scene")
            let image = XCTAttachment(screenshot: XCUIScreen.main.screenshot())
            image.name = portraitMode ? "reentry-portrait-full-height" : "reentry-landscape-full-height"
            image.lifetime = .keepAlways; add(image)
            exitScene(app, web: web, portraitMode: portraitMode)
        }
    }

    func testSceneSettingsSubmenusRemainUsableInBothOrientations() throws {
        let app = XCUIApplication(); app.launchArguments = ["--ui-test-character", "load"]; app.launch(); defer { app.terminate() }
        let web = app.webViews["daily.web"]
        returnToDailyHome(app, web: web)
        for portraitMode in [true, false] {
            enterScene(app, web: web, portraitMode: portraitMode)
            for (name, control) in [("表情与服装", "Load表情"), ("分句阅读", "分句阅读方式"), ("独立公共记忆", "修罗场公共记忆")] {
                tapWhenHittable(web.buttons["场景菜单"].firstMatch, timeout: 10, app: app)
                tapWhenHittable(web.buttons[name].firstMatch, timeout: 10, app: app)
                let field = web.descendants(matching: .any).matching(NSPredicate(format: "label == %@", control)).firstMatch
                XCTAssertTrue(field.waitForExistence(timeout: 10), "Submenu must contain actual controls rather than an InvalidStateError")
                XCTAssertFalse(web.staticTexts["The object is in an invalid state."].firstMatch.exists)
                if name == "分句阅读" {
                    let save = web.buttons["保存阅读设置"].firstMatch
                    XCTAssertTrue(save.waitForExistence(timeout: 10), app.debugDescription)
                    scrollUntilHittable(save, in: web)
                    XCTAssertTrue(save.isHittable, app.debugDescription)
                    save.tap()
                }
                let shot = XCTAttachment(screenshot: XCUIScreen.main.screenshot())
                shot.name = (portraitMode ? "portrait-" : "landscape-") + name
                shot.lifetime = .keepAlways; add(shot)
                tapWhenHittable(web.buttons["关闭面板"].firstMatch, timeout: 10, app: app)
                XCTAssertTrue(waitHittable(web.buttons["场景菜单"].firstMatch, timeout: 10), app.debugDescription)
            }
            exitScene(app, web: web, portraitMode: portraitMode)
        }
    }

    // MARK: - Synchronization helpers
    // Every tap waits for hittable, and orientation changes wait for the JS
    // mode label to flip (appearanceMode runs only after the native
    // orientation request resolves and layout() has run), never just for the
    // device frame to change size.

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

    private func waitOrientation(_ app: XCUIApplication, landscape: Bool, timeout: TimeInterval = 10) {
        let expectation = XCTNSPredicateExpectation(predicate: NSPredicate { _, _ in
            landscape ? app.frame.width > app.frame.height : app.frame.height > app.frame.width
        }, object: app)
        XCTAssertEqual(XCTWaiter.wait(for: [expectation], timeout: timeout), .completed)
    }

    /// The daily chat screen's 返回 tap is not guaranteed to land on the first
    /// try; keep tapping until the home 聊天 button is actually hittable.
    private func returnToDailyHome(_ app: XCUIApplication, web: XCUIElement) {
        let chat = web.buttons["聊天"].firstMatch
        let back = web.buttons["返回"].firstMatch
        for _ in 0..<4 {
            if waitHittable(chat, timeout: 8) { return }
            if back.exists && back.isHittable { back.tap() }
        }
        XCTAssertTrue(chat.isHittable, app.debugDescription)
    }

    // v2.3 home has a single visible 修罗场 capsule (portrait); landscape is
    // reached through the scene menu, which is the real user path now.
    private func enterScene(_ app: XCUIApplication, web: XCUIElement, portraitMode: Bool) {
        tapWhenHittable(web.buttons["修罗场"].firstMatch, timeout: 15, app: app)
        let input = web.textViews["对场景中的角色说话"].firstMatch
        XCTAssertTrue(input.waitForExistence(timeout: 15), app.debugDescription)
        if portraitMode {
            XCTAssertTrue(web.buttons["退出修罗场"].firstMatch.waitForExistence(timeout: 15), app.debugDescription)
            waitOrientation(app, landscape: false)
        } else {
            tapWhenHittable(web.buttons["场景菜单"].firstMatch, timeout: 10, app: app)
            tapWhenHittable(web.buttons["切换横屏跟随发言者"].firstMatch, timeout: 10, app: app)
            // 结束修罗场 only appears once switchMode() has applied the new JS
            // mode and layout; the frame alone can rotate before that.
            XCTAssertTrue(web.buttons["结束修罗场"].firstMatch.waitForExistence(timeout: 15), app.debugDescription)
            waitOrientation(app, landscape: true)
        }
        XCTAssertTrue(waitHittable(input, timeout: 10), app.debugDescription)
    }

    private func exitScene(_ app: XCUIApplication, web: XCUIElement, portraitMode: Bool) {
        tapWhenHittable(web.buttons[portraitMode ? "退出修罗场" : "结束修罗场"].firstMatch, timeout: 10, app: app)
        waitOrientation(app, landscape: false)
        // Home entry hittable again proves close() fully finished (including
        // the native orientation restore) before any re-entry tap.
        XCTAssertTrue(waitHittable(web.buttons["修罗场"].firstMatch, timeout: 10), app.debugDescription)
    }

    /// Wait (without relaxing the 3pt threshold) until every actor's frame
    /// actually meets the physical bottom.
    private func waitActorsGrounded(_ app: XCUIApplication, web: XCUIElement) {
        let names = ["Load", "左见", "林创"]
        let expectation = XCTNSPredicateExpectation(predicate: NSPredicate { _, _ in
            names.allSatisfy { name in
                let actor = web.images[name + "立绘"].firstMatch
                return actor.exists && abs(actor.frame.maxY - app.frame.maxY) < 3
            }
        }, object: app)
        XCTAssertEqual(XCTWaiter.wait(for: [expectation], timeout: 10), .completed, app.debugDescription)
    }

    /// Scroll the settings panel (dragging its info area, never the select,
    /// which would open a picker instead of scrolling) until hittable.
    private func scrollUntilHittable(_ element: XCUIElement, in web: XCUIElement) {
        for _ in 0..<8 {
            if element.isHittable { return }
            let start = web.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.32))
            let end = web.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.14))
            start.press(forDuration: 0.05, thenDragTo: end)
            if waitHittable(element, timeout: 1) { return }
        }
    }

    private func checkScene(portraitMode: Bool) throws {
        let app = XCUIApplication(); app.launchArguments = ["--ui-test-character", "load"]; app.launch()
        defer { app.terminate() }
        let web = app.webViews["daily.web"]
        returnToDailyHome(app, web: web)
        enterScene(app, web: web, portraitMode: portraitMode)
        let input = web.textViews["对场景中的角色说话"].firstMatch
        waitActorsGrounded(app, web: web)
        for name in ["Load", "左见", "林创"] {
            let present = web.images[name + "立绘"].firstMatch
            XCTAssertTrue(present.waitForExistence(timeout: 5), "All three actors must remain in the scene")
            XCTAssertLessThan(abs(present.frame.maxY - app.frame.maxY), 3, "Actor artwork must meet the physical bottom: \(name)")
        }
        let actor = web.images["Load立绘"].firstMatch
        XCTAssertTrue(actor.exists)
        let original = actor.frame
        XCTAssertGreaterThanOrEqual(original.minY, 0)
        if !portraitMode { XCTAssertLessThanOrEqual(original.maxX, input.frame.minX + 5) }
        let before = XCTAttachment(screenshot: XCUIScreen.main.screenshot())
        before.name = portraitMode ? "three-person-native-portrait" : "three-person-native-landscape"
        before.lifetime = .keepAlways; add(before)
        tapWhenHittable(input, timeout: 10, app: app)
        XCTAssertTrue(app.keyboards.firstMatch.waitForExistence(timeout: 10))
        input.typeText("keyboard\nmultiline")
        // Keyboard geometry settles asynchronously (native frame -> JS layout
        // -> pan reset); wait for the exact asserted geometry, then assert it.
        let keyboard = app.keyboards.firstMatch
        let settled = XCTNSPredicateExpectation(predicate: NSPredicate { _, _ in
            guard keyboard.exists else { return false }
            let gap = keyboard.frame.minY - input.frame.maxY
            guard input.frame.maxY <= keyboard.frame.minY + 3, gap < 16 else { return false }
            guard abs(actor.frame.minY - original.minY) < 3,
                  abs(actor.frame.height - original.height) < 3 else { return false }
            return ["Load", "左见", "林创"].allSatisfy { name in
                abs(web.images[name + "立绘"].firstMatch.frame.maxY - app.frame.maxY) < 3
            }
        }, object: app)
        XCTAssertEqual(XCTWaiter.wait(for: [settled], timeout: 10), .completed, app.debugDescription)
        let current = actor.frame
        XCTAssertLessThan(abs(current.minY - original.minY), 3)
        XCTAssertLessThan(abs(current.height - original.height), 3)
        let keyboardShot = XCTAttachment(screenshot: XCUIScreen.main.screenshot())
        keyboardShot.name = portraitMode ? "three-person-native-portrait-keyboard" : "three-person-native-landscape-keyboard"
        keyboardShot.lifetime = .keepAlways; add(keyboardShot)
        print("SCENE_NATIVE_GAP input=\(input.frame) keyboard=\(keyboard.frame) app=\(app.frame)")
        XCTAssertLessThanOrEqual(input.frame.maxY, keyboard.frame.minY + 3)
        XCTAssertLessThan(keyboard.frame.minY - input.frame.maxY, 16, "Composer must dock closely above the keyboard")
        for name in ["Load", "左见", "林创"] {
            XCTAssertLessThan(abs(web.images[name + "立绘"].firstMatch.frame.maxY - app.frame.maxY), 3, "Keyboard must not lift actor artwork")
        }
        tapWhenHittable(web.buttons["收起键盘"].firstMatch, timeout: 10, app: app)
        let dismissed = XCTNSPredicateExpectation(predicate: NSPredicate(format: "exists == false"), object: app.keyboards.firstMatch)
        XCTAssertEqual(XCTWaiter.wait(for: [dismissed], timeout: 8), .completed)
        XCTAssertTrue(input.exists, "Hiding the keyboard must not dismiss the scene")
        XCTAssertTrue(portraitMode ? app.frame.height > app.frame.width : app.frame.width > app.frame.height,
                      "Hiding the keyboard must not change orientation")
        exitScene(app, web: web, portraitMode: portraitMode)
    }
}
