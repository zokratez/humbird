import type { ExpoConfig } from "expo/config";

import {
  ANDROID_PACKAGE,
  APP_NAME,
  IOS_BUNDLE_ID,
  SCHEME,
  SLUG,
} from "./config/brand.ts";

const config: ExpoConfig = {
  name: APP_NAME,
  slug: SLUG,
  scheme: SCHEME,
  version: "0.0.1",
  orientation: "portrait",
  userInterfaceStyle: "automatic",
  plugins: [
    "expo-router",
    [
      "react-native-audio-api",
      {
        iosMicrophonePermission: `${APP_NAME} needs microphone access to turn humming into notes.`,
        androidPermissions: ["android.permission.RECORD_AUDIO"],
      },
    ],
  ],
  ios: {
    bundleIdentifier: IOS_BUNDLE_ID,
    supportsTablet: false,
  },
  android: {
    package: ANDROID_PACKAGE,
  },
  extra: {
    eas: {
      projectId: "d1aa1b6e-cf58-4e53-91be-109c4a69a44f",
    },
  },
};

export default config;
