import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  /* config options here */
  typescript: {
    ignoreBuildErrors: true,
  },
  reactStrictMode: false,
  transpilePackages: [
    '@tiptap/suggestion',
    '@tiptap/core',
    '@tiptap/extension-*',
    '@tiptap/react',
    '@tiptap/pm',
    '@tiptap/starter-kit',
    'tippy.js',
  ],
};

export default nextConfig;
