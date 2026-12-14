import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  poweredByHeader: false,
  compress: true,
  typedRoutes: true,
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    formats: ['image/webp', 'image/avif'],
  },
  // PDF 폰트는 코드에서 import하지 않고 파일 경로로 읽으므로, 배포 산출물에 직접 포함시킨다.
  outputFileTracingIncludes: {
    '/quotes/[token]/pdf': ['./src/assets/fonts/**/*'],
  },
  experimental: {
    optimizePackageImports: ['lucide-react'],
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'origin-when-cross-origin',
          },
        ],
      },
      {
        // 견적서 경로: 색인 차단 + 토큰이 Referer로 유출되지 않도록 차단.
        // 같은 키는 뒤에 오는 규칙이 덮어쓴다.
        source: '/quotes/:path*',
        headers: [
          {
            key: 'X-Robots-Tag',
            value: 'noindex, nofollow',
          },
          {
            key: 'Referrer-Policy',
            value: 'no-referrer',
          },
        ],
      },
      {
        // 관리자 경로: 색인 차단 + Referer 유출 차단.
        source: '/admin/:path*',
        headers: [
          {
            key: 'X-Robots-Tag',
            value: 'noindex, nofollow',
          },
          {
            key: 'Referrer-Policy',
            value: 'no-referrer',
          },
        ],
      },
    ]
  },
}

export default nextConfig
