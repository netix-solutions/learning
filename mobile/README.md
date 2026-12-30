# SunSharp for iPhone and iPad

The app is a native shell (Capacitor 9) around the website at sunsharp.app, plus things only an app can do:

- **Offline practice.** 1,085 questions, with art and sounds, ship inside the app (`offline/`). It opens when the website can't be reached, and from "Just practice" without an account. Offline stars stay on the device; they never become tokens.
- **Touch feedback** on right answers, and a **daily practice reminder** a parent sets under Account.
- **Camera** for the kids' QR sign-in.
- **A check that pages are drawing.** If a web view loads a page but stops drawing it, the app opens a new one (`DrawingCheck` in `SunSharpViewController.swift`).

Website changes reach the app as soon as they are live. Only changes in this folder need a new App Store version.

## What is different inside the app

The shell adds `SunSharpApp/` to the browser name. `src/lib/native-app.ts` looks for it, and then:

- the marketing, pricing and billing pages are swapped for `/welcome` and `/parent/account` (`src/proxy.ts`);
- Stripe checkout, the billing portal and coupons are refused (`src/app/actions/billing.ts`);
- Google Analytics never loads;
- links that leave the app, phone numbers, email and creating an account ask a grown-up's question first (`src/components/native/NativeApp.tsx`).

**The app is free.** The website charges a yearly plan, but nothing is locked inside the app whatever an account's plan is (`src/lib/entitlement.ts`), and it shows no prices. Keep it that way until the app has Apple's in-app purchase: Apple can reject or remove an app that needs a plan bought anywhere else.

## Building

Needs a Mac with Xcode 27 and Node 24.

```
cd mobile
npm ci
npm run open
```

`SUNSHARP_URL=http://localhost:3000 npm run sync` points a test build at a local website. That also needs `NSAllowsLocalNetworking` in `Info.plist`; do not commit it.

Without a Mac, the "iPhone and iPad app" check on GitHub builds the app and runs it in both simulators against a made-up family. Its pictures are attached to each run.

## Before the first submission

1. Register the bundle ID `app.sunsharp` in the Apple developer account, then create the app record in App Store Connect with it. It can never change after the first upload.
2. In App Store Connect, under Users and Access, Integrations, make a team API key with the **Admin** role (a lower role can't use Apple's cloud signing).
3. Add four Actions secrets to this GitHub repository. Never commit them; the repository is public.
   - `APPLE_TEAM_ID`: the ten-character Team ID
   - `APP_STORE_KEY_ID` and `APP_STORE_ISSUER_ID`: shown beside the key
   - `APP_STORE_KEY`: the whole text of the downloaded `.p8` file
4. Run "Send the app to TestFlight" from the Actions tab, on `main`. It uploads a build for testing and submits nothing for review. Then try it on a real iPhone and iPad.
5. Run "Send the App Store pictures" from the Actions tab, on `main`. It adds the pictures in `app-store/` to the version being prepared. To change a picture later, remove the old ones in App Store Connect first; sizes that already have pictures are left alone.
6. The store page: words, age rating, privacy answers, and a demo parent and child login for Apple's reviewer.

Privacy answers must match `ios/App/App/PrivacyInfo.xcprivacy`: name, email, phone number, user ID and product interaction, all linked to the account, used only to run the app (product interaction also picks what to practice), never for tracking.
