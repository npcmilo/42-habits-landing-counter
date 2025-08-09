import { defineConfig } from "@remix-run/dev";

export default defineConfig({
  serverBuildTarget: "vercel",
  future: {
    v3_fetcherPersist: true,
    v3_relativeSplatPath: true,
    v3_throwAbortReason: true,
  },
  serverModuleFormat: "esm",
});
