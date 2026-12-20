import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.unfogged.app",
  appName: "Unfogged",
  webDir: "dist",
  android: {
    useLegacyBridge: true,
  },
};

export default config;
