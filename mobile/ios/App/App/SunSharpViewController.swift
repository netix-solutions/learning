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

    /// A page that is running answers within the script's own five seconds.
    private static let patience: TimeInterval = 9

    private weak var webView: WKWebView?
    private let onStall: () -> Void
    private var latest = 0
    private var waitingToBeActive = false

    init(webView: WKWebView, onStall: @escaping () -> Void) {
        self.webView = webView
        self.onStall = onStall
        NotificationCenter.default.addObserver(self, selector: #selector(becameActive), name: UIApplication.didBecomeActiveNotification, object: nil)
    }

    @objc private func becameActive() {
        if waitingToBeActive { start() }
    }

    func start() {
        guard let webView, webView.window != nil else { return }
        // Nothing is drawn while the app is in the background or behind a system question.
        waitingToBeActive = !isActive
        guard isActive else {
            NSLog("SunSharp: page loaded while the app was not active (%d)", UIApplication.shared.applicationState.rawValue)
            return
        }
        latest += 1
        let check = latest
        webView.callAsyncJavaScript(Self.script, in: nil, in: .defaultClient) { [weak self] result in
            guard let self, check == self.latest else { return }
            // An error means the page changed meanwhile, and the next one gets its own check.
            guard case .success(let value) = result, let drawing = value as? Bool else {
                self.latest += 1
                return
            }
            self.settle(check, drawing: drawing && !Self.pretendStall(), because: "stopped drawing")
        }
        DispatchQueue.main.asyncAfter(deadline: .now() + Self.patience) { [weak self] in
            self?.settle(check, drawing: false, because: "stopped answering")
        }
    }

    private func settle(_ check: Int, drawing: Bool, because reason: String) {
        guard check == latest else { return }
        latest += 1
        if drawing {
            Self.restarts = 0
        } else if !isActive {
            waitingToBeActive = true
        } else if Self.restarts < Self.mostRestarts {
            Self.restarts += 1
            NSLog("SunSharp: the page %@, opening it again (%d)", reason, Self.restarts)
            onStall()
        }
    }

    /// Lets the simulator tests see the app recover. Not in the App Store build.
    private static func pretendStall() -> Bool {
        #if DEBUG
        guard !pretended, ProcessInfo.processInfo.arguments.contains("-PretendStall") else { return false }
        pretended = true
        return true
        #else
        return false
        #endif
    }
    private static var pretended = false

    private var isActive: Bool { UIApplication.shared.applicationState == .active }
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
