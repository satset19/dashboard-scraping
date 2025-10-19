import { defineConfig } from "umi";

export default defineConfig({
  antd: {},
  request: {},
  mfsu: false,
  alias: {
    "@": "./src",
  },
  routes: [
    {
      path: "/login",
      component: "@/pages/login",
      layout: false,
    },
    {
      path: "/",
      component: "@/layouts/index",
      layout: false,
      routes: [
        { path: "/", redirect: "/dashboard" },
        { path: "/dashboard", component: "@/pages/dashboard" },
        { path: "/jobs", component: "@/pages/jobs" },
        { path: "/jobs/create", component: "@/pages/jobs/create" },
        { path: "/jobs/:id", component: "@/pages/jobs/detail" },
        { path: "/settings", component: "@/pages/settings" },
        { path: "/admin", component: "@/pages/admin" },
      ],
    },
    {
      component: "@/pages/404",
    },
  ],
  npmClient: "yarn",
  plugins: ["@umijs/plugins/dist/antd", "@umijs/plugins/dist/request"],
  // proxy: {
  //   "/api": {
  //     target: "http://localhost:3000",
  //     changeOrigin: true,
  //     pathRewrite: { "^/api": "" },
  //   },
  // },
});
