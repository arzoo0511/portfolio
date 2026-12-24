import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Fonts never change under the same name, so browsers can keep them for good.
  headers: async () => [{ source: "/fonts/:file*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] }],
};

export default nextConfig;
