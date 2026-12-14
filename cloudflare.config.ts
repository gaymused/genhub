import { bindings, defineConfig, defineWorker } from "cf/config";

export default defineConfig({
  accountId: "0a8fd0acd086e68c9b558159fac0d7a8",
  worker: defineWorker({
    name: "genhub-migration-preview",
    entrypoint: "vinext/server/fetch-handler",
    compatibilityDate: "2026-12-14",
    compatibilityFlags: ["nodejs_compat"],
    assets: {
      htmlHandling: "none",
      notFoundHandling: "none",
      runWorkerFirst: ["/*", "!/_next/static/*", "!/*/_next/static/*"],
    },
    env: {
      ASSETS: bindings.assets(),
    },
  }),
});
