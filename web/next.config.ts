import type { NextConfig } from 'next';

// Dezelfde beveiliging die onze scan bij anderen verwacht. Onze eigen scan weigert hackwijzer.nl (lib/host.ts).
const securityHeaders = [
  { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  {
    key: 'Content-Security-Policy',
    value: [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline'",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data:",
      "font-src 'self'",
      "connect-src 'self'",
      "frame-ancestors 'none'",
      "base-uri 'self'",
      // Na het bestelformulier gaat de bezoeker door naar de betaalpagina van Mollie.
      "form-action 'self' https://*.mollie.com",
      "object-src 'none'",
      'upgrade-insecure-requests',
    ].join('; '),
  },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [
      { source: '/:path*', headers: securityHeaders },
      // Vercel zet op gecachte pagina's soms Access-Control-Allow-Origin: *. Dat is te breed.
      { source: '/((?!api/).*)', headers: [{ key: 'Access-Control-Allow-Origin', value: 'https://hackwijzer.nl' }] },
    ];
  },
};

export default nextConfig;
