"use strict";
// Tiny static server for local play. Binds to 127.0.0.1 only.
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = __dirname;
const PORT = Number(process.env.PORT) || 8080;
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8" };
const ALLOWED = new Set(["index.html", "styles.css"]);

http
  .createServer((req, res) => {
    let rel = decodeURIComponent((req.url || "/").split("?")[0]).replace(/^\/+/, "") || "index.html";
    const file = path.normalize(path.join(ROOT, rel));
    const inJs = file.startsWith(path.join(ROOT, "js") + path.sep);
    if (!(ALLOWED.has(rel) || inJs) || !TYPES[path.extname(file)]) {
      res.writeHead(404).end("Not found");
      return;
    }
    fs.readFile(file, (err, data) => {
      if (err) return res.writeHead(404).end("Not found");
      res.writeHead(200, { "Content-Type": TYPES[path.extname(file)], "X-Content-Type-Options": "nosniff" });
      res.end(data);
    });
  })
  .listen(PORT, "127.0.0.1", () => console.log(`RHEL Quest running at http://127.0.0.1:${PORT}`));
