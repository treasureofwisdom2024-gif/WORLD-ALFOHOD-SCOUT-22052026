import { Router } from "express";
import { storage } from "./storage";
import { requireAuth, requireAdmin } from "./auth";
import {
  insertUserSchema, loginSchema, insertOrderSchema,
  insertProgressSchema, insertLeaderboardSchema, insertContactSchema,
  userPreferencesSchema,
  insertNewsSchema, insertProductSchema, insertAcademyCourseSchema,
  insertYoutubeChannelSchema, insertYoutubeVideoSchema,
  insertSupportRequestSchema
} from "../shared/schema";
import { ZodError } from "zod";
import { getLocalResources, getInfographicFolders } from "./resources";
import { execSync } from "child_process";

const weatherCache = new Map<string, { data: unknown; ts: number }>();
const WEATHER_TTL_MS = 10 * 60 * 1000;

export function buildRoutes() {
  const r = Router();

  r.get("/health", (_req, res) => res.json({ status: "ok" }));

  // Weather proxy — avoids browser CORS issues with open-meteo (10-min cache)
  r.get("/weather", async (req, res) => {
    try {
      const { lat, lon } = req.query;
      if (!lat || !lon) return res.status(400).json({ error: "lat and lon required" });
      const cacheKey = `${lat},${lon}`;
      const cached = weatherCache.get(cacheKey);
      if (cached && Date.now() - cached.ts < WEATHER_TTL_MS) {
        return res.json(cached.data);
      }
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`;
      const response = await fetch(url);
      if (!response.ok) return res.status(response.status).json({ error: "upstream error" });
      const data = await response.json();
      weatherCache.set(cacheKey, { data, ts: Date.now() });
      res.json(data);
    } catch (e) { handleError(res, e); }
  });

  // RSS News proxy — avoids browser CORS issues with external RSS feeds
  r.get("/rss-proxy", async (req, res) => {
    try {
      const { url } = req.query;
      if (!url || typeof url !== "string") return res.status(400).json({ error: "url required" });
      const response = await fetch(url, {
        headers: { "User-Agent": "WorldAlFohodScout/1.0 (RSS Reader)" }
      });
      if (!response.ok) return res.status(response.status).send("");
      const xml = await response.text();
      res.setHeader("Content-Type", "application/xml; charset=utf-8");
      res.send(xml);
    } catch (e) { res.status(500).send(""); }
  });
  
  r.get("/local-resources", async (req, res) => {
    try {
      console.log("[API] Hit /api/local-resources");
      const list = await getLocalResources();
      res.json({ resources: list });
    } catch (e) { handleError(res, e); }
  });

  r.get("/infographics/folders", async (req, res) => {
    try {
      console.log("[API] Hit /api/infographics/folders");
      const folders = await getInfographicFolders();
      res.json({ folders });
    } catch (e) { handleError(res, e); }
  });

  function handleError(res: any, err: unknown) {
    if (err instanceof ZodError) {
      return res.status(400).json({ error: "بيانات غير صالحة", details: err.flatten() });
    }
    const msg = err instanceof Error ? err.message : "خطأ غير معروف";
    console.error("[routes] error:", msg);
    return res.status(500).json({ error: msg });
  }

  // ===== Auth =====
  r.post("/auth/register", async (req, res) => {
    try {
      const data = insertUserSchema.parse(req.body);
      const existing = await storage.getUserByEmail(data.email);
      if (existing) return res.status(409).json({ error: "البريد الإلكتروني مسجل مسبقاً" });
      const user = await storage.createUser(data);
      req.session.userId = user.id;
      res.status(201).json({ user });
    } catch (e) { handleError(res, e); }
  });

  r.post("/auth/login", async (req, res) => {
    try {
      const data = loginSchema.parse(req.body);
      const user = await storage.getUserByEmail(data.email);
      if (!user) return res.status(401).json({ error: "بيانات الدخول غير صحيحة" });
      const ok = await storage.verifyPassword(data.password, user.passwordHash);
      if (!ok) return res.status(401).json({ error: "بيانات الدخول غير صحيحة" });
      req.session.userId = user.id;
      const { passwordHash, ...pub } = user;
      res.json({ user: pub });
    } catch (e) { handleError(res, e); }
  });

  r.post("/auth/logout", (req, res) => {
    req.session.destroy(() => {
      res.clearCookie("connect.sid");
      res.json({ ok: true });
    });
  });

  r.get("/auth/me", async (req, res) => {
    if (!req.session.userId) return res.json({ user: null });
    const user = await storage.getUserById(req.session.userId);
    res.json({ user: user ?? null });
  });

  // ===== Orders =====
  r.post("/orders", async (req, res) => {
    try {
      const data = insertOrderSchema.parse(req.body);
      const order = await storage.createOrder(data, req.session.userId ?? null);
      res.status(201).json({ order });
    } catch (e) { handleError(res, e); }
  });

  r.get("/orders/mine", requireAuth, async (req, res) => {
    try {
      const list = await storage.getOrdersByUser(req.session.userId!);
      res.json({ orders: list });
    } catch (e) { handleError(res, e); }
  });

  // ===== Academy progress =====
  r.post("/academy/progress", requireAuth, async (req, res) => {
    try {
      const data = insertProgressSchema.parse(req.body);
      const row = await storage.markLessonComplete(req.session.userId!, data.courseSlug, data.lessonSlug);
      res.status(201).json({ progress: row });
    } catch (e) { handleError(res, e); }
  });

  r.get("/academy/progress", requireAuth, async (req, res) => {
    try {
      const list = await storage.getProgressByUser(req.session.userId!);
      res.json({ progress: list });
    } catch (e) { handleError(res, e); }
  });

  // ===== Leaderboard =====
  r.get("/leaderboard/:gameKey", async (req, res) => {
    try {
      const list = await storage.getLeaderboardByGame(req.params.gameKey, 10);
      res.json({ entries: list });
    } catch (e) { handleError(res, e); }
  });

  r.post("/leaderboard", async (req, res) => {
    try {
      const data = insertLeaderboardSchema.parse(req.body);
      const row = await storage.saveLeaderboard(data);
      res.status(201).json({ entry: row });
    } catch (e) { handleError(res, e); }
  });

  // ===== Contact =====
  r.post("/contact", async (req, res) => {
    try {
      const data = insertContactSchema.parse(req.body);
      const msg = await storage.createContact(data);
      res.status(201).json({ message: msg });
    } catch (e) { handleError(res, e); }
  });

  // ===== User Preferences =====
  r.get("/user/preferences", requireAuth, async (req, res) => {
    try {
      const prefs = await storage.getUserPreferences(req.session.userId!);
      res.json({ preferences: prefs });
    } catch (e) { handleError(res, e); }
  });

  r.patch("/user/preferences", requireAuth, async (req, res) => {
    try {
      const data = userPreferencesSchema.parse(req.body);
      const prefs = await storage.upsertUserPreferences(req.session.userId!, data);
      res.json({ preferences: prefs });
    } catch (e) { handleError(res, e); }
  });

  // ===== Admin: Users =====
  r.get("/admin/users", requireAdmin, async (req, res) => {
    try {
      const users = await storage.listUsers();
      res.json({ users });
    } catch (e) { handleError(res, e); }
  });

  r.patch("/admin/users/:id/role", requireAdmin, async (req, res) => {
    try {
      const userId = parseInt(String(req.params.id));
      const { role } = req.body;
      const user = await storage.updateUserRole(userId, role);
      res.json({ user });
    } catch (e) { handleError(res, e); }
  });

  // ===== Admin: Stats (New) =====
  r.get("/admin/stats", requireAdmin, async (req, res) => {
    try {
      const [users, newsList, productsList, coursesList] = await Promise.all([
        storage.listUsers(),
        storage.listNews(),
        storage.listProducts(),
        storage.listCourses(),
      ]);
      res.json({
        totalUsers: users.length,
        totalNews: newsList.length,
        totalProducts: productsList.length,
        totalCourses: coursesList.length,
      });
    } catch (e) { handleError(res, e); }
  });

  // ===== Admin: News =====
  r.get("/admin/news", requireAdmin, async (req, res) => {
    try { res.json({ news: await storage.listNews() }); } catch (e) { handleError(res, e); }
  });
  r.post("/admin/news", requireAdmin, async (req, res) => {
    try { res.status(201).json({ article: await storage.createNews(insertNewsSchema.parse(req.body)) }); } catch (e) { handleError(res, e); }
  });
  r.patch("/admin/news/:id", requireAdmin, async (req, res) => {
    try { res.json({ article: await storage.updateNews(parseInt(String(req.params.id)), req.body) }); } catch (e) { handleError(res, e); }
  });
  r.delete("/admin/news/:id", requireAdmin, async (req, res) => {
    try { await storage.deleteNews(parseInt(String(req.params.id))); res.status(204).end(); } catch (e) { handleError(res, e); }
  });

  // ===== Admin: Products =====
  r.get("/admin/products", requireAdmin, async (req, res) => {
    try { res.json({ products: await storage.listProducts() }); } catch (e) { handleError(res, e); }
  });
  r.post("/admin/products", requireAdmin, async (req, res) => {
    try { res.status(201).json({ product: await storage.createProduct(insertProductSchema.parse(req.body)) }); } catch (e) { handleError(res, e); }
  });
  r.patch("/admin/products/:id", requireAdmin, async (req, res) => {
    try { res.json({ product: await storage.updateProduct(parseInt(String(req.params.id)), req.body) }); } catch (e) { handleError(res, e); }
  });
  r.delete("/admin/products/:id", requireAdmin, async (req, res) => {
    try { await storage.deleteProduct(parseInt(String(req.params.id))); res.status(204).end(); } catch (e) { handleError(res, e); }
  });

  // ===== Admin: Academy =====
  r.get("/admin/courses", requireAdmin, async (req, res) => {
    try { res.json({ courses: await storage.listCourses() }); } catch (e) { handleError(res, e); }
  });
  r.post("/admin/courses", requireAdmin, async (req, res) => {
    try { res.status(201).json({ course: await storage.createCourse(insertAcademyCourseSchema.parse(req.body)) }); } catch (e) { handleError(res, e); }
  });
  r.patch("/admin/courses/:id", requireAdmin, async (req, res) => {
    try { res.json({ course: await storage.updateCourse(parseInt(String(req.params.id)), req.body) }); } catch (e) { handleError(res, e); }
  });
  r.delete("/admin/courses/:id", requireAdmin, async (req, res) => {
    try { await storage.deleteCourse(parseInt(String(req.params.id))); res.status(204).end(); } catch (e) { handleError(res, e); }
  });

  // ===== YouTube API =====
  r.get("/youtube/channels", async (req, res) => {
    try { res.json({ channels: await storage.listYoutubeChannels() }); } catch (e) { handleError(res, e); }
  });

  r.get("/youtube/videos", async (req, res) => {
    try { res.json({ videos: await storage.listYoutubeVideos(req.query.channelId as string) }); } catch (e) { handleError(res, e); }
  });

  r.post("/admin/youtube/channels", requireAdmin, async (req, res) => {
    try {
      const channel = await storage.createYoutubeChannel(insertYoutubeChannelSchema.parse(req.body));
      res.status(201).json({ channel });
    } catch (e) { handleError(res, e); }
  });

  r.delete("/admin/youtube/channels/:id", requireAdmin, async (req, res) => {
    try {
      await storage.deleteYoutubeChannel(parseInt(String(req.params.id)));
      res.status(204).end();
    } catch (e) { handleError(res, e); }
  });

  r.post("/admin/youtube/sync/:channelId", requireAdmin, async (req, res) => {
    try {
      const { channelId } = req.params;
      const { videos } = req.body;
      if (!Array.isArray(videos)) throw new Error("قائمة الفيديوهات غير صالحة");
      
      const parsedVideos = videos.map((v: any) => insertYoutubeVideoSchema.parse({
        ...v,
        channelId
      }));
      
      await storage.syncYoutubeVideos(String(channelId), parsedVideos);
      res.json({ ok: true, count: parsedVideos.length });
    } catch (e) { handleError(res, e); }
  });

  // ===== Sanity CMS Proxy (avoids browser CORS) =====
  r.get("/sanity/query", async (req, res) => {
    try {
      const query = req.query.query as string;
      if (!query) return res.status(400).json({ error: "Missing query parameter" });

      const projectId = process.env.VITE_SANITY_PROJECT_ID;
      const dataset = process.env.VITE_SANITY_DATASET || "production";
      const apiVersion = process.env.VITE_SANITY_API_VERSION || "2024-05-03";
      const token = process.env.VITE_SANITY_READ_TOKEN;

      if (!projectId) return res.json({ result: [] });

      // Use apicdn for public datasets (same as @sanity/client with useCdn:true)
      // Falls back to api.sanity.io if CDN returns non-200
      const url = new URL(`https://${projectId}.apicdn.sanity.io/v${apiVersion}/data/query/${dataset}`);
      url.searchParams.set("query", query);
      url.searchParams.set("returnQuery", "false");

      // Forward any GROQ parameters ($slug, $id, etc.)
      Object.entries(req.query).forEach(([k, v]) => {
        if (k.startsWith("$")) url.searchParams.set(k, v as string);
      });

      // The Sanity CDN endpoint (apicdn) is for public datasets and rejects auth headers.
      // Only include the token for private/authenticated queries (non-CDN endpoint).
      const headers: Record<string, string> = {};
      if (token && !url.hostname.includes("apicdn")) {
        headers["Authorization"] = `Bearer ${token}`;
      }

      const upstream = await fetch(url.toString(), { headers });
      const data = await upstream.json() as any;

      res.status(upstream.status).json(data.result !== undefined ? data.result : data);
    } catch (e) { handleError(res, e); }
  });

  // ===== Support Requests (Solidarity Store) =====
  r.post("/support-requests", async (req, res) => {
    try {
      const data = insertSupportRequestSchema.parse(req.body);
      const row = await storage.createSupportRequest(data, req.session.userId ?? null);
      res.status(201).json({ request: row });
    } catch (e) { handleError(res, e); }
  });

  // ===== Settings =====
  r.get("/settings/social", async (req, res) => {
    try {
      const telegramUrl = await storage.getSetting("telegram_url");
      const instagramUrl = await storage.getSetting("instagram_url");
      const youtubeUrl = await storage.getSetting("youtube_url");
      res.json({ telegram: telegramUrl, instagram: instagramUrl, youtube: youtubeUrl });
    } catch (e) { handleError(res, e); }
  });

  r.get("/admin/settings", requireAdmin, async (req, res) => {
    try {
      const githubToken = await storage.getSetting("github_token");
      const telegramUrl = await storage.getSetting("telegram_url");
      const instagramUrl = await storage.getSetting("instagram_url");
      const youtubeUrl = await storage.getSetting("youtube_url");
      const facebookUrl = await storage.getSetting("facebook_url");
      res.json({ 
        github_token: githubToken ? "********" : null,
        telegram: telegramUrl,
        instagram: instagramUrl,
        youtube: youtubeUrl,
        facebook: facebookUrl
      });
    } catch (e) { handleError(res, e); }
  });

  r.post("/admin/settings", requireAdmin, async (req, res) => {
    try {
      const { github_token, telegram_url, instagram_url, youtube_url, facebook_url } = req.body;
      if (github_token) await storage.setSetting("github_token", github_token);
      if (telegram_url !== undefined) await storage.setSetting("telegram_url", telegram_url);
      if (instagram_url !== undefined) await storage.setSetting("instagram_url", instagram_url);
      if (youtube_url !== undefined) await storage.setSetting("youtube_url", youtube_url);
      if (facebook_url !== undefined) await storage.setSetting("facebook_url", facebook_url);
      res.json({ ok: true });
    } catch (e) { handleError(res, e); }
  });

  // ===== Hall of Fame =====
  r.get("/hall-of-fame/nominees", async (req, res) => {
    try {
      const { status, relationship } = req.query as { status?: string; relationship?: string };
      const nominees = await storage.listNominees({ status, relationship });
      res.json({ nominees });
    } catch (e) { handleError(res, e); }
  });

  r.post("/hall-of-fame/nominees", requireAuth, async (req, res) => {
    try {
      const { nomineeName, relationship, description, image } = req.body;
      if (!nomineeName || !relationship || !description) {
        return res.status(400).json({ error: "بيانات ناقصة" });
      }
      const nominee = await storage.createNominee({ nomineeName, relationship, description, image }, req.session.userId!);
      res.status(201).json({ nominee });
    } catch (e) { handleError(res, e); }
  });

  r.post("/hall-of-fame/nominees/:id/vote", requireAuth, async (req, res) => {
    try {
      const nomineeId = parseInt(String(req.params.id));
      const result = await storage.voteForNominee(nomineeId, req.session.userId!);
      res.json(result);
    } catch (e) { handleError(res, e); }
  });

  r.post("/hall-of-fame/nominees/:id/view", async (req, res) => {
    try {
      await storage.incrementNomineeView(parseInt(String(req.params.id)));
      res.json({ ok: true });
    } catch (e) { handleError(res, e); }
  });

  r.get("/hall-of-fame/winners", async (req, res) => {
    try {
      const winners = await storage.listWinners();
      res.json({ winners });
    } catch (e) { handleError(res, e); }
  });

  r.post("/admin/hall-of-fame/winners", requireAdmin, async (req, res) => {
    try {
      const { nomineeId, rank, year, month, prizeTitle } = req.body;
      const winner = await storage.setWinner(parseInt(nomineeId), rank, year || new Date().getFullYear(), month || (new Date().getMonth() + 1), prizeTitle);
      res.status(201).json({ winner });
    } catch (e) { handleError(res, e); }
  });

  r.patch("/admin/hall-of-fame/nominees/:id/status", requireAdmin, async (req, res) => {
    try {
      const { status } = req.body;
      const nominee = await storage.updateNomineeStatus(parseInt(String(req.params.id)), status);
      res.json({ nominee });
    } catch (e) { handleError(res, e); }
  });

  // ===== GitHub Sync =====
  r.post("/admin/github/push", requireAdmin, async (req, res) => {
    try {
      const token = await storage.getSetting("github_token");
      if (!token) throw new Error("GitHub PAT token not configured");
      
      try {
        // Try to get remote URL
        const remote = execSync("git remote get-url origin", { encoding: "utf8" }).trim();
        const pushUrl = remote.replace("https://", `https://${token}@`);
        
        execSync("git add .", { encoding: "utf8" });
        try {
          execSync(`git commit -m "Auto-sync from Al-Fahoud Admin Dashboard"`, { encoding: "utf8" });
        } catch (commitErr) {
          // If no changes, commit will fail but that's okay
          console.log("No changes to commit");
        }
        execSync(`git push ${pushUrl} main`, { encoding: "utf8" });
        
        res.json({ ok: true, message: "تمت المزامنة مع GitHub بنجاح" });
      } catch (gitErr: any) {
        throw new Error(`Git error: ${gitErr.message}`);
      }
    } catch (e) { handleError(res, e); }
  });

  return r;
}
