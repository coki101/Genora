import { bindings, defineConfig } from "cf/config";
import * as entrypoint from "./src/worker.ts" with { type: "cf-worker" };

export default defineConfig({
  worker: {
    name: "genora-public",
    entrypoint,
    compatibilityDate: "2026-12-31",
    compatibilityFlags: ["nodejs_compat"],
    workersDev: true,
    assets: {
      notFoundHandling: "single-page-application",
      runWorkerFirst: ["/api/*"]
    },
    env: {
      ASSETS: bindings.assets(),
      API: bindings.worker({ worker: "genora-api" })
    }
  }
});
