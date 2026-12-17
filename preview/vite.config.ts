import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
import path from "node:path";
/** Builds the same views into one static folder that works from any URL, for sharing a preview. Not the production build. */
const r = (p: string) => path.resolve(__dirname, p);
export default defineConfig({
  root: __dirname, base: "./", publicDir: r("public"),
  plugins: [react(), tailwind()],
  define: { "process.env.NEXT_PUBLIC_ASSET_BASE": JSON.stringify("."), "process.env.NEXT_PUBLIC_SITE_URL": '""', "process.env.NEXT_PUBLIC_GA4_ID": '""', "process.env.NEXT_PUBLIC_META_PIXEL_ID": '""', "process.env.NEXT_PUBLIC_NEWSLETTER_ENDPOINT": '""', "process.env.NEXT_PUBLIC_UPLOADS": '""', "process.env.NEXT_PUBLIC_SUPABASE_URL": '""', "process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY": '""', "process.env.NODE_ENV": '"production"' },
  resolve: { alias: { "@/lib/assets": r("shims/assets.ts"), "@": r("../src"), "next/link": r("shims/link.tsx"), "next/navigation": r("shims/navigation.ts") } },
  build: { outDir: "dist", emptyOutDir: true, assetsInlineLimit: 0, modulePreload: false, chunkSizeWarningLimit: 1200, rollupOptions: { output: { entryFileNames: "assets/app.js", chunkFileNames: "assets/c-[name].js", assetFileNames: "assets/[name][extname]" } } },
});
