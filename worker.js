// Runs in front of the static site (see wrangler.jsonc).
// 1. www.trymypuppy.com -> trymypuppy.com, permanently (301), so Google sees one site.
// 2. The asset server's own trailing-slash and /index.html redirects are temporary (307).
//    Re-issue them as permanent (301) so search engines consolidate the URLs.
const CANONICAL_HOST = "trymypuppy.com";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.hostname === "www." + CANONICAL_HOST) {
      url.hostname = CANONICAL_HOST;
      return Response.redirect(url.toString(), 301);
    }
    const res = await env.ASSETS.fetch(request);
    if (res.status === 307 || res.status === 308) {
      const location = res.headers.get("Location");
      if (location) {
        const headers = new Headers(res.headers);
        return new Response(null, { status: 301, headers });
      }
    }
    return res;
  },
};
