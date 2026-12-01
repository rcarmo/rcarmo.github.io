// Serve the staged site over HTTP for previews. Pages use absolute /assets
// paths, so file:// previews load no CSS. Usage: make serve [PORT=8080]
import { join, resolve, sep } from "node:path";
import { siteRoot } from "../project-paths";

export function serveHandler(root: string): (req: Request) => Promise<Response> {
  root = resolve(root);
  return async req => {
    const url = new URL(req.url);
    const encodedPath = url.pathname.replace(/^\/+/, "/");
    let path: string;
    try { path = decodeURIComponent(encodedPath); }
    catch { return new Response("bad request", { status: 400 }); }
    path = "/" + path.replace(/^\/+/, "");
    if (path.endsWith("/")) path += "index.html";
    const file = resolve(join(root, path));
    if (file !== root && !file.startsWith(root + sep)) return new Response("forbidden", { status: 403 });
    const f = Bun.file(file);
    if (await f.exists()) return new Response(f);
    const index = Bun.file(join(file, "index.html"));
    if (await index.exists()) {
      const location = `${encodedPath.replace(/\/$/, "")}/${url.search}`;
      return new Response(null, { status: 301, headers: { location } });
    }
    return new Response("not found", { status: 404 });
  };
}

if (import.meta.main) {
  const root = resolve(siteRoot);
  const port = Number(process.env.PORT || 8080);
  const server = Bun.serve({ port, hostname: "::", fetch: serveHandler(root) }); // dual-stack: localhost may resolve to ::1
  console.log(`Serving ${root} at http://localhost:${server.port}/`);
}
