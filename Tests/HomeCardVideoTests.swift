import XCTest
import UIKit
import WebKit
@testable import EmptyBox

// v2.3 immersive home replaces the old character cards with a full-height
// sprite stage, so bundled card videos must not decode or autoplay there.
// The persisted 首页人物视频 switch is retained: turning it off clears card
// video media, and the preference survives reload.
final class HomeCardVideoTests:XCTestCase {
    @MainActor func testImmersiveHomeDoesNotDecodeCardVideosAndTogglePersists() async throws {
        let scene=try XCTUnwrap(UIApplication.shared.connectedScenes.compactMap{$0 as? UIWindowScene}.first)
        let original=scene.windows.first(where:{$0.isKeyWindow})
        let window=UIWindow(windowScene:scene),controller=WebViewController(ephemeral:true)
        window.rootViewController=controller;window.makeKeyAndVisible();controller.loadViewIfNeeded()
        defer {window.isHidden=true;original?.makeKeyAndVisible()}
        var ready=false
        for _ in 0..<90 {
            if (try? await controller.webView?.evaluateJavaScript("typeof window.HomeCardVideos==='object'&&typeof Store==='object'&&typeof window.UnifiedUI==='object'&&document.readyState==='complete'")) as? Bool == true {ready=true;break}
            try await Task.sleep(nanoseconds:200_000_000)
        }
        XCTAssertTrue(ready,"Real page failed to initialize")
        guard ready else {return}
        let setup="""
        if(!Store.profile().onboarded){document.getElementById('ob-name-load').value='视频回归';document.getElementById('ob-next1').click();document.getElementById('ob-next2').click();document.getElementById('ob-ai-off').click();document.getElementById('ob-done').click();}
        if(typeof window.__backHandler==='function')window.__backHandler();
        HomeCardVideos.setCovered(false);HomeCardVideos.reset();void 0;
        """
        _ = try await controller.webView.evaluateJavaScript(setup)
        try await Task.sleep(nanoseconds:3_600_000_000)
        let state=try await controller.webView.evaluateJavaScript("({videos:document.querySelectorAll('.home-card-video[src]').length,media:document.querySelectorAll('.home-card-video,.card-video-poster').length,sprite:!!document.querySelector('#v23-sprite')&&document.querySelector('#v23-sprite').getBoundingClientRect().height>0,immersive:document.getElementById('screen-home').classList.contains('v23-home')})") as? [String:Any]
        XCTAssertEqual(state?["videos"] as? Int,0,"Immersive home must not decode card videos")
        XCTAssertEqual(state?["media"] as? Int,0)
        XCTAssertEqual(state?["sprite"] as? Bool,true)
        XCTAssertEqual(state?["immersive"] as? Bool,true)
        let controls=try await controller.webView.evaluateJavaScript("document.querySelectorAll('#cards .card-video-control').length") as? Int
        XCTAssertEqual(controls,0,"User requested no play or pause buttons on character cards")
        _ = try await controller.webView.evaluateJavaScript("HomeCardVideos.setCovered(true);void 0;")
        let countAfter=try await controller.webView.evaluateJavaScript("document.querySelectorAll('.home-card-video[src]').length") as? Int
        XCTAssertEqual(countAfter,0)
        _ = try await controller.webView.evaluateJavaScript("document.getElementById('btn-settings').click();document.getElementById('ui-home-videos').checked=false;document.getElementById('ui-home-videos').dispatchEvent(new Event('change'));document.getElementById('btn-settings-back').click();void 0;")
        try await Task.sleep(nanoseconds:500_000_000)
        let disabled=try await controller.webView.evaluateJavaScript("({enabled:Store.settings().homeVideos,media:document.querySelectorAll('.home-card-video,.card-video-poster').length})") as? [String:Any]
        XCTAssertEqual(disabled?["enabled"] as? Bool,false)
        XCTAssertEqual(disabled?["media"] as? Int,0)
        controller.webView.reload()
        try await Task.sleep(nanoseconds:500_000_000)
        var loaded=false
        for _ in 0..<60 {
            if (try? await controller.webView.evaluateJavaScript("typeof HomeCardVideos==='object'&&typeof UnifiedUI==='object'&&document.readyState==='complete'")) as? Bool == true {loaded=true;break}
            try await Task.sleep(nanoseconds:200_000_000)
        }
        XCTAssertTrue(loaded)
        let persisted=try await controller.webView.evaluateJavaScript("Store.settings().homeVideos") as? Bool
        XCTAssertEqual(persisted,false)
        _ = try await controller.webView.evaluateJavaScript("document.getElementById('btn-settings').click();document.getElementById('ui-home-videos').checked=true;document.getElementById('ui-home-videos').dispatchEvent(new Event('change'));document.getElementById('btn-settings-back').click();HomeCardVideos.setCovered(false);HomeCardVideos.reset();void 0;")
        try await Task.sleep(nanoseconds:3_600_000_000)
        let resumed=try await controller.webView.evaluateJavaScript("document.querySelectorAll('.home-card-video[src]').length") as? Int
        XCTAssertEqual(resumed,0,"Immersive home keeps card videos covered even when toggle on")
    }
}
