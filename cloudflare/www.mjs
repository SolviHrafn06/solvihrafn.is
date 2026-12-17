// Keep the main site's static assets on Cloudflare's direct asset path.
export default {
  fetch(request) {
    const url = new URL(request.url);
    url.protocol = 'https:';
    url.host = 'solvihrafn.is';
    url.port = '';
    return Response.redirect(url.href, 301);
  }
};
