/** @type {import('next').NextConfig} */
const nextConfig = {
  // React Compiler (stable in Next 16): memoises components automatically.
  // Components that break the Rules of React are skipped; the react-hooks lint rules show them.
  reactCompiler: true,
  // No generated agent rules in web/AGENTS.md: ours live in the root AGENTS.md (design doc section 9).
  agentRules: false,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "a.storyblok.com",
        port: "",
        pathname: "/**",
        search: "",
      },
    ],
  },
};

module.exports = nextConfig;
