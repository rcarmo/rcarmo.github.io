// Serve the staged site over HTTP for previews. Pages use absolute /assets
// paths, so file:// previews load no CSS. Usage: make serve [PORT=8080]
import { join, resolve, sep } from "node:path";
import { siteRoot } from "../project-paths";

const root = resolve(siteRoot);
const port = Number(process.env.PORT || 8080);
const server = Bun.serve({
  port,
  hostname: "0.0.0.0",
  async fetch(req) {
    let path = decodeURIComponent(new URL(req.url).pathname);
    if (path.endsWith("/")) path += "index.html";
    const file = resolve(join(root, path));
    if (file !== root && !file.startsWith(root + sep)) return new Response("forbidden", { status: 403 });
    const f = Bun.file(file);
    if (await f.exists()) return new Response(f);
    const index = Bun.file(join(file, "index.html"));
    return (await index.exists()) ? Response.redirect(`${path}/`, 301) : new Response("not found", { status: 404 });
  },
});
console.log(`Serving ${root} at http://localhost:${server.port}/`);
