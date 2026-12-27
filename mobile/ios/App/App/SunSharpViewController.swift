import Capacitor
import UIKit
import WebKit

/// The app's only screen: the SunSharp website, with the offline practice pages
/// that ship inside the app standing by for when it can't be reached.
class SunSharpViewController: CAPBridgeViewController {
    private var offlineFallback: OfflineFallback?

    override open func capacitorDidLoad() {
        guard let webView, let capacitor = webView.navigationDelegate, let offline = bridge?.config.errorPathURL else { return }
        let fallback = OfflineFallback(capacitor: capacitor, offlineURL: offline)
        // The web view does not keep its delegate alive, so this does.
        offlineFallback = fallback
        webView.navigationDelegate = fallback
    }
}

/// Sits in front of Capacitor's own navigation delegate and passes everything on,
/// except for two cases Capacitor gets wrong for us:
/// - it opens the offline page for ANY failed load, even one a second tap cancelled;
/// - it waits a full minute on a connection that never answers.
final class OfflineFallback: NSObject, WKNavigationDelegate {
    private let capacitor: WKNavigationDelegate
    private let offlineURL: URL
    private var giveUp: DispatchWorkItem?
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
