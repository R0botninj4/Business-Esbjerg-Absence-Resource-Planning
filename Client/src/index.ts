import { serve } from "bun";
import index from "./index.html";

const apiUrl = process.env.API_URL || "http://localhost:5159";

const server = serve({
  idleTimeout: 120,
  routes: {
    "/api/*": (req) => {
      const url = new URL(req.url);
      const request = new Request(apiUrl + url.pathname + url.search, req);
      request.headers.delete("host");
      request.headers.set("accept-encoding", "identity");
      return fetch(request);
    },

    "/robots.txt": new Response("User-agent: *\nAllow: /\n", {
      headers: { "Content-Type": "text/plain" },
    }),

    "/*": index,
  },

  development: process.env.NODE_ENV !== "production" && {
    hmr: true,
    console: true,
  },
});

console.log(`🚀 Server running at ${server.url}`);
