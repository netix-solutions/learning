// SUNSHARP_URL points a test build at a local copy of the website.
module.exports = {
  appId: "app.sunsharp",
  appName: "SunSharp",
  webDir: "www",
  backgroundColor: "#5cd3ff",
  server: {
    url: process.env.SUNSHARP_URL || "https://sunsharp.app",
    appStartPath: "/welcome",
    // Shown whenever the website can't be reached.
    errorPath: "offline/index.html",
  },
  ios: {
    // src/lib/native-app.ts looks for this name.
    appendUserAgent: "SunSharpApp/1.0",
  },
  plugins: {
    // The page takes the launch picture away when it is ready. This is only the longest wait.
    SplashScreen: { launchShowDuration: 6000, launchFadeOutDuration: 250, backgroundColor: "#5cd3ff", showSpinner: false },
    LocalNotifications: { presentationOptions: ["banner", "list", "sound"] },
  },
};
