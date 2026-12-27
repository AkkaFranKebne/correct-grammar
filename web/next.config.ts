/** @type {import('next').NextConfig} */
const nextConfig = {
  // React Compiler (stable in Next 16): memoises components automatically.
  // Components that break the Rules of React are skipped; the react-hooks lint rules show them.
  reactCompiler: true,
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
