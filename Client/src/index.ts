import { serve } from "bun";
import index from "./index.html";

// Adressen på .NET API'et (se launchSettings.json)
const apiUrl = process.env.API_URL || "http://localhost:5159";

const server = serve({
  // Det gratis API kan tage lidt tid om at vågne efter inaktivitet.
  idleTimeout: 120,
  routes: {
    // Send alle /api-kald videre til .NET API'et, så login-cookien virker
    "/api/*": (req) => {
      const url = new URL(req.url);
      const request = new Request(apiUrl + url.pathname + url.search, req);
      // API'et skal bruge sit eget værtsnavn.
      request.headers.delete("host");
      request.headers.set("accept-encoding", "identity");
      return fetch(request);
    },

    "/robots.txt": new Response("User-agent: *\nAllow: /\n", {
      headers: { "Content-Type": "text/plain" },
    }),

    // Serve index.html for all routes
    "/*": index,
  },

  development: process.env.NODE_ENV !== "production" && {
    hmr: true,
    console: true,
  },
});

console.log(`🚀 Server running at ${server.url}`);
