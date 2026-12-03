import type { ExpoConfig } from "expo/config";

const WEB_URL =
  process.env.EXPO_PUBLIC_WEB_URL ??
  "https://labs.borderlesscoding.com/ai-mock-interview/dashboard";

const config: ExpoConfig = {
  name: "Hone",
  slug: "hone",
  scheme: "hone",
  version: "1.0.0",
  orientation: "portrait",
  userInterfaceStyle: "light",
  backgroundColor: "#ffffff",
  icon: "./assets/icon.png",
  ios: {
    bundleIdentifier: "com.borderlesscoding.hone",
    buildNumber: "1",
    supportsTablet: false,
    infoPlist: {
      NSMicrophoneUsageDescription:
        "O Hone usa o microfone para você responder às perguntas da entrevista por voz.",
      ITSAppUsesNonExemptEncryption: false,
    },
  },
  android: {
    package: "com.borderlesscoding.hone",
    versionCode: 1,
    permissions: ["RECORD_AUDIO", "MODIFY_AUDIO_SETTINGS"],
    adaptiveIcon: {
      foregroundImage: "./assets/adaptive-icon.png",
      backgroundColor: "#ffffff",
    },
  },
  plugins: [
    [
      "expo-splash-screen",
      {
        image: "./assets/splash-icon.png",
        backgroundColor: "#ffffff",
        imageWidth: 200,
      },
    ],
    "expo-status-bar",
  ],
  extra: {
    webUrl: WEB_URL,
    eas: {
      // Set via `eas init` (or EAS_PROJECT_ID); intentionally left unset.
      projectId: process.env.EAS_PROJECT_ID,
    },
  },
};

export default config;
