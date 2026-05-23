import express from "express";
import compression from "compression";
import { createServer } from "http";
import { buildSessionMiddleware } from "./auth";
import { buildRoutes } from "./routes";
import { setupVite, serveStatic } from "./vite";
import { seedAdminUser } from "./seed";

async function bootstrap() {
  const app = express();
  app.disable("x-powered-by");

  // gzip/brotli-aware compression for HTML, JS, CSS, JSON, SVG, manifest, etc.
  app.use(compression({
    threshold: 1024,
    filter: (req, res) => {
      if (req.headers["x-no-compression"]) return false;
      return compression.filter(req, res);
    },
  }));

  app.use(express.json({ limit: "1mb" }));
  app.use(express.urlencoded({ extended: true }));
  app.set("trust proxy", 1);

  app.use(buildSessionMiddleware());

  app.use("/api", buildRoutes());

  // SEO Routes
  app.get("/sitemap.xml", async (req, res) => {
    const { generateSitemap } = await import("./seo");
    const baseUrl = `${req.protocol}://${req.get("host")}`;
    const xml = await generateSitemap(baseUrl);
    res.header("Content-Type", "application/xml");
    res.send(xml);
  });

  app.get("/robots.txt", async (req, res) => {
    const { generateRobots } = await import("./seo");
    const baseUrl = `${req.protocol}://${req.get("host")}`;
    res.header("Content-Type", "text/plain");
    res.send(generateRobots(baseUrl));
  });

  app.use((req, res, next) => {
    if (req.path.startsWith("/api/")) {
      res.status(404).json({ error: "Not found" });
      return;
    }
    next();
  });

  const server = createServer(app);

  if (process.env.NODE_ENV === "production") {
    serveStatic(app);
  } else {
    await setupVite(app, server);
  }

  const port = Number(process.env.PORT) || 5000;
  server.listen({ port, host: "0.0.0.0" }, () => {
    console.log(`[server] listening on http://0.0.0.0:${port}`);
    // Seed default admin user asynchronously after startup
    seedAdminUser().catch(console.error);
  });
}

bootstrap().catch((err) => {
  console.error("[bootstrap] fatal:", err);
  process.exit(1);
});
