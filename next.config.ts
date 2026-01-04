import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // Optimizaciones para producción
  reactStrictMode: true,
  swcMinify: true,
  // Configuración para imágenes externas si las usas
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**.shutterstock.com',
      },
      {
        protocol: 'https',
        hostname: '**.unsplash.com',
      },
    ],
  },
};

export default nextConfig;
