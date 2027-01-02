import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  agentRules: false,
  webpack(config, context) {
    // Windows visual preview only. The real Worker build uses Vinext and D1.
    if (context.dev && process.env.PAWBANGLA_LOCAL_PREVIEW === "1") {
      config.plugins ??= [];
      config.plugins.push(new context.webpack.NormalModuleReplacementPlugin(
        /^cloudflare:workers$/,
        path.resolve(process.cwd(), "scripts/local-preview-workers.ts"),
      ));
    }
    return config;
  },
};

export default nextConfig;
