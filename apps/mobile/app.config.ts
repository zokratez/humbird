import type { ExpoConfig } from "expo/config";

import {
  ANDROID_PACKAGE,
  APP_NAME,
  IOS_BUNDLE_ID,
  SCHEME,
  SLUG,
} from "./config/brand";

const config: ExpoConfig = {
  name: APP_NAME,
  slug: SLUG,
  scheme: SCHEME,
  version: "0.0.1",
  orientation: "portrait",
  userInterfaceStyle: "automatic",
  plugins: ["expo-router"],
  ios: {
    bundleIdentifier: IOS_BUNDLE_ID,
    supportsTablet: false,
  },
  android: {
    package: ANDROID_PACKAGE,
  },
};

export default config;
