/** True inside the Expo WebView shell, which appends "HoneApp/<version>" to the UA. */
export function isNativeApp(): boolean {
  return typeof navigator !== "undefined" && /\bHoneApp\//.test(navigator.userAgent);
}
