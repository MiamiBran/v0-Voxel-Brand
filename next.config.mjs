/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    unoptimized: true,
  },
}

// Keep the local comparison screen clear and avoid writing a second
// webpack cache in a nested preview checkout.
if (process.env.BRAND_VARIATIONS_PREVIEW === '1') {
  nextConfig.outputFileTracingRoot = process.cwd()
  nextConfig.devIndicators = false
  nextConfig.webpack = (config, { dev }) => {
    if (dev) config.cache = { type: 'memory' }
    return config
  }
}

export default nextConfig
