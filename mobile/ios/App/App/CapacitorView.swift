import SwiftUI
import Capacitor

struct CapacitorView: UIViewControllerRepresentable {
    func makeUIViewController(context: Context) -> SunSharpViewController {
        SunSharpViewController()
    }

    func updateUIViewController(_ vc: SunSharpViewController, context: Context) {}
}
