import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["shared"],
  turbopack: {},
  typescript: { ignoreBuildErrors: true },
  eslint: { ignoreDuringBuilds: true },
  webpack: (config, { dev }) => {
    if (dev) {
      // On Windows with pnpm workspaces, native fs.watch can emit spurious
      // change events for symlinked packages (like 'shared'), causing constant
      // HMR reloads. Polling avoids this, and ignored paths prevent watching
      // the symlinked shared package which triggers spurious rebuilds.
      config.watchOptions = {
        ...config.watchOptions,
        poll: 500,
        aggregateTimeout: 300,
        ignored: [
          '**/node_modules/**',
          '**/.git/**',
          '**/.next/**',
          '**/backend/**',
          '**/shared/**',
        ],
      };
    }
    return config;
  },
};

export default nextConfig;
