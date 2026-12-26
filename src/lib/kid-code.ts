/**
 * The link inside a child's sign-in QR code: /kids/open#<one-time token>.
 * The token sits after the # so it never reaches server logs, and so apps that
 * preview a link before opening it cannot use the code up.
 */
export const KID_CODE_PATH = "/kids/open";
const TOKEN = /^[A-Za-z0-9_-]{20,200}$/;

export function kidCodeUrl(origin: string, token: string) {
  return `${origin.replace(/\/$/, "")}${KID_CODE_PATH}#${token}`;
}

/** The token in a scanned or opened link, or null when it isn't one of our codes. */
export function readKidCode(text: string): string | null {
  try {
    const url = new URL(text);
    const token = url.hash.slice(1);
    return url.pathname === KID_CODE_PATH && TOKEN.test(token) ? token : null;
  } catch {
    return null;
  }
}
