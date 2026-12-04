import type { NextConfig } from "next";

// Every app page is per-user (reads the Supabase session cookie), so we use the
// classic dynamic rendering model instead of Cache Components.
const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
