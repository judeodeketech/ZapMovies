/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  async rewrites() {
    return [
      {
        source: "/embed/movie/:id",
        destination: "https://vidsrc.sh/embed/movie/:id",
      },
      {
        source: "/embed/tv/:id/:season/:episode",
        destination: "https://vidsrc.sh/embed/tv/:id/:season/:episode",
      },
      {
        source: "/embed/vidlink/movie/:id",
        destination: "https://vidlink.pro/movie/:id",
      },
      {
        source: "/embed/vidlink/tv/:id/:season/:episode",
        destination: "https://vidlink.pro/tv/:id/:season/:episode",
      },
    ]
  },
}

export default nextConfig
