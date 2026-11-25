export const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".webp": "image/webp",
  ".png": "image/png",
  ".txt": "text/plain; charset=utf-8",
  ".woff2": "font/woff2"
};

const security = {
  "Content-Security-Policy": "default-src 'self'; img-src 'self' https: data: blob:; style-src 'self'; font-src 'self'; frame-ancestors 'self'; base-uri 'self'; form-action 'self'; object-src 'none'",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "X-Content-Type-Options": "nosniff"
};

export function assetResponse(request, pathname, asset) {
  if (!asset) return new Response("Page not found.", { status: 404, headers: security });
  return new Response(request.method === "HEAD" ? null : asset, {
    headers: {
      ...security,
      "Content-Type": mimeTypes[pathname.slice(pathname.lastIndexOf("."))] || "application/octet-stream",
      "Cache-Control": pathname.startsWith("/assets/") && !pathname.endsWith(".js") ? "public, max-age=86400" : "no-cache"
    }
  });
}

export function createHandler(api, findAsset) {
  return async (request, db) => {
    const { pathname } = new URL(request.url);
    if (pathname.startsWith("/api/")) return api(request, db);
    if (request.method !== "GET" && request.method !== "HEAD") {
      return new Response("Method not allowed.", { status: 405, headers: { Allow: "GET, HEAD" } });
    }
    const asset = pathname === "/" ? "/index.html" : pathname;
    return assetResponse(request, asset, await findAsset(asset));
  };
}
