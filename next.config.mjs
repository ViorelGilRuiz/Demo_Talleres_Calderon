export default {
  devIndicators: false,
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: Object.entries({
          "X-Robots-Tag": "noindex, nofollow, noarchive",
          "X-Content-Type-Options": "nosniff",
          "X-Frame-Options": "DENY",
          "Referrer-Policy": "no-referrer",
          "Content-Security-Policy":
            "form-action 'none'; base-uri 'self'; frame-ancestors 'none'; object-src 'none'",
        }).map(([key, value]) => ({ key, value })),
      },
    ];
  },
};
