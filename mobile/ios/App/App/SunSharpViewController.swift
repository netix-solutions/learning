import Capacitor
import UIKit
import WebKit

/// The app's only screen: the SunSharp website, with the offline practice pages
/// that ship inside the app standing by for when it can't be reached.
class SunSharpViewController: CAPBridgeViewController {
    /// Asks for a new web view in place of this one.
    var onStall: (() -> Void)?
    private var offlineFallback: OfflineFallback?
    private var drawingCheck: DrawingCheck?

    override open func capacitorDidLoad() {
        guard let webView, let capacitor = webView.navigationDelegate, let offline = bridge?.config.errorPathURL else { return }
        let fallback = OfflineFallback(capacitor: capacitor, offlineURL: offline)
        // The web view does not keep its delegate alive, so this does.
        offlineFallback = fallback
        webView.navigationDelegate = fallback

        let check = DrawingCheck(webView: webView) { [weak self] in
            guard let self, let webView = self.webView else { return }
            webView.navigationDelegate = nil
            webView.stopLoading()
            webView.loadHTMLString("", baseURL: nil)
            self.onStall?()
        }
        drawingCheck = check
        fallback.onFinish = { [weak check] in check?.start() }
    }
}

/// After a page loads, makes sure the web view is still drawing.
///
/// In the simulator, opening the app while signed in sometimes left a page that had
/// loaded and was running but never got another frame: a plain blue screen, or the
/// loading picture for good, because React waits for a frame before it shows a page
/// that arrived in pieces. Reloading keeps the same stuck view, so a new one is made.
final class DrawingCheck {
    /// Frames only keep coming if each one reached the screen, so one is not enough.
    private static let script = """
    const drawn = (async () => {
      for (let i = 0; i < 5; i++) await new Promise((next) => requestAnimationFrame(next));
      return true;
    })();
    return await Promise.race([drawn, new Promise((stop) => setTimeout(() => stop(false), 5000))]);
    """
    /// New web views in a row that also stalled. After this many, another won't help.
    private static let mostRestarts = 2
    private static var restarts = 0

    private weak var webView: WKWebView?
    private let onStall: () -> Void
    private var checking = false

    init(webView: WKWebView, onStall: @escaping () -> Void) {
        self.webView = webView
        self.onStall = onStall
    }

    func start() {
        // Nothing is drawn while the app is in the background or behind a system question.
        guard !checking, let webView, isInFront else { return }
        checking = true
        webView.callAsyncJavaScript(Self.script, in: nil, in: .defaultClient) { [weak self] result in
            guard let self else { return }
            self.checking = false
            // An error means the page changed meanwhile, and the next one gets its own check.
            guard case .success(let value) = result, let drawing = value as? Bool else { return }
            if drawing {
                Self.restarts = 0
            } else if self.isInFront, Self.restarts < Self.mostRestarts {
                Self.restarts += 1
                NSLog("SunSharp: the page stopped drawing, opening it again (%d)", Self.restarts)
                self.onStall()
            }
        }
    }

    private var isInFront: Bool {
        UIApplication.shared.applicationState == .active && webView?.window != nil
    }
}

/// Sits in front of Capacitor's own navigation delegate and passes everything on,
/// except to say when a page has loaded, and for two cases Capacitor gets wrong for us:
/// - it opens the offline page for ANY failed load, even one a second tap cancelled;
/// - it waits a full minute on a connection that never answers.
final class OfflineFallback: NSObject, WKNavigationDelegate {
    private let capacitor: WKNavigationDelegate
    private let offlineURL: URL
    private var giveUp: DispatchWorkItem?
    var onFinish: (() -> Void)?
    static let patience: TimeInterval = 15

    init(capacitor: WKNavigationDelegate, offlineURL: URL) {
        self.capacitor = capacitor
        self.offlineURL = offlineURL
    }

    // Anything not handled here goes straight to Capacitor.
    override func responds(to selector: Selector!) -> Bool {
        super.responds(to: selector) || capacitor.responds(to: selector)
    }

    override func forwardingTarget(for selector: Selector!) -> Any? {
        capacitor.responds(to: selector) ? capacitor : super.forwardingTarget(for: selector)
    }

    func webView(_ webView: WKWebView, didStartProvisionalNavigation navigation: WKNavigation!) {
        capacitor.webView?(webView, didStartProvisionalNavigation: navigation)
        giveUp?.cancel()
        let work = DispatchWorkItem { [weak self, weak webView] in
            guard let self, let webView else { return }
            webView.stopLoading()
            webView.load(URLRequest(url: self.offlineURL))
        }
        giveUp = work
        DispatchQueue.main.asyncAfter(deadline: .now() + Self.patience, execute: work)
    }

    func webView(_ webView: WKWebView, didCommit navigation: WKNavigation!) {
        giveUp?.cancel()
    }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        capacitor.webView?(webView, didFinish: navigation)
        onFinish?()
    }

    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
        guard Self.isRealFailure(error) else { return }
        giveUp?.cancel()
        capacitor.webView?(webView, didFailProvisionalNavigation: navigation, withError: error)
    }

    func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) {
        guard Self.isRealFailure(error) else { return }
        capacitor.webView?(webView, didFail: navigation, withError: error)
    }

    private static func isRealFailure(_ error: Error) -> Bool {
        let error = error as NSError
        let cancelled = error.domain == NSURLErrorDomain && error.code == NSURLErrorCancelled
        // 102: the load became something else, such as a phone call or a link handed to Safari.
        let handedOver = error.domain == "WebKitErrorDomain" && error.code == 102
        return !cancelled && !handedOver
    }
}
