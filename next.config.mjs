/** @type {import('next').NextConfig} */
const nextConfig = {
  // Security headers
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-DNS-Prefetch-Control", value: "on" },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          {
            key: "Content-Security-Policy",
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-inline' 'unsafe-eval' js.stripe.com *.vercel-insights.com",
              "style-src 'self' 'unsafe-inline' fonts.googleapis.com",
              "img-src 'self' data: blob:",
              "font-src 'self' fonts.gstatic.com",
              "connect-src 'self' https://*.supabase.co https://api.stripe.com https://sentry.io https://*.ingest.sentry.io",
              "frame-src js.stripe.com",
              "base-uri 'self'",
              "form-action 'self'",
            ].join("; ")
          }
        ],
      },
    ];
  },
  // TypeScript configuration
  typescript: {
    ignoreBuildErrors: false, // Enable type checking for better performance
  },
  
  // Image optimization
  images: {
    formats: ['image/webp', 'image/avif'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    minimumCacheTTL: 31536000, // 1 year
    dangerouslyAllowSVG: true,
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },
  
  // Compression
  compress: true,
  
  // Webpack optimizations (disabled for Turbopack compatibility)
  // webpack: (config, { dev, isServer }) => {
  //   // Fix for webpack module loading issues
  //   if (dev && !isServer) {
  //     config.resolve.fallback = {
  //       ...config.resolve.fallback,
  //       fs: false,
  //       net: false,
  //       tls: false,
  //     };
  //   }
  //   
  //   // Advanced chunk splitting
  //   config.optimization = {
  //     ...config.optimization,
  //     splitChunks: {
  //       chunks: 'all',
  //       minSize: 20000,
  //       maxSize: 244000,
  //       cacheGroups: {
  //         default: {
  //           minChunks: 2,
  //           priority: -20,
  //           reuseExistingChunk: true,
  //         },
  //         vendor: {
  //           test: /[\\/]node_modules[\\/]/,
  //           name: 'vendors',
  //           priority: -10,
  //           chunks: 'all',
  //         },
  //         react: {
  //           test: /[\\/]node_modules[\\/](react|react-dom)[\\/]/,
  //           name: 'react',
  //           priority: 20,
  //           chunks: 'all',
  //         },
  //         ui: {
  //           test: /[\\/]node_modules[\\/](@radix-ui|lucide-react)[\\/]/,
  //           name: 'ui',
  //           priority: 15,
  //           chunks: 'all',
  //         },
  //         utils: {
  //           test: /[\\/]node_modules[\\/](lodash|date-fns|clsx)[\\/]/,
  //           name: 'utils',
  //           priority: 10,
  //           chunks: 'all',
  //         },
  //       },
  //     },
  //   };
  //   
  //   // Tree shaking optimization (removed usedExports to avoid conflict with cacheUnaffected)
  //   config.optimization.sideEffects = false;
  //   
  //   return config;
  // },
  
  // Experimental features
  experimental: {
    optimizeCss: true,
    optimizePackageImports: [
      'lucide-react',
      '@radix-ui/react-icons',
      '@radix-ui/react-dialog',
      '@radix-ui/react-dropdown-menu',
      '@radix-ui/react-select',
      '@radix-ui/react-tabs',
      '@radix-ui/react-toast',
      '@radix-ui/react-accordion',
      '@radix-ui/react-alert-dialog',
      '@radix-ui/react-avatar',
      '@radix-ui/react-checkbox',
      '@radix-ui/react-collapsible',
      '@radix-ui/react-context-menu',
      '@radix-ui/react-hover-card',
      '@radix-ui/react-label',
      '@radix-ui/react-menubar',
      '@radix-ui/react-navigation-menu',
      '@radix-ui/react-popover',
      '@radix-ui/react-progress',
      '@radix-ui/react-radio-group',
      '@radix-ui/react-scroll-area',
      '@radix-ui/react-separator',
      '@radix-ui/react-slider',
      '@radix-ui/react-slot',
      '@radix-ui/react-switch',
      '@radix-ui/react-toggle',
      '@radix-ui/react-toggle-group',
      '@radix-ui/react-tooltip',
    ],
  },
  
  // Output configuration
  output: 'standalone',
  
  // Power optimization
  poweredByHeader: false,
  
  // Trailing slash
  trailingSlash: false,
  
  // Turbopack configuration
  turbopack: {},
}

export default nextConfig
