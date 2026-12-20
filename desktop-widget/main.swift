import Cocoa
import WebKit
import UniformTypeIdentifiers

// MARK: - Custom URL Scheme Handler (serves local HTML/CSS/JS with full ES module + localStorage support)
final class LocalWebSchemeHandler: NSObject, WKURLSchemeHandler {
    private let webRoot: URL

    init(webRoot: URL) {
        self.webRoot = webRoot.standardizedFileURL
        super.init()
    }

    func webView(_ webView: WKWebView, start urlSchemeTask: WKURLSchemeTask) {
        guard let url = urlSchemeTask.request.url else {
            urlSchemeTask.didFailWithError(URLError(.badURL))
            return
        }

        var relPath = url.path
        if relPath.isEmpty || relPath == "/" {
            relPath = "/index.html"
        }
        if relPath.hasPrefix("/") {
            relPath.removeFirst()
        }

        let target = webRoot.appendingPathComponent(relPath).standardizedFileURL
        guard target.path.hasPrefix(webRoot.path),
              let data = try? Data(contentsOf: target) else {
            let response = HTTPURLResponse(
                url: url,
                statusCode: 404,
                httpVersion: "HTTP/1.1",
                headerFields: ["Content-Type": "text/plain; charset=utf-8"]
            )!
            urlSchemeTask.didReceive(response)
            urlSchemeTask.didReceive(Data("Not found".utf8))
            urlSchemeTask.didFinish()
            return
        }

        let mime = Self.mimeType(forExtension: target.pathExtension.lowercased())
        let response = HTTPURLResponse(
            url: url,
            statusCode: 200,
            httpVersion: "HTTP/1.1",
            headerFields: [
                "Content-Type": mime,
                "Content-Length": "\(data.count)",
                "Cache-Control": "no-store"
            ]
        )!
        urlSchemeTask.didReceive(response)
        urlSchemeTask.didReceive(data)
        urlSchemeTask.didFinish()
    }

    func webView(_ webView: WKWebView, stop urlSchemeTask: WKURLSchemeTask) {}

    private static func mimeType(forExtension ext: String) -> String {
        switch ext {
        case "html": return "text/html; charset=utf-8"
        case "css": return "text/css; charset=utf-8"
        case "js", "mjs": return "application/javascript; charset=utf-8"
        case "json": return "application/json; charset=utf-8"
        case "svg": return "image/svg+xml"
        case "png": return "image/png"
        case "jpg", "jpeg": return "image/jpeg"
        default: return "application/octet-stream"
        }
    }
}

// MARK: - App Delegate (Menu Bar App, hidden on startup, opens on click)
final class AppDelegate: NSObject, NSApplicationDelegate, WKUIDelegate, WKNavigationDelegate, WKDownloadDelegate, NSWindowDelegate {
    private var window: NSWindow!
    private var webView: WKWebView!
    private var statusItem: NSStatusItem!
    private var contextMenu: NSMenu!
    private var toggleMenuItem: NSMenuItem!
    private var alwaysOnTopItem: NSMenuItem!

    private var alwaysOnTop = false

    private let frameDefaultsKey = "TetelMenuBarWindowFrameV1"
    private let onTopDefaultsKey = "TetelMenuBarAlwaysOnTopV1"

    func applicationDidFinishLaunching(_ notification: Notification) {
        // Lives cleanly in the top menu bar without a Dock icon
        NSApp.setActivationPolicy(.accessory)

        alwaysOnTop = UserDefaults.standard.bool(forKey: onTopDefaultsKey)

        setupWindow()
        setupMenuBar()
        loadWebContent()
        // Keep window hidden at startup — user opens it with one click from the top menu bar
    }

    private func setupWindow() {
        let visible = NSScreen.main?.visibleFrame ?? NSRect(x: 80, y: 80, width: 1280, height: 800)
        let defaultW = min(1180, visible.width * 0.86)
        let defaultH = min(800, visible.height * 0.88)
        var initialRect = NSRect(
            x: visible.midX - defaultW / 2,
            y: visible.midY - defaultH / 2,
            width: defaultW,
            height: defaultH
        )

        if let savedStr = UserDefaults.standard.string(forKey: frameDefaultsKey) {
            let parsed = NSRectFromString(savedStr)
            if parsed.width >= 520 && parsed.height >= 360 {
                initialRect = parsed
            }
        }

        window = NSWindow(
            contentRect: initialRect,
            styleMask: [.titled, .closable, .miniaturizable, .resizable],
            backing: .buffered,
            defer: false
        )
        window.title = "Államvizsga (1–6. & 1–7. Tétel) – Jegyzet & Animációk"
        window.delegate = self
        window.minSize = NSSize(width: 560, height: 400)
        window.isReleasedWhenClosed = false
        window.level = alwaysOnTop ? .floating : .normal

        let webConfig = WKWebViewConfiguration()
        webConfig.websiteDataStore = .default()
        let handler = LocalWebSchemeHandler(webRoot: resolveWebRoot())
        webConfig.setURLSchemeHandler(handler, forURLScheme: "tetelwidget")

        webView = WKWebView(frame: window.contentView!.bounds, configuration: webConfig)
        webView.autoresizingMask = [.width, .height]
        webView.uiDelegate = self
        webView.navigationDelegate = self
        window.contentView?.addSubview(webView)
    }

    private func resolveWebRoot() -> URL {
        if let res = Bundle.main.resourceURL?.appendingPathComponent("web"),
           FileManager.default.fileExists(atPath: res.appendingPathComponent("index.html").path) {
            return res
        }
        return URL(fileURLWithPath: "/Users/pankotaiimre/.gemini/antigravity/scratch/tetel-5-optimalizalas")
    }

    private func loadWebContent() {
        if let url = URL(string: "tetelwidget://app/index.html") {
            webView.load(URLRequest(url: url))
        }
    }

    private func setupMenuBar() {
        statusItem = NSStatusBar.system.statusItem(withLength: NSStatusItem.variableLength)
        if let button = statusItem.button {
            button.title = "Államvizsga Tételek"
            button.toolTip = "Bal kattintás: Megnyitás / Elrejtés • Jobb kattintás: Menü"
            button.target = self
            button.action = #selector(statusBarClicked(_:))
            button.sendAction(on: [.leftMouseUp, .rightMouseUp])
        }

        contextMenu = NSMenu()
        toggleMenuItem = NSMenuItem(title: "Ablak megnyitása", action: #selector(toggleWindow), keyEquivalent: "")
        alwaysOnTopItem = NSMenuItem(title: "Mindig felül (lebegő)", action: #selector(toggleAlwaysOnTop), keyEquivalent: "")
        alwaysOnTopItem.state = alwaysOnTop ? .on : .off

        contextMenu.addItem(toggleMenuItem)
        contextMenu.addItem(alwaysOnTopItem)
        contextMenu.addItem(NSMenuItem.separator())
        contextMenu.addItem(NSMenuItem(title: "Oldal újratöltése", action: #selector(reloadWeb), keyEquivalent: "r"))
        contextMenu.addItem(NSMenuItem(title: "Méret visszaállítása", action: #selector(resetGeometry), keyEquivalent: ""))
        contextMenu.addItem(NSMenuItem.separator())
        contextMenu.addItem(NSMenuItem(title: "Kilépés", action: #selector(quitApp), keyEquivalent: "q"))
    }

    @objc private func statusBarClicked(_ sender: NSStatusBarButton) {
        if let event = NSApp.currentEvent, event.type == .rightMouseUp {
            toggleMenuItem.title = window.isVisible ? "Ablak elrejtése" : "Ablak megnyitása"
            statusItem.menu = contextMenu
            statusItem.button?.performClick(nil)
            statusItem.menu = nil
        } else {
            toggleWindow()
        }
    }

    @objc private func toggleWindow() {
        if window.isVisible {
            window.orderOut(nil)
        } else {
            window.level = alwaysOnTop ? .floating : .normal
            window.makeKeyAndOrderFront(nil)
            NSApp.activate(ignoringOtherApps: true)
        }
    }

    @objc private func toggleAlwaysOnTop() {
        alwaysOnTop.toggle()
        UserDefaults.standard.set(alwaysOnTop, forKey: onTopDefaultsKey)
        alwaysOnTopItem.state = alwaysOnTop ? .on : .off
        window.level = alwaysOnTop ? .floating : .normal
    }

    @objc private func resetGeometry() {
        let visible = NSScreen.main?.visibleFrame ?? NSRect(x: 80, y: 80, width: 1280, height: 800)
        let w = min(1180, visible.width * 0.86)
        let h = min(800, visible.height * 0.88)
        let rect = NSRect(x: visible.midX - w / 2, y: visible.midY - h / 2, width: w, height: h)
        window.setFrame(rect, display: true, animate: true)
        saveWindowFrame()
        if !window.isVisible {
            toggleWindow()
        }
    }

    @objc private func reloadWeb() {
        loadWebContent()
    }

    @objc private func quitApp() {
        NSApp.terminate(nil)
    }

    // Hide instead of quitting when clicking the red close button
    func windowShouldClose(_ sender: NSWindow) -> Bool {
        window.orderOut(nil)
        return false
    }

    private func saveWindowFrame() {
        UserDefaults.standard.set(NSStringFromRect(window.frame), forKey: frameDefaultsKey)
    }

    func windowDidMove(_ notification: Notification) { saveWindowFrame() }
    func windowDidResize(_ notification: Notification) { saveWindowFrame() }

    // MARK: - WKUIDelegate (alert & confirm support)
    func webView(_ webView: WKWebView, runJavaScriptAlertPanelWithMessage message: String, initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping () -> Void) {
        let alert = NSAlert()
        alert.messageText = message
        alert.addButton(withTitle: "Rendben")
        alert.runModal()
        completionHandler()
    }

    func webView(_ webView: WKWebView, runJavaScriptConfirmPanelWithMessage message: String, initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping (Bool) -> Void) {
        let alert = NSAlert()
        alert.messageText = message
        alert.addButton(withTitle: "Igen")
        alert.addButton(withTitle: "Mégse")
        completionHandler(alert.runModal() == .alertFirstButtonReturn)
    }

    // MARK: - Download support ("Mentés (.html)")
    func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction, preferences: WKWebpagePreferences, decisionHandler: @escaping (WKNavigationActionPolicy, WKWebpagePreferences) -> Void) {
        if navigationAction.shouldPerformDownload {
            decisionHandler(.download, preferences)
            return
        }
        decisionHandler(.allow, preferences)
    }

    func webView(_ webView: WKWebView, navigationAction: WKNavigationAction, didBecome download: WKDownload) {
        download.delegate = self
    }

    func download(_ download: WKDownload, decideDestinationUsing response: URLResponse, suggestedFilename: String, completionHandler: @escaping (URL?) -> Void) {
        let panel = NSSavePanel()
        panel.nameFieldStringValue = suggestedFilename
        panel.allowedContentTypes = suggestedFilename.hasSuffix(".json") ? [.json] : [.html]
        if panel.runModal() == .OK {
            completionHandler(panel.url)
        } else {
            completionHandler(nil)
        }
    }
}

// MARK: - Entry Point
let app = NSApplication.shared
let delegate = AppDelegate()
app.delegate = delegate
app.run()
