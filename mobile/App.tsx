import type React from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { BackHandler, Keyboard, Linking, Platform, View } from "react-native";
import { WebView, type WebViewNavigation } from "react-native-webview";
import {
  SafeAreaProvider,
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import * as SplashScreen from "expo-splash-screen";
import Constants from "expo-constants";
import { OfflineScreen } from "./src/OfflineScreen";

SplashScreen.preventAutoHideAsync().catch(() => {});

const WEB_URL: string =
  (Constants.expoConfig?.extra?.webUrl as string | undefined) ??
  "https://labs.borderlesscoding.com/ai-mock-interview/dashboard";
const ALLOWED_PREFIX = "https://labs.borderlesscoding.com/ai-mock-interview";
const USER_AGENT_SUFFIX = `HoneApp/${Constants.expoConfig?.version ?? "1.0.0"}`;

function isInternal(url: string) {
  return (
    url === "about:blank" ||
    url === ALLOWED_PREFIX ||
    url.startsWith(`${ALLOWED_PREFIX}/`) ||
    url.startsWith(`${ALLOWED_PREFIX}?`)
  );
}

/**
 * Android draws edge-to-edge (mandatory since Expo SDK 54), so the soft
 * keyboard no longer resizes the window and would cover the chat composer.
 * Pad the WebView by the keyboard height so the page (which expects Android
 * to resize the viewport) shrinks above it. iOS WKWebView already behaves
 * like Safari and is handled by the web app itself.
 */
function useAndroidKeyboardPadding() {
  const insets = useSafeAreaInsets();
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  useEffect(() => {
    if (Platform.OS !== "android") return;
    const show = Keyboard.addListener("keyboardDidShow", (e) =>
      setKeyboardHeight(e.endCoordinates.height),
    );
    const hide = Keyboard.addListener("keyboardDidHide", () =>
      setKeyboardHeight(0),
    );
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  // The SafeAreaView already reserves the bottom inset (navigation bar).
  return Math.max(0, keyboardHeight - insets.bottom);
}

export default function App() {
  return (
    <SafeAreaProvider>
      <HoneWebView />
    </SafeAreaProvider>
  );
}

function HoneWebView() {
  const webRef = useRef<React.ComponentRef<typeof WebView>>(null);
  const canGoBack = useRef(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (Platform.OS !== "android") return;
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      if (canGoBack.current) {
        webRef.current?.goBack();
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, []);

  const shouldStart = useCallback((req: { url: string }) => {
    if (isInternal(req.url)) return true;
    Linking.openURL(req.url).catch(() => {});
    return false;
  }, []);

  const onNav = useCallback((nav: WebViewNavigation) => {
    canGoBack.current = nav.canGoBack;
  }, []);

  const retry = useCallback(() => {
    setFailed(false);
    webRef.current?.reload();
  }, []);

  const keyboardPadding = useAndroidKeyboardPadding();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#ffffff" }}>
      {/* The web app is light-only: keep dark status bar icons even when the phone is in dark mode. */}
      <StatusBar style="dark" />
      <View style={{ flex: 1, paddingBottom: keyboardPadding }}>
        <WebView
          ref={webRef}
          source={{ uri: WEB_URL }}
          applicationNameForUserAgent={USER_AGENT_SUFFIX}
          javaScriptEnabled
          domStorageEnabled
          sharedCookiesEnabled
          setSupportMultipleWindows={false}
          pullToRefreshEnabled
          mediaCapturePermissionGrantType="grant"
          allowsInlineMediaPlayback
          mediaPlaybackRequiresUserAction={false}
          onShouldStartLoadWithRequest={shouldStart}
          onNavigationStateChange={onNav}
          onLoadEnd={() => SplashScreen.hideAsync().catch(() => {})}
          onLoadStart={() => setFailed(false)}
          onError={() => setFailed(true)}
          onHttpError={(e) => {
            if (e.nativeEvent.statusCode >= 500) setFailed(true);
          }}
          style={{ flex: 1 }}
        />
        {failed && <OfflineScreen onRetry={retry} />}
      </View>
    </SafeAreaView>
  );
}
