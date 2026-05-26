import type { VercelRequest, VercelResponse } from "@vercel/node";
import { createReadStream, existsSync } from "fs";
import { join } from "path";
import { lookup } from "mime-types";

let handler: ((request: Request) => Promise<Response>) | undefined;

async function getHandler() {
  if (!handler) {
    try {
      // Try to load the server module - it might be CJS or ESM
      let serverModule: any;

      // Try CommonJS first
      try {
        serverModule = require("../dist/server.cjs");
      } catch {
        // If CJS fails, try dynamic import
        serverModule = await import("../dist/server.cjs");
      }

      // Extract the handler
      handler =
        serverModule.default?.fetch ||
        serverModule.default ||
        serverModule.fetch ||
        serverModule;

      if (typeof handler !== "function") {
        console.error(
          "Server module exports:",
          Object.keys(serverModule || {})
        );
        throw new Error("Server handler is not a function");
      }
    } catch (error) {
      console.error("Failed to load server handler:", error);
      throw error;
    }
  }
  return handler;
}

export default async (req: VercelRequest, res: VercelResponse) => {
  try {
    const pathname = new URL(req.url || "/", "https://example.com").pathname;

    // Try to serve static files from dist/public first
    const staticPath = join(process.cwd(), "dist/public", pathname.replace(/^\//, ""));
    
    // Security check: don't allow path traversal
    if (
      existsSync(staticPath) &&
      !staticPath.includes("..") &&
      staticPath.startsWith(join(process.cwd(), "dist/public"))
    ) {
      try {
        const contentType =
          (lookup(staticPath) as string | false) || "application/octet-stream";
        res.setHeader("Content-Type", contentType);
        res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
        return createReadStream(staticPath).pipe(res);
      } catch (error) {
        console.error("Error serving static file:", error);
      }
    }

    // Build full URL
    const protocol = req.headers["x-forwarded-proto"] || "https";
    const host = req.headers["x-forwarded-host"] || req.headers.host || "localhost";
    const url = new URL(req.url || "/", `${protocol}://${host}`);

    // Create Request object
    const request = new Request(url, {
      method: req.method || "GET",
      headers: new Headers(
        Object.entries(req.headers).map(([key, value]) => [
          key,
          Array.isArray(value) ? value.join(",") : value || "",
        ])
      ),
      ...(["POST", "PUT", "PATCH"].includes(req.method || "") && {
        body:
          typeof req.body === "string"
            ? req.body
            : req.body
              ? JSON.stringify(req.body)
              : undefined,
      }),
    });

    // Get and execute handler
    const fetchHandler = await getHandler();
    const response = await fetchHandler(request);

    // Copy response headers
    response.headers.forEach((value, key) => {
      res.setHeader(key, value);
    });

    // Set status
    res.status(response.status);

    // Send body based on content type
    const contentType = response.headers.get("content-type") || "";

    if (contentType.includes("application/json")) {
      try {
        const data = await response.json();
        res.json(data);
      } catch {
        res.send(await response.text());
      }
    } else if (contentType.includes("text/")) {
      res.send(await response.text());
    } else {
      const buffer = await response.arrayBuffer();
      res.send(Buffer.from(buffer));
    }
  } catch (error) {
    console.error("API handler error:", error);
    res.status(500).json({
      error: "Internal Server Error",
      message: error instanceof Error ? error.message : "Unknown error",
    });
  }
};
