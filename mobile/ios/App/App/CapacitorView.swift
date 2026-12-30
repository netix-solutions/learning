import SwiftUI
import Capacitor

/// The website, opened again from scratch if its web view ever stops drawing.
struct MainScreen: View {
    @State private var opening = 0

    var body: some View {
        CapacitorView(onStall: { opening += 1 })
            .id(opening)
    }
}

struct CapacitorView: UIViewControllerRepresentable {
    let onStall: () -> Void

    func makeUIViewController(context: Context) -> SunSharpViewController {
        let controller = SunSharpViewController()
        controller.onStall = onStall
        return controller
    }

    func updateUIViewController(_ vc: SunSharpViewController, context: Context) {}
}
