import { resolve } from "node:path"

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: "2025-07-15",
  devtools: { enabled: true },
  srcDir: "src/",
  serverDir: resolve("./server"),
  css: ["~/assets/css/main.css"],
  modules: ["@nuxt/ui", "@nuxt/fonts", "@nuxt/eslint"],
  app: {
    head: {
      title: "Status Service",
      titleTemplate: "%s · Status Service",
    },
  },
  fonts: {
    families: [
      {
        name: "Inter",
        provider: "google",
        weights: [400, 500, 600, 700],
        styles: ["normal"],
      },
      {
        name: "Fraunces",
        provider: "google",
        weights: [400, 600, 700],
        styles: ["normal"],
      },
    ],
  },
  runtimeConfig: {
    adminPassword: process.env.NUXT_ADMIN_PASSWORD || "admin",
    adminSecret: process.env.NUXT_ADMIN_SECRET || "",
    public: {
      appName: "Status Service",
    },
  },
  vite: {
    server: {
      allowedHosts: ["sponsored-soon.gl.at.ply.gg"],
    },
  },
})
