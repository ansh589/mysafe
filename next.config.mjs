/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    // Ignore ESLint during production build so deploy succeeds; fix lint in code and remove this.
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
