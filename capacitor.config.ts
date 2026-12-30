import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "tj.bozorcha.marketplace",
  appName: "BOZORCHA TJ",
  webDir: "www",
  server: {
    url: "https://bozorcha-tj.netlify.app",
    cleartext: false,
    androidScheme: "https",
  },
  android: {
    allowMixedContent: false,
  },
};

export default config;
