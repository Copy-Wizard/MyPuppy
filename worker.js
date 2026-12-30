// Runs in front of the static site (see wrangler.jsonc).
// 1. http:// and www. both go to https://trymypuppy.com in one permanent (301) hop,
//    so Google sees one version of every URL.
// 2. The asset server's own trailing-slash and /index.html redirects are temporary (307).
//    Re-issue them as permanent (301) so search engines consolidate the URLs.
const CANONICAL_HOST = "trymypuppy.com";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const onOurDomain = url.hostname === CANONICAL_HOST || url.hostname === "www." + CANONICAL_HOST;
    // Only on the real domains, so local `wrangler dev` on http://127.0.0.1 keeps working.
    if (onOurDomain && (url.protocol === "http:" || url.hostname !== CANONICAL_HOST)) {
      url.protocol = "https:";
      url.hostname = CANONICAL_HOST;
      url.port = "";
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
