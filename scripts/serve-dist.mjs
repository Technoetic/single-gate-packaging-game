import { createReadStream, existsSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize, resolve } from "node:path";

const root = resolve("dist");
const port = Number(process.env.PORT ?? 4173);

const types = new Map([
  [".html", "text/html; charset=utf-8"],
  [".js", "text/javascript; charset=utf-8"],
  [".css", "text/css; charset=utf-8"],
  [".svg", "image/svg+xml"],
  [".png", "image/png"],
]);

const server = createServer((request, response) => {
  const requestedPath = decodeURIComponent(
    new URL(request.url ?? "/", `http://127.0.0.1:${port}`).pathname,
  );
  const candidate = normalize(
    join(root, requestedPath === "/" ? "index.html" : requestedPath),
  );
  const path =
    candidate.startsWith(root) && existsSync(candidate)
      ? candidate
      : join(root, "index.html");

  response.setHeader(
    "Content-Type",
    types.get(extname(path)) ?? "application/octet-stream",
  );
  createReadStream(path).pipe(response);
});

server.listen(port, "127.0.0.1", () => {
  console.log(`dist server: http://127.0.0.1:${port}`);
});
