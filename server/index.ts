// server/index.ts
import express, { type Request, type Response, type NextFunction } from "express";
import { registerRoutes } from "./routes";
import { setupVite, serveStatic, log } from "./vite";

const app = express();

// Body parsers
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: false }));

/**
 * API request logger (only logs /api/*)
 * - captures JSON response bodies safely
 * - avoids throwing or leaking errors
 */
app.use((req, res, next) => {
  const start = Date.now();
  const path = req.originalUrl || req.path || "";

  // Monkey-patch res.json safely
  const originalJson = res.json.bind(res);
  let capturedJson: unknown;

  (res as Response).json = function jsonPatched(body: unknown): Response {
    capturedJson = body;
    return originalJson(body);
  } as Response["json"];

  res.once("finish", () => {
    try {
      if (!path.startsWith("/api")) return;

      const duration = Date.now() - start;
      let line = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;

      if (capturedJson !== undefined) {
        // keep the log compact
        const fragment = JSON.stringify(capturedJson);
        const snippet = fragment.length > 300 ? fragment.slice(0, 297) + "…" : fragment;
        line += ` :: ${snippet}`;
      }

      if (line.length > 800) line = line.slice(0, 797) + "…";
      log(line);
    } catch (e) {
      // never throw from 'finish' handler
      console.error("log error:", (e as Error).message);
    }
  });

  next();
});

(async () => {
  // Your routes should return a Node http.Server (or something with .listen)
  const server = await registerRoutes(app);

  /**
   * Centralized error handler
   * - never throws after sending a response (prevents process crash)
   * - respects err.status / err.statusCode if provided
   */
  app.use((err: any, req: Request, res: Response, _next: NextFunction) => {
    try {
      const status = Number(err?.status || err?.statusCode || 500);
      const message = String(err?.message || "Internal Server Error");

      // If headers were already sent, delegate to the default Express handler
      if (res.headersSent) {
        console.error("Post-send error:", err);
        return;
      }

      res.status(status).json({ message });
      // DO NOT re-throw here — that would crash the process on every handled error.
      if (status >= 500) console.error("Server error:", err);
    } catch (e) {
      // last resort
      try { res.status(500).json({ message: "Internal Server Error" }); } catch {}
      console.error("Fatal error handler failure:", e);
    }
  });

  // Only attach Vite dev middleware in development and *after* routes
  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  // Replit requires using PORT; default to 5000
  const port = parseInt(process.env.PORT || "5000", 10);

  // Use classic listen signature; avoid non-standard options like reusePort
  server.listen(port, "0.0.0.0", () => {
    log(`serving on port ${port}`);
  });
})().catch((e) => {
  console.error("Boot error:", e);
  process.exitCode = 1;
});
