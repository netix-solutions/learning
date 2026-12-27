/**
 * The iPhone and iPad app is these same pages inside a native shell (see
 * mobile/README.md). The shell adds this token to its browser name, and puts a
 * bridge on the page for the few things only a native app can do.
 */
export const NATIVE_APP_TOKEN = "SunSharpApp/";
/** The practice pages that ship inside the app, so they open with no internet. */
export const OFFLINE_PRACTICE_URL = "capacitor://localhost/offline/index.html";

export function isNativeUserAgent(userAgent: string | null | undefined) {
  return !!userAgent?.includes(NATIVE_APP_TOKEN);
}

/** In the browser: are we inside the app? Always false while rendering on the server. */
export function isNativeApp() {
  return typeof navigator !== "undefined" && isNativeUserAgent(navigator.userAgent);
}

type Bridge = { nativePromise?: (plugin: string, method: string, options?: object) => Promise<unknown> };

/** Call the native side. Rejects outside the app, so callers must allow for that. */
export async function callNative<T = unknown>(plugin: string, method: string, options: object = {}): Promise<T> {
  const bridge = (window as unknown as { Capacitor?: Bridge }).Capacitor;
  if (!isNativeApp() || !bridge?.nativePromise) throw new Error("Not in the app");
  return (await bridge.nativePromise(plugin, method, options)) as T;
}

/* ---- Practice reminders: one daily notification kept on this device ---- */

const REMINDER_ID = 1;
type Pending = { notifications: { id: number; schedule?: { on?: { hour?: number; minute?: number } } }[] };

/** The reminder time as "HH:MM", or null when there isn't one. */
export async function getReminder(): Promise<string | null> {
  const { notifications } = await callNative<Pending>("LocalNotifications", "getPending");
  const on = notifications.find((n) => Number(n.id) === REMINDER_ID)?.schedule?.on;
  if (on?.hour === undefined) return null;
  return [on.hour, on.minute ?? 0].map((n) => String(n).padStart(2, "0")).join(":");
}

export async function clearReminder() {
  await callNative("LocalNotifications", "cancel", { notifications: [{ id: REMINDER_ID }] });
}

/** Returns false when notifications are turned off for SunSharp in Settings. */
export async function setReminder(time: string): Promise<boolean> {
  const { display } = await callNative<{ display: string }>("LocalNotifications", "requestPermissions");
  if (display !== "granted") return false;
  const [hour, minute] = time.split(":").map(Number);
  await clearReminder();
  await callNative("LocalNotifications", "schedule", {
    notifications: [{ id: REMINDER_ID, title: "Time for a little practice", body: "Your next SunSharp adventure is ready.", schedule: { on: { hour, minute } } }],
  });
  return true;
}
