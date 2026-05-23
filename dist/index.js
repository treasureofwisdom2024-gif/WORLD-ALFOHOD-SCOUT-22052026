var __defProp = Object.defineProperty;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __esm = (fn, res) => function __init() {
  return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// shared/schema.ts
var schema_exports = {};
__export(schema_exports, {
  academyCourses: () => academyCourses,
  academyProgress: () => academyProgress,
  contactMessages: () => contactMessages,
  hallOfFameNominees: () => hallOfFameNominees,
  hallOfFameVotes: () => hallOfFameVotes,
  hallOfFameWinners: () => hallOfFameWinners,
  insertAcademyCourseSchema: () => insertAcademyCourseSchema,
  insertContactSchema: () => insertContactSchema,
  insertLeaderboardSchema: () => insertLeaderboardSchema,
  insertNewsSchema: () => insertNewsSchema,
  insertNomineeSchema: () => insertNomineeSchema,
  insertOrderSchema: () => insertOrderSchema,
  insertProductSchema: () => insertProductSchema,
  insertProgressSchema: () => insertProgressSchema,
  insertSupportRequestSchema: () => insertSupportRequestSchema,
  insertUserSchema: () => insertUserSchema,
  insertWinnerSchema: () => insertWinnerSchema,
  insertYoutubeChannelSchema: () => insertYoutubeChannelSchema,
  insertYoutubeVideoSchema: () => insertYoutubeVideoSchema,
  leaderboardEntries: () => leaderboardEntries,
  loginSchema: () => loginSchema,
  news: () => news,
  orderItems: () => orderItems,
  orders: () => orders,
  products: () => products,
  sessions: () => sessions,
  settings: () => settings,
  supportRequests: () => supportRequests,
  userPreferences: () => userPreferences,
  userPreferencesSchema: () => userPreferencesSchema,
  users: () => users,
  youtubeChannels: () => youtubeChannels,
  youtubeVideos: () => youtubeVideos
});
import { pgTable, serial, text, varchar, integer, timestamp, jsonb, uniqueIndex, index } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
var users, sessions, orders, orderItems, academyProgress, leaderboardEntries, userPreferences, contactMessages, news, supportRequests, products, academyCourses, settings, insertUserSchema, loginSchema, insertOrderSchema, insertProgressSchema, insertLeaderboardSchema, userPreferencesSchema, insertContactSchema, youtubeChannels, youtubeVideos, hallOfFameNominees, hallOfFameVotes, hallOfFameWinners, insertNewsSchema, insertProductSchema, insertAcademyCourseSchema, insertYoutubeChannelSchema, insertYoutubeVideoSchema, insertSupportRequestSchema, insertNomineeSchema, insertWinnerSchema;
var init_schema = __esm({
  "shared/schema.ts"() {
    users = pgTable("users", {
      id: serial("id").primaryKey(),
      email: varchar("email", { length: 255 }).notNull().unique(),
      passwordHash: text("password_hash").notNull(),
      fullName: varchar("full_name", { length: 255 }).notNull(),
      role: varchar("role", { length: 50 }).notNull().default("student"),
      age: integer("age"),
      city: varchar("city", { length: 120 }),
      emailVerified: integer("email_verified").notNull().default(0),
      createdAt: timestamp("created_at").notNull().defaultNow()
    });
    sessions = pgTable("sessions", {
      sid: varchar("sid").primaryKey(),
      sess: jsonb("sess").notNull(),
      expire: timestamp("expire", { precision: 6 }).notNull()
    }, (table) => ({
      expireIdx: index("IDX_session_expire").on(table.expire)
    }));
    orders = pgTable("orders", {
      id: serial("id").primaryKey(),
      userId: integer("user_id").references(() => users.id, { onDelete: "set null" }),
      customerName: varchar("customer_name", { length: 255 }).notNull(),
      email: varchar("email", { length: 255 }).notNull(),
      phone: varchar("phone", { length: 50 }),
      address: text("address").notNull(),
      city: varchar("city", { length: 120 }).notNull(),
      country: varchar("country", { length: 120 }).notNull(),
      total: integer("total").notNull(),
      status: varchar("status", { length: 50 }).notNull().default("pending"),
      createdAt: timestamp("created_at").notNull().defaultNow()
    });
    orderItems = pgTable("order_items", {
      id: serial("id").primaryKey(),
      orderId: integer("order_id").notNull().references(() => orders.id, { onDelete: "cascade" }),
      productSlug: varchar("product_slug", { length: 200 }).notNull(),
      productName: varchar("product_name", { length: 255 }).notNull(),
      image: text("image"),
      price: integer("price").notNull(),
      quantity: integer("quantity").notNull().default(1),
      size: varchar("size", { length: 50 }),
      color: varchar("color", { length: 50 })
    });
    academyProgress = pgTable("academy_progress", {
      id: serial("id").primaryKey(),
      userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
      courseSlug: varchar("course_slug", { length: 200 }).notNull(),
      lessonSlug: varchar("lesson_slug", { length: 200 }).notNull(),
      completedAt: timestamp("completed_at").notNull().defaultNow()
    }, (table) => ({
      uniq: uniqueIndex("academy_progress_user_lesson_uniq").on(table.userId, table.courseSlug, table.lessonSlug)
    }));
    leaderboardEntries = pgTable("leaderboard_entries", {
      id: serial("id").primaryKey(),
      gameKey: varchar("game_key", { length: 50 }).notNull(),
      playerName: varchar("player_name", { length: 80 }).notNull(),
      score: integer("score").notNull(),
      createdAt: timestamp("created_at").notNull().defaultNow()
    }, (table) => ({
      gameIdx: index("leaderboard_game_idx").on(table.gameKey, table.score)
    }));
    userPreferences = pgTable("user_preferences", {
      userId: integer("user_id").primaryKey().references(() => users.id, { onDelete: "cascade" }),
      language: varchar("language", { length: 10 }).notNull().default("ar"),
      signLanguageMode: integer("sign_language_mode").notNull().default(0),
      theme: varchar("theme", { length: 16 }).notNull().default("light"),
      updatedAt: timestamp("updated_at").notNull().defaultNow()
    });
    contactMessages = pgTable("contact_messages", {
      id: serial("id").primaryKey(),
      name: varchar("name", { length: 255 }).notNull(),
      email: varchar("email", { length: 255 }).notNull(),
      subject: varchar("subject", { length: 255 }).notNull(),
      message: text("message").notNull(),
      createdAt: timestamp("created_at").notNull().defaultNow()
    });
    news = pgTable("news", {
      id: serial("id").primaryKey(),
      slug: varchar("slug", { length: 255 }).notNull().unique(),
      title: varchar("title", { length: 255 }).notNull(),
      excerpt: text("excerpt").notNull(),
      content: text("content").notNull(),
      category: varchar("category", { length: 100 }).notNull(),
      image: text("image").notNull(),
      authorName: varchar("author_name", { length: 255 }).notNull(),
      authorRole: varchar("author_role", { length: 100 }).notNull(),
      authorAvatarColor: varchar("author_avatar_color", { length: 20 }).notNull(),
      featured: integer("featured").notNull().default(0),
      breaking: integer("breaking").notNull().default(0),
      views: integer("views").notNull().default(0),
      likes: integer("likes").notNull().default(0),
      createdAt: timestamp("created_at").notNull().defaultNow()
    });
    supportRequests = pgTable("support_requests", {
      id: serial("id").primaryKey(),
      userId: integer("user_id").references(() => users.id, { onDelete: "set null" }),
      fullName: varchar("full_name", { length: 255 }).notNull(),
      email: varchar("email", { length: 255 }).notNull(),
      phone: varchar("phone", { length: 50 }).notNull(),
      type: varchar("type", { length: 100 }).notNull(),
      // 'request' or 'donation'
      category: varchar("category", { length: 100 }).notNull(),
      item: varchar("item", { length: 255 }).notNull(),
      message: text("message"),
      status: varchar("status", { length: 50 }).notNull().default("pending"),
      createdAt: timestamp("created_at").notNull().defaultNow()
    });
    products = pgTable("products", {
      id: serial("id").primaryKey(),
      slug: varchar("slug", { length: 255 }).notNull().unique(),
      name: varchar("name", { length: 255 }).notNull(),
      description: text("description").notNull(),
      price: integer("price").notNull(),
      // stored as cents or whole units depending on frontend use
      currency: varchar("currency", { length: 10 }).notNull().default("USD"),
      category: varchar("category", { length: 100 }).notNull(),
      image: text("image").notNull(),
      tag: varchar("tag", { length: 50 }),
      inStock: integer("in_stock").notNull().default(1),
      rating: text("rating").default("5.0"),
      reviewCount: integer("review_count").default(0),
      createdAt: timestamp("created_at").notNull().defaultNow()
    });
    academyCourses = pgTable("academy_courses", {
      id: serial("id").primaryKey(),
      slug: varchar("slug", { length: 255 }).notNull().unique(),
      title: varchar("title", { length: 255 }).notNull(),
      subtitle: varchar("subtitle", { length: 255 }).notNull(),
      description: text("description").notNull(),
      longDescription: text("long_description").notNull(),
      category: varchar("category", { length: 100 }).notNull(),
      level: varchar("level", { length: 50 }).notNull(),
      duration: varchar("duration", { length: 50 }).notNull(),
      price: integer("price").notNull().default(0),
      isFree: integer("is_free").notNull().default(1),
      certificate: integer("certificate").notNull().default(1),
      coverColor: varchar("cover_color", { length: 20 }).notNull(),
      instructorName: varchar("instructor_name", { length: 255 }).notNull(),
      instructorTitle: varchar("instructor_title", { length: 255 }).notNull(),
      instructorBio: text("instructor_bio").notNull(),
      instructorAvatarColor: varchar("instructor_avatar_color", { length: 20 }).notNull(),
      lessonsCount: integer("lessons_count").notNull().default(0),
      enrolledCount: integer("enrolled_count").notNull().default(0),
      rating: text("rating").default("5.0"),
      isFeatured: integer("is_featured").notNull().default(0),
      isNew: integer("is_new").notNull().default(1),
      lessons: jsonb("lessons").notNull().default([]),
      // Array of lesson objects
      skills: jsonb("skills").notNull().default([]),
      // Array of strings
      requirements: jsonb("requirements").notNull().default([]),
      // Array of strings
      createdAt: timestamp("created_at").notNull().defaultNow()
    });
    settings = pgTable("settings", {
      key: varchar("key", { length: 255 }).primaryKey(),
      value: text("value").notNull(),
      updatedAt: timestamp("updated_at").notNull().defaultNow()
    });
    insertUserSchema = createInsertSchema(users).omit({
      id: true,
      createdAt: true,
      emailVerified: true,
      passwordHash: true
    }).extend({
      password: z.string().min(6, "\u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631 \u064A\u062C\u0628 \u0623\u0646 \u062A\u0643\u0648\u0646 6 \u0623\u062D\u0631\u0641 \u0639\u0644\u0649 \u0627\u0644\u0623\u0642\u0644")
    });
    loginSchema = z.object({
      email: z.string().email("\u0628\u0631\u064A\u062F \u0625\u0644\u0643\u062A\u0631\u0648\u0646\u064A \u063A\u064A\u0631 \u0635\u0627\u0644\u062D"),
      password: z.string().min(1, "\u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631 \u0645\u0637\u0644\u0648\u0628\u0629")
    });
    insertOrderSchema = z.object({
      customerName: z.string().min(1),
      email: z.string().email(),
      phone: z.string().optional(),
      address: z.string().min(1),
      city: z.string().min(1),
      country: z.string().min(1),
      items: z.array(z.object({
        productSlug: z.string(),
        productName: z.string(),
        image: z.string().nullable().optional(),
        price: z.number().int().nonnegative(),
        quantity: z.number().int().positive(),
        size: z.string().optional().nullable(),
        color: z.string().optional().nullable()
      })).min(1)
    });
    insertProgressSchema = createInsertSchema(academyProgress).omit({
      id: true,
      completedAt: true,
      userId: true
    });
    insertLeaderboardSchema = createInsertSchema(leaderboardEntries).omit({
      id: true,
      createdAt: true
    }).extend({
      playerName: z.string().min(1).max(80),
      score: z.number().int()
    });
    userPreferencesSchema = z.object({
      language: z.enum([
        "ar",
        "en",
        "fr",
        "es",
        "de",
        "zh",
        "ru",
        "pt",
        "it",
        "tr",
        "ja",
        "ko",
        "hi",
        "id",
        "ms",
        "nl",
        "fa",
        "he",
        "ur",
        "sw"
      ]).optional(),
      signLanguageMode: z.union([z.literal(0), z.literal(1), z.boolean()]).optional(),
      theme: z.enum(["light", "dark"]).optional()
    });
    insertContactSchema = createInsertSchema(contactMessages).omit({
      id: true,
      createdAt: true
    }).extend({
      name: z.string().min(2),
      email: z.string().email(),
      subject: z.string().min(2),
      message: z.string().min(5)
    });
    youtubeChannels = pgTable("youtube_channels", {
      id: serial("id").primaryKey(),
      channelId: varchar("channel_id", { length: 255 }).notNull().unique(),
      title: varchar("title", { length: 255 }).notNull(),
      thumbnail: text("thumbnail"),
      isActive: integer("is_active").notNull().default(1),
      createdAt: timestamp("created_at").notNull().defaultNow()
    });
    youtubeVideos = pgTable("youtube_videos", {
      id: serial("id").primaryKey(),
      channelId: varchar("channel_id", { length: 255 }).notNull(),
      videoId: varchar("video_id", { length: 255 }).notNull().unique(),
      title: varchar("title", { length: 255 }).notNull(),
      description: text("description"),
      thumbnail: text("thumbnail").notNull(),
      publishedAt: timestamp("published_at"),
      sortOrder: integer("sort_order").default(0)
    });
    hallOfFameNominees = pgTable("hall_of_fame_nominees", {
      id: serial("id").primaryKey(),
      userId: integer("user_id").references(() => users.id, { onDelete: "cascade" }),
      // nominator
      nomineeName: varchar("nominee_name", { length: 255 }).notNull(),
      relationship: varchar("relationship", { length: 100 }).notNull(),
      // 'mother' or 'father'
      description: text("description").notNull(),
      image: text("image"),
      votes: integer("votes").notNull().default(0),
      views: integer("views").notNull().default(0),
      status: varchar("status", { length: 50 }).notNull().default("active"),
      // 'active', 'won', 'archived'
      createdAt: timestamp("created_at").notNull().defaultNow()
    });
    hallOfFameVotes = pgTable("hall_of_fame_votes", {
      id: serial("id").primaryKey(),
      userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
      nomineeId: integer("nominee_id").notNull().references(() => hallOfFameNominees.id, { onDelete: "cascade" }),
      createdAt: timestamp("created_at").notNull().defaultNow()
    }, (table) => ({
      uniq: uniqueIndex("hof_vote_user_nominee_uniq").on(table.userId, table.nomineeId)
    }));
    hallOfFameWinners = pgTable("hall_of_fame_winners", {
      id: serial("id").primaryKey(),
      nomineeId: integer("nominee_id").notNull().references(() => hallOfFameNominees.id, { onDelete: "cascade" }),
      rank: integer("rank").notNull(),
      // 1, 2, 3, 4 for pyramid
      year: integer("year").notNull(),
      month: integer("month").notNull(),
      prizeTitle: varchar("prize_title", { length: 255 }),
      familyPhoto: text("family_photo"),
      createdAt: timestamp("created_at").notNull().defaultNow()
    });
    insertNewsSchema = createInsertSchema(news).omit({ id: true, createdAt: true, views: true, likes: true });
    insertProductSchema = createInsertSchema(products).omit({ id: true, createdAt: true });
    insertAcademyCourseSchema = createInsertSchema(academyCourses).omit({ id: true, createdAt: true, enrolledCount: true });
    insertYoutubeChannelSchema = createInsertSchema(youtubeChannels).omit({ id: true, createdAt: true });
    insertYoutubeVideoSchema = createInsertSchema(youtubeVideos).omit({ id: true });
    insertSupportRequestSchema = createInsertSchema(supportRequests).omit({
      id: true,
      createdAt: true,
      status: true,
      userId: true
    }).extend({
      email: z.string().email("\u0628\u0631\u064A\u062F \u0625\u0644\u0643\u062A\u0631\u0648\u0646\u064A \u063A\u064A\u0631 \u0635\u0627\u0644\u062D"),
      phone: z.string().min(8, "\u0631\u0642\u0645 \u0627\u0644\u0647\u0627\u062A\u0641 \u064A\u062C\u0628 \u0623\u0646 \u064A\u0643\u0648\u0646 8 \u0623\u0631\u0642\u0627\u0645 \u0639\u0644\u0649 \u0627\u0644\u0623\u0642\u0644")
    });
    insertNomineeSchema = createInsertSchema(hallOfFameNominees).omit({
      id: true,
      createdAt: true,
      votes: true,
      views: true,
      status: true,
      userId: true
    });
    insertWinnerSchema = createInsertSchema(hallOfFameWinners).omit({
      id: true,
      createdAt: true
    });
  }
});

// server/db.ts
import pg from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
var Pool, isDbConnected, pool, db;
var init_db = __esm({
  "server/db.ts"() {
    init_schema();
    ({ Pool } = pg);
    isDbConnected = !!process.env.DATABASE_URL;
    if (!isDbConnected) {
      console.warn("[db] DATABASE_URL is not set. Falling back to in-memory storage.");
    }
    pool = isDbConnected ? new Pool({ connectionString: process.env.DATABASE_URL }) : null;
    db = isDbConnected ? drizzle({ client: pool, schema: schema_exports }) : null;
  }
});

// server/storage.ts
import { and, desc, eq, sql } from "drizzle-orm";
import bcrypt from "bcryptjs";
function toPublic(u) {
  const { passwordHash, ...rest } = u;
  return rest;
}
var DbStorage, MemStorage, storage;
var init_storage = __esm({
  "server/storage.ts"() {
    init_db();
    init_schema();
    DbStorage = class {
      async createUser(input) {
        const passwordHash = await bcrypt.hash(input.password, 10);
        const [row] = await db.insert(users).values({
          email: input.email.toLowerCase().trim(),
          fullName: input.fullName,
          passwordHash,
          role: input.role ?? "student",
          age: input.age ?? null,
          city: input.city ?? null
        }).returning();
        return toPublic(row);
      }
      async getUserById(id) {
        const [row] = await db.select().from(users).where(eq(users.id, id));
        return row ? toPublic(row) : void 0;
      }
      async getUserByEmail(email) {
        const [row] = await db.select().from(users).where(eq(users.email, email.toLowerCase().trim()));
        return row;
      }
      async verifyPassword(plain, hash) {
        return bcrypt.compare(plain, hash);
      }
      async listUsers() {
        const rows = await db.select().from(users).orderBy(desc(users.createdAt));
        return rows.map(toPublic);
      }
      async updateUserRole(id, role) {
        const [row] = await db.update(users).set({ role }).where(eq(users.id, id)).returning();
        return toPublic(row);
      }
      async createOrder(input, userId) {
        const total = input.items.reduce((sum, it) => sum + it.price * it.quantity, 0);
        const [order] = await db.insert(orders).values({
          userId: userId ?? null,
          customerName: input.customerName,
          email: input.email.toLowerCase().trim(),
          phone: input.phone ?? null,
          address: input.address,
          city: input.city,
          country: input.country,
          total
        }).returning();
        const insertedItems = await db.insert(orderItems).values(
          input.items.map((it) => ({
            orderId: order.id,
            productSlug: it.productSlug,
            productName: it.productName,
            image: it.image ?? null,
            price: it.price,
            quantity: it.quantity,
            size: it.size ?? null,
            color: it.color ?? null
          }))
        ).returning();
        return { ...order, items: insertedItems };
      }
      async getOrdersByUser(userId) {
        const rows = await db.select().from(orders).where(eq(orders.userId, userId)).orderBy(desc(orders.createdAt));
        const results = [];
        for (const order of rows) {
          const items = await db.select().from(orderItems).where(eq(orderItems.orderId, order.id));
          results.push({ ...order, items });
        }
        return results;
      }
      async markLessonComplete(userId, courseSlug, lessonSlug) {
        const [row] = await db.insert(academyProgress).values({
          userId,
          courseSlug,
          lessonSlug
        }).onConflictDoUpdate({
          target: [academyProgress.userId, academyProgress.courseSlug, academyProgress.lessonSlug],
          set: { completedAt: /* @__PURE__ */ new Date() }
        }).returning();
        return row;
      }
      async getProgressByUser(userId) {
        return db.select().from(academyProgress).where(eq(academyProgress.userId, userId));
      }
      async saveLeaderboard(input) {
        const [row] = await db.insert(leaderboardEntries).values(input).returning();
        return row;
      }
      async getLeaderboardByGame(gameKey, limit = 10) {
        return db.select().from(leaderboardEntries).where(eq(leaderboardEntries.gameKey, gameKey)).orderBy(desc(leaderboardEntries.score)).limit(limit);
      }
      async clearLeaderboardByGame(gameKey) {
        await db.delete(leaderboardEntries).where(eq(leaderboardEntries.gameKey, gameKey));
      }
      async createContact(input) {
        const [row] = await db.insert(contactMessages).values(input).returning();
        return row;
      }
      async getUserPreferences(userId) {
        const [row] = await db.select().from(userPreferences).where(eq(userPreferences.userId, userId));
        if (row) return row;
        const [newRow] = await db.insert(userPreferences).values({ userId }).returning();
        return newRow;
      }
      async upsertUserPreferences(userId, patch) {
        const values = { ...patch, updatedAt: /* @__PURE__ */ new Date() };
        if (typeof patch.signLanguageMode === "boolean") {
          values.signLanguageMode = patch.signLanguageMode ? 1 : 0;
        }
        const [row] = await db.insert(userPreferences).values({ userId, ...values }).onConflictDoUpdate({ target: userPreferences.userId, set: values }).returning();
        return row;
      }
      // Admin CRUD implementations
      async listNews() {
        return db.select().from(news).orderBy(desc(news.createdAt));
      }
      async createNews(input) {
        const [row] = await db.insert(news).values(input).returning();
        return row;
      }
      async updateNews(id, patch) {
        const [row] = await db.update(news).set(patch).where(eq(news.id, id)).returning();
        return row;
      }
      async deleteNews(id) {
        await db.delete(news).where(eq(news.id, id));
      }
      async listProducts() {
        return db.select().from(products).orderBy(desc(products.createdAt));
      }
      async createProduct(input) {
        const [row] = await db.insert(products).values(input).returning();
        return row;
      }
      async updateProduct(id, patch) {
        const [row] = await db.update(products).set(patch).where(eq(products.id, id)).returning();
        return row;
      }
      async deleteProduct(id) {
        await db.delete(products).where(eq(products.id, id));
      }
      async listCourses() {
        return db.select().from(academyCourses).orderBy(desc(academyCourses.createdAt));
      }
      async createCourse(input) {
        const [row] = await db.insert(academyCourses).values(input).returning();
        return row;
      }
      async updateCourse(id, patch) {
        const [row] = await db.update(academyCourses).set(patch).where(eq(academyCourses.id, id)).returning();
        return row;
      }
      async deleteCourse(id) {
        await db.delete(academyCourses).where(eq(academyCourses.id, id));
      }
      async listYoutubeChannels() {
        return db.select().from(youtubeChannels).orderBy(desc(youtubeChannels.createdAt));
      }
      async createYoutubeChannel(input) {
        const [row] = await db.insert(youtubeChannels).values(input).returning();
        return row;
      }
      async deleteYoutubeChannel(id) {
        const [channel] = await db.select().from(youtubeChannels).where(eq(youtubeChannels.id, id));
        if (channel) {
          await db.delete(youtubeVideos).where(eq(youtubeVideos.channelId, channel.channelId));
          await db.delete(youtubeChannels).where(eq(youtubeChannels.id, id));
        }
      }
      async listYoutubeVideos(channelId) {
        if (channelId) {
          return db.select().from(youtubeVideos).where(eq(youtubeVideos.channelId, channelId)).orderBy(desc(youtubeVideos.publishedAt));
        }
        return db.select().from(youtubeVideos).orderBy(desc(youtubeVideos.publishedAt));
      }
      async syncYoutubeVideos(channelId, videosData) {
        await db.delete(youtubeVideos).where(eq(youtubeVideos.channelId, channelId));
        if (videosData.length > 0) {
          await db.insert(youtubeVideos).values(videosData);
        }
      }
      async createSupportRequest(input, userId) {
        const [row] = await db.insert(supportRequests).values({
          ...input,
          userId
        }).returning();
        return row;
      }
      async getSetting(key) {
        const [row] = await db.select().from(settings).where(eq(settings.key, key));
        return row?.value;
      }
      async setSetting(key, value) {
        await db.insert(settings).values({ key, value }).onConflictDoUpdate({ target: settings.key, set: { value, updatedAt: /* @__PURE__ */ new Date() } });
      }
      // Hall of Fame
      async listNominees(filter) {
        const { hallOfFameNominees: hallOfFameNominees2 } = await Promise.resolve().then(() => (init_schema(), schema_exports));
        let rows = await db.select().from(hallOfFameNominees2).orderBy(desc(hallOfFameNominees2.votes));
        if (filter?.status) rows = rows.filter((r) => r.status === filter.status);
        if (filter?.relationship) rows = rows.filter((r) => r.relationship === filter.relationship);
        return rows;
      }
      async createNominee(input, userId) {
        const { hallOfFameNominees: hallOfFameNominees2 } = await Promise.resolve().then(() => (init_schema(), schema_exports));
        const [row] = await db.insert(hallOfFameNominees2).values({
          userId,
          nomineeName: input.nomineeName,
          relationship: input.relationship,
          description: input.description,
          image: input.image || null,
          status: "active"
        }).returning();
        return row;
      }
      async voteForNominee(nomineeId, userId) {
        const { hallOfFameVotes: hallOfFameVotes2, hallOfFameNominees: hallOfFameNominees2 } = await Promise.resolve().then(() => (init_schema(), schema_exports));
        const existing = await db.select().from(hallOfFameVotes2).where(and(eq(hallOfFameVotes2.userId, userId), eq(hallOfFameVotes2.nomineeId, nomineeId)));
        if (existing.length > 0) return { success: false, message: "\u0644\u0642\u062F \u0635\u0648\u0651\u062A \u0644\u0647\u0630\u0627 \u0627\u0644\u0645\u0631\u0634\u062D \u0645\u0633\u0628\u0642\u0627\u064B" };
        await db.insert(hallOfFameVotes2).values({ userId, nomineeId });
        await db.update(hallOfFameNominees2).set({ votes: sql`votes + 1` }).where(eq(hallOfFameNominees2.id, nomineeId));
        return { success: true, message: "\u062A\u0645 \u062A\u0633\u062C\u064A\u0644 \u0635\u0648\u062A\u0643 \u0628\u0646\u062C\u0627\u062D" };
      }
      async listWinners() {
        const { hallOfFameWinners: hallOfFameWinners2, hallOfFameNominees: hallOfFameNominees2 } = await Promise.resolve().then(() => (init_schema(), schema_exports));
        const winners = await db.select().from(hallOfFameWinners2).orderBy(hallOfFameWinners2.rank);
        const nominees = await db.select().from(hallOfFameNominees2);
        return winners.map((w) => ({ ...w, nominee: nominees.find((n) => n.id === w.nomineeId) }));
      }
      async setWinner(nomineeId, rank, year, month, prizeTitle) {
        const { hallOfFameWinners: hallOfFameWinners2, hallOfFameNominees: hallOfFameNominees2 } = await Promise.resolve().then(() => (init_schema(), schema_exports));
        await db.delete(hallOfFameWinners2).where(and(eq(hallOfFameWinners2.rank, rank), eq(hallOfFameWinners2.year, year), eq(hallOfFameWinners2.month, month)));
        const [row] = await db.insert(hallOfFameWinners2).values({ nomineeId, rank, year, month, prizeTitle: prizeTitle || null }).returning();
        await db.update(hallOfFameNominees2).set({ status: "won" }).where(eq(hallOfFameNominees2.id, nomineeId));
        return row;
      }
      async updateNomineeStatus(id, status) {
        const { hallOfFameNominees: hallOfFameNominees2 } = await Promise.resolve().then(() => (init_schema(), schema_exports));
        const [row] = await db.update(hallOfFameNominees2).set({ status }).where(eq(hallOfFameNominees2.id, id)).returning();
        return row;
      }
      async incrementNomineeView(id) {
        const { hallOfFameNominees: hallOfFameNominees2 } = await Promise.resolve().then(() => (init_schema(), schema_exports));
        await db.update(hallOfFameNominees2).set({ views: sql`views + 1` }).where(eq(hallOfFameNominees2.id, id));
      }
    };
    MemStorage = class {
      users = /* @__PURE__ */ new Map();
      orders = /* @__PURE__ */ new Map();
      orderItems = /* @__PURE__ */ new Map();
      progress = /* @__PURE__ */ new Map();
      leaderboard = /* @__PURE__ */ new Map();
      contacts = /* @__PURE__ */ new Map();
      preferences = /* @__PURE__ */ new Map();
      // New maps for admin management
      news = /* @__PURE__ */ new Map();
      products = /* @__PURE__ */ new Map();
      academyCourses = /* @__PURE__ */ new Map();
      ytChannels = /* @__PURE__ */ new Map();
      ytVideos = /* @__PURE__ */ new Map();
      supportReqs = /* @__PURE__ */ new Map();
      settings = /* @__PURE__ */ new Map();
      uid = 1;
      oid = 1;
      oiid = 1;
      prid = 1;
      lid = 1;
      cid = 1;
      nid = 1;
      pid = 1;
      acid = 1;
      ycid = 1;
      yvid = 1;
      srid = 1;
      constructor() {
        this.seedYouTube();
      }
      seedYouTube() {
        const channelId = "therapeutic-scouting-channel";
        this.createYoutubeChannel({
          channelId,
          title: "\u0642\u0646\u0627\u0629 \u0627\u0644\u062F\u0645\u062C \u0648\u0627\u0644\u062A\u0631\u0648\u064A\u062D \u0627\u0644\u0639\u0644\u0627\u062C\u064A",
          thumbnail: "https://images.unsplash.com/photo-1573497620053-ea5310f94a17?auto=format&fit=crop&q=80&w=200",
          isActive: 1
        });
        const videos = [
          {
            videoId: "v1",
            channelId,
            title: "\u0627\u0644\u062F\u0645\u062C \u0627\u0644\u0634\u0627\u0645\u0644 \u0641\u064A \u0627\u0644\u0645\u062E\u064A\u0645\u0627\u062A \u0627\u0644\u0643\u0634\u0641\u064A\u0629: \u062F\u0644\u064A\u0644 \u0627\u0644\u0642\u0627\u062F\u0629",
            description: "\u0634\u0631\u062D \u0645\u0641\u0635\u0644 \u0644\u0643\u064A\u0641\u064A\u0629 \u062F\u0645\u062C \u0630\u0648\u064A \u0627\u0644\u0627\u062D\u062A\u064A\u0627\u062C\u0627\u062A \u0627\u0644\u062E\u0627\u0635\u0629 \u0641\u064A \u0627\u0644\u0623\u0646\u0634\u0637\u0629 \u0627\u0644\u0643\u0634\u0641\u064A\u0629.",
            thumbnail: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&q=80&w=400",
            publishedAt: /* @__PURE__ */ new Date(),
            sortOrder: 1
          },
          {
            videoId: "v2",
            channelId,
            title: "\u0645\u0647\u0627\u0631\u0627\u062A \u0627\u0644\u062A\u0639\u0627\u0645\u0644 \u0645\u0639 \u0627\u0644\u0643\u0634\u0627\u0641 \u0627\u0644\u0643\u0641\u064A\u0641",
            description: "\u062A\u0639\u0644\u0645 \u0623\u0633\u0627\u0633\u064A\u0627\u062A \u0644\u063A\u0629 \u0628\u0631\u0627\u064A\u0644 \u0648\u0627\u0644\u062A\u062D\u0631\u0643 \u0627\u0644\u0622\u0645\u0646 \u0644\u0644\u0643\u0634\u0627\u0641\u064A\u0646 \u0627\u0644\u0645\u0643\u0641\u0648\u0641\u064A\u0646.",
            thumbnail: "https://images.unsplash.com/photo-1516733725897-1aa73b87c8e8?auto=format&fit=crop&q=80&w=400",
            publishedAt: /* @__PURE__ */ new Date(),
            sortOrder: 2
          },
          {
            videoId: "v3",
            channelId,
            title: "\u0623\u0646\u0634\u0637\u0629 \u062D\u0631\u0643\u064A\u0629 \u0645\u0643\u064A\u0641\u0629 \u0644\u0645\u0633\u062A\u062E\u062F\u0645\u064A \u0627\u0644\u0643\u0631\u0627\u0633\u064A \u0627\u0644\u0645\u062A\u062D\u0631\u0643\u0629",
            description: "\u0623\u0644\u0639\u0627\u0628 \u0643\u0634\u0641\u064A\u0629 \u062A\u0641\u0627\u0639\u0644\u064A\u0629 \u0645\u0635\u0645\u0645\u0629 \u0644\u062A\u0639\u0632\u064A\u0632 \u0627\u0644\u0642\u0648\u0629 \u0627\u0644\u0628\u062F\u0646\u064A\u0629 \u0648\u0627\u0644\u0631\u0648\u062D \u0627\u0644\u0645\u0639\u0646\u0648\u064A\u0629.",
            thumbnail: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=400",
            publishedAt: /* @__PURE__ */ new Date(),
            sortOrder: 3
          },
          {
            videoId: "v4",
            channelId,
            title: "\u0627\u0644\u062A\u0631\u0648\u064A\u062D \u0627\u0644\u0639\u0644\u0627\u062C\u064A \u0639\u0628\u0631 \u0627\u0644\u0637\u0628\u064A\u0639\u0629",
            description: "\u0643\u064A\u0641 \u0646\u0633\u062A\u062E\u062F\u0645 \u0627\u0644\u0628\u064A\u0626\u0629 \u0627\u0644\u0643\u0634\u0641\u064A\u0629 \u0643\u0648\u0633\u064A\u0644\u0629 \u0644\u0644\u0639\u0644\u0627\u062C \u0648\u0627\u0644\u062A\u062D\u0633\u064A\u0646 \u0627\u0644\u0646\u0641\u0633\u064A.",
            thumbnail: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&q=80&w=400",
            publishedAt: /* @__PURE__ */ new Date(),
            sortOrder: 4
          }
        ];
        videos.forEach((v) => {
          const id = this.yvid++;
          this.ytVideos.set(id, { id, ...v });
        });
      }
      async createUser(input) {
        const id = this.uid++;
        const passwordHash = await bcrypt.hash(input.password, 10);
        const user = {
          id,
          ...input,
          passwordHash,
          role: input.role ?? "student",
          createdAt: /* @__PURE__ */ new Date(),
          age: input.age ?? null,
          city: input.city ?? null,
          emailVerified: 0,
          email: input.email.toLowerCase().trim()
        };
        this.users.set(id, user);
        return toPublic(user);
      }
      async getUserById(id) {
        const u = this.users.get(id);
        return u ? toPublic(u) : void 0;
      }
      async getUserByEmail(email) {
        return Array.from(this.users.values()).find((u) => u.email === email.toLowerCase().trim());
      }
      async verifyPassword(plain, hash) {
        return bcrypt.compare(plain, hash);
      }
      async listUsers() {
        return Array.from(this.users.values()).map(toPublic).sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
      }
      async updateUserRole(id, role) {
        const user = this.users.get(id);
        if (!user) throw new Error("User not found");
        const updated = { ...user, role };
        this.users.set(id, updated);
        return toPublic(updated);
      }
      async createOrder(input, userId) {
        const id = this.oid++;
        const total = input.items.reduce((sum, it) => sum + it.price * it.quantity, 0);
        const order = {
          id,
          userId,
          total,
          status: "pending",
          createdAt: /* @__PURE__ */ new Date(),
          customerName: input.customerName,
          email: input.email,
          phone: input.phone ?? null,
          address: input.address,
          city: input.city,
          country: input.country
        };
        this.orders.set(id, order);
        const items = [];
        for (const it of input.items) {
          const item = {
            id: this.oiid++,
            orderId: id,
            productSlug: it.productSlug,
            productName: it.productName,
            image: it.image ?? null,
            price: it.price,
            quantity: it.quantity,
            size: it.size ?? null,
            color: it.color ?? null
          };
          this.orderItems.set(item.id, item);
          items.push(item);
        }
        return { ...order, items };
      }
      async getOrdersByUser(userId) {
        const userOrders = Array.from(this.orders.values()).filter((o) => o.userId === userId);
        return userOrders.map((o) => ({
          ...o,
          items: Array.from(this.orderItems.values()).filter((oi) => oi.orderId === o.id)
        }));
      }
      async markLessonComplete(userId, courseSlug, lessonSlug) {
        const key = Array.from(this.progress.values()).findIndex((p) => p.userId === userId && p.courseSlug === courseSlug && p.lessonSlug === lessonSlug);
        if (key !== -1) return Array.from(this.progress.values())[key];
        const id = this.prid++;
        const row = { id, userId, courseSlug, lessonSlug, completedAt: /* @__PURE__ */ new Date() };
        this.progress.set(id, row);
        return row;
      }
      async getProgressByUser(userId) {
        return Array.from(this.progress.values()).filter((p) => p.userId === userId);
      }
      async saveLeaderboard(input) {
        const id = this.lid++;
        const entry = { id, ...input, createdAt: /* @__PURE__ */ new Date() };
        this.leaderboard.set(id, entry);
        return entry;
      }
      async getLeaderboardByGame(gameKey, limit = 10) {
        return Array.from(this.leaderboard.values()).filter((e) => e.gameKey === gameKey).sort((a, b) => b.score - a.score).slice(0, limit);
      }
      async clearLeaderboardByGame(gameKey) {
        Array.from(this.leaderboard.keys()).forEach((id) => {
          if (this.leaderboard.get(id)?.gameKey === gameKey) this.leaderboard.delete(id);
        });
      }
      async createContact(input) {
        const id = this.cid++;
        const msg = { id, ...input, createdAt: /* @__PURE__ */ new Date() };
        this.contacts.set(id, msg);
        return msg;
      }
      async getUserPreferences(userId) {
        let prefs = this.preferences.get(userId);
        if (!prefs) {
          prefs = { userId, language: "ar", signLanguageMode: 0, theme: "light", updatedAt: /* @__PURE__ */ new Date() };
          this.preferences.set(userId, prefs);
        }
        return prefs;
      }
      async upsertUserPreferences(userId, patch) {
        const current = await this.getUserPreferences(userId);
        const next = { ...current, ...patch, updatedAt: /* @__PURE__ */ new Date() };
        if (typeof patch.signLanguageMode === "boolean") {
          next.signLanguageMode = patch.signLanguageMode ? 1 : 0;
        }
        this.preferences.set(userId, next);
        return next;
      }
      // Admin CRUD implementations (MemStorage)
      async listNews() {
        return Array.from(this.news.values()).sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
      }
      async createNews(input) {
        const id = this.nid++;
        const article = {
          id,
          ...input,
          views: 0,
          likes: 0,
          createdAt: /* @__PURE__ */ new Date(),
          featured: input.featured ?? 0,
          breaking: input.breaking ?? 0
        };
        this.news.set(id, article);
        return article;
      }
      async updateNews(id, patch) {
        const current = this.news.get(id);
        if (!current) throw new Error("Article not found");
        const updated = { ...current, ...patch };
        this.news.set(id, updated);
        return updated;
      }
      async deleteNews(id) {
        this.news.delete(id);
      }
      async listProducts() {
        return Array.from(this.products.values()).sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
      }
      async createProduct(input) {
        const id = this.pid++;
        const product = {
          id,
          ...input,
          createdAt: /* @__PURE__ */ new Date(),
          currency: input.currency ?? "EGP",
          tag: input.tag ?? null,
          inStock: input.inStock ?? 1,
          rating: input.rating ?? "5",
          reviewCount: input.reviewCount ?? 0
        };
        this.products.set(id, product);
        return product;
      }
      async updateProduct(id, patch) {
        const current = this.products.get(id);
        if (!current) throw new Error("Product not found");
        const updated = { ...current, ...patch };
        this.products.set(id, updated);
        return updated;
      }
      async deleteProduct(id) {
        this.products.delete(id);
      }
      async listCourses() {
        return Array.from(this.academyCourses.values()).sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
      }
      async createCourse(input) {
        const id = this.acid++;
        const course = {
          id,
          ...input,
          enrolledCount: 0,
          createdAt: /* @__PURE__ */ new Date(),
          price: input.price ?? 0,
          rating: input.rating ?? "5",
          requirements: input.requirements ?? []
        };
        this.academyCourses.set(id, course);
        return course;
      }
      async updateCourse(id, patch) {
        const current = this.academyCourses.get(id);
        if (!current) throw new Error("Course not found");
        const updated = { ...current, ...patch };
        this.academyCourses.set(id, updated);
        return updated;
      }
      async deleteCourse(id) {
        this.academyCourses.delete(id);
      }
      async listYoutubeChannels() {
        return Array.from(this.ytChannels.values()).sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
      }
      async createYoutubeChannel(input) {
        const id = this.ycid++;
        const channel = {
          id,
          ...input,
          createdAt: /* @__PURE__ */ new Date(),
          thumbnail: input.thumbnail ?? null,
          isActive: input.isActive ?? 1
        };
        this.ytChannels.set(id, channel);
        return channel;
      }
      async deleteYoutubeChannel(id) {
        const channel = this.ytChannels.get(id);
        if (channel) {
          Array.from(this.ytVideos.keys()).forEach((vid) => {
            if (this.ytVideos.get(vid)?.channelId === channel.channelId) this.ytVideos.delete(vid);
          });
          this.ytChannels.delete(id);
        }
      }
      async listYoutubeVideos(channelId) {
        const all = Array.from(this.ytVideos.values());
        if (channelId) return all.filter((v) => v.channelId === channelId).sort((a, b) => (b.publishedAt?.getTime() || 0) - (a.publishedAt?.getTime() || 0));
        return all.sort((a, b) => (b.publishedAt?.getTime() || 0) - (a.publishedAt?.getTime() || 0));
      }
      async syncYoutubeVideos(channelId, videosData) {
        Array.from(this.ytVideos.keys()).forEach((id) => {
          if (this.ytVideos.get(id)?.channelId === channelId) this.ytVideos.delete(id);
        });
        videosData.forEach((v) => {
          const id = this.yvid++;
          this.ytVideos.set(id, { id, ...v });
        });
      }
      async createSupportRequest(input, userId) {
        const id = this.srid++;
        const row = {
          id,
          ...input,
          userId,
          status: "pending",
          createdAt: /* @__PURE__ */ new Date()
        };
        this.supportReqs.set(id, row);
        return row;
      }
      async getSetting(key) {
        return this.settings.get(key);
      }
      async setSetting(key, value) {
        this.settings.set(key, value);
      }
      // Hall of Fame (in-memory)
      hofNominees = /* @__PURE__ */ new Map();
      hofVotes = /* @__PURE__ */ new Map();
      hofWinners = /* @__PURE__ */ new Map();
      hofNid = 1;
      hofWid = 1;
      async listNominees(filter) {
        let rows = Array.from(this.hofNominees.values()).sort((a, b) => b.votes - a.votes);
        if (filter?.status) rows = rows.filter((r) => r.status === filter.status);
        if (filter?.relationship) rows = rows.filter((r) => r.relationship === filter.relationship);
        return rows;
      }
      async createNominee(input, userId) {
        const id = this.hofNid++;
        const row = { id, userId, nomineeName: input.nomineeName, relationship: input.relationship, description: input.description, image: input.image || null, votes: 0, views: 0, status: "active", createdAt: /* @__PURE__ */ new Date() };
        this.hofNominees.set(id, row);
        return row;
      }
      async voteForNominee(nomineeId, userId) {
        const key = `${userId}-${nomineeId}`;
        if (this.hofVotes.get(key)) return { success: false, message: "\u0644\u0642\u062F \u0635\u0648\u0651\u062A \u0644\u0647\u0630\u0627 \u0627\u0644\u0645\u0631\u0634\u062D \u0645\u0633\u0628\u0642\u0627\u064B" };
        this.hofVotes.set(key, true);
        const nominee = this.hofNominees.get(nomineeId);
        if (nominee) this.hofNominees.set(nomineeId, { ...nominee, votes: nominee.votes + 1 });
        return { success: true, message: "\u062A\u0645 \u062A\u0633\u062C\u064A\u0644 \u0635\u0648\u062A\u0643 \u0628\u0646\u062C\u0627\u062D" };
      }
      async listWinners() {
        return Array.from(this.hofWinners.values()).sort((a, b) => a.rank - b.rank).map((w) => ({
          ...w,
          nominee: this.hofNominees.get(w.nomineeId)
        }));
      }
      async setWinner(nomineeId, rank, year, month, prizeTitle) {
        const id = this.hofWid++;
        const row = { id, nomineeId, rank, year, month, prizeTitle: prizeTitle || null, createdAt: /* @__PURE__ */ new Date() };
        this.hofWinners.set(id, row);
        const nominee = this.hofNominees.get(nomineeId);
        if (nominee) this.hofNominees.set(nomineeId, { ...nominee, status: "won" });
        return row;
      }
      async updateNomineeStatus(id, status) {
        const nominee = this.hofNominees.get(id);
        if (!nominee) throw new Error("Nominee not found");
        const updated = { ...nominee, status };
        this.hofNominees.set(id, updated);
        return updated;
      }
      async incrementNomineeView(id) {
        const nominee = this.hofNominees.get(id);
        if (nominee) this.hofNominees.set(id, { ...nominee, views: nominee.views + 1 });
      }
    };
    storage = isDbConnected ? new DbStorage() : new MemStorage();
  }
});

// server/seo.ts
var seo_exports = {};
__export(seo_exports, {
  generateRobots: () => generateRobots,
  generateSitemap: () => generateSitemap
});
async function generateSitemap(baseUrl) {
  const [news2, products2, courses] = await Promise.all([
    storage.listNews(),
    storage.listProducts(),
    storage.listCourses()
  ]);
  const staticPages = [
    "",
    "/about",
    "/contact",
    "/resources",
    "/academy",
    "/store",
    "/videos",
    "/hall-of-fame",
    "/events",
    "/regions",
    "/solidarity-store",
    "/privacy",
    "/terms"
  ];
  let xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`;
  staticPages.forEach((page) => {
    xml += `
  <url>
    <loc>${baseUrl}${page}</loc>
    <changefreq>weekly</changefreq>
    <priority>${page === "" ? "1.0" : "0.8"}</priority>
  </url>`;
  });
  news2.forEach((article) => {
    xml += `
  <url>
    <loc>${baseUrl}/news/${article.id}</loc>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>`;
  });
  products2.forEach((product) => {
    xml += `
  <url>
    <loc>${baseUrl}/product/${product.id}</loc>
    <changefreq>monthly</changefreq>
    <priority>0.6</priority>
  </url>`;
  });
  courses.forEach((course) => {
    xml += `
  <url>
    <loc>${baseUrl}/academy/course/${course.id}</loc>
    <changefreq>monthly</changefreq>
    <priority>0.6</priority>
  </url>`;
  });
  xml += `
</urlset>`;
  return xml;
}
function generateRobots(baseUrl) {
  return `User-agent: *
Allow: /
Disallow: /admin/
Disallow: /account/
Disallow: /api/

Sitemap: ${baseUrl}/sitemap.xml
`;
}
var init_seo = __esm({
  "server/seo.ts"() {
    init_storage();
  }
});

// server/index.ts
import express from "express";
import compression from "compression";
import { createServer } from "http";

// server/auth.ts
init_db();
init_storage();
import session from "express-session";
import connectPg from "connect-pg-simple";
function buildSessionMiddleware() {
  if (!pool) {
    return session({
      secret: process.env.SESSION_SECRET || "cheetahs-dev-secret-change-me",
      resave: false,
      saveUninitialized: false,
      cookie: {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        maxAge: 1e3 * 60 * 60 * 24 * 30,
        // 30 days
        sameSite: "lax"
      }
    });
  }
  const PgStore = connectPg(session);
  const store = new PgStore({
    pool,
    tableName: "sessions",
    createTableIfMissing: true
  });
  return session({
    store,
    secret: process.env.SESSION_SECRET || "cheetahs-dev-secret-change-me",
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 1e3 * 60 * 60 * 24 * 30,
      // 30 days
      sameSite: "lax"
    }
  });
}
function requireAuth(req, res, next) {
  if (!req.session.userId) {
    return res.status(401).json({ error: "\u063A\u064A\u0631 \u0645\u0635\u0631\u062D \u0628\u0647" });
  }
  next();
}
async function requireAdmin(req, res, next) {
  if (!req.session.userId) {
    return res.status(401).json({ error: "\u063A\u064A\u0631 \u0645\u0635\u0631\u062D \u0628\u0647" });
  }
  const user = await storage.getUserById(req.session.userId);
  if (!user || user.role !== "admin") {
    return res.status(403).json({ error: "\u0647\u0630\u0647 \u0627\u0644\u0635\u0644\u0627\u062D\u064A\u0629 \u0644\u0644\u0645\u062F\u064A\u0631 \u0641\u0642\u0637" });
  }
  next();
}

// server/routes.ts
init_storage();
import { Router } from "express";
init_schema();
import { ZodError } from "zod";

// server/resources.ts
import fs from "fs";
import path from "path";
var RESOURCES_ROOT = path.join(process.cwd(), "public", "resources");
var INFOGRAPHICS_ROOT = path.join(RESOURCES_ROOT, "infographics");
async function getInfographicFolders() {
  if (!fs.existsSync(INFOGRAPHICS_ROOT)) return [];
  const IMAGE_RE = /\.(jpg|jpeg|png|webp|gif)$/i;
  const folders = [];
  const entries = fs.readdirSync(INFOGRAPHICS_ROOT, { withFileTypes: true });
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const folderPath = path.join(INFOGRAPHICS_ROOT, entry.name);
    const files = fs.readdirSync(folderPath).filter((f) => IMAGE_RE.test(f)).sort();
    if (files.length === 0) continue;
    const toUrl = (file) => `/resources/infographics/${entry.name}/${file}`;
    const images = files.map((file, i) => ({
      id: `img-${entry.name}-${i}`,
      title: path.parse(file).name,
      url: toUrl(file),
      filename: file
    }));
    folders.push({
      id: `folder-${entry.name}`,
      title: entry.name,
      coverImage: images[0].url,
      imageCount: images.length,
      images
    });
  }
  return folders;
}
async function getLocalResources() {
  if (!fs.existsSync(RESOURCES_ROOT)) return [];
  console.log(`Scanning resources root: ${RESOURCES_ROOT}`);
  const resources = [];
  const categoryMapping = {
    "infographics": "infographic",
    "guides": "guide",
    "booklets": "booklet",
    "videos": "video",
    "reports": "report",
    "assets": "visual"
  };
  const scanFolders = [
    { path: RESOURCES_ROOT, isCategory: true },
    { path: path.resolve(process.cwd(), "public/assets/images"), categoryName: "assets" }
  ];
  for (const scanTarget of scanFolders) {
    if (!fs.existsSync(scanTarget.path)) continue;
    if (scanTarget.isCategory) {
      const categories = fs.readdirSync(scanTarget.path, { withFileTypes: true });
      for (const catDir of categories) {
        if (!catDir.isDirectory()) continue;
        scanCategory(path.join(scanTarget.path, catDir.name), catDir.name);
      }
    } else if (scanTarget.categoryName) {
      scanCategory(scanTarget.path, scanTarget.categoryName);
    }
  }
  function scanCategory(categoryPath, catName) {
    const items = fs.readdirSync(categoryPath, { withFileTypes: true });
    const type = categoryMapping[catName] || "guide";
    for (const item of items) {
      if (item.isDirectory()) {
        const folderPath = path.join(categoryPath, item.name);
        const files = fs.readdirSync(folderPath);
        const imageFile = files.find((f) => /\.(jpg|jpeg|png|webp|gif)$/i.test(f));
        const relativePath = path.relative(path.join(process.cwd(), "public"), folderPath).replace(/\\/g, "/");
        const imageUrl = imageFile ? `/${relativePath}/${imageFile}` : "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&q=80&w=800";
        resources.push({
          id: `local-dir-${catName}-${item.name}`,
          title: item.name,
          type,
          category: type,
          image: imageUrl,
          fileUrl: `/${relativePath}`,
          description: `\u0645\u062D\u062A\u0648\u0649 \u062A\u0639\u0644\u064A\u0645\u064A \u0645\u0646 \u0642\u0633\u0645 ${catName}`
        });
      } else if (item.isFile() && /\.(jpg|jpeg|png|webp|gif)$/i.test(item.name)) {
        const relativePath = path.relative(path.join(process.cwd(), "public"), categoryPath).replace(/\\/g, "/");
        resources.push({
          id: `local-file-${catName}-${item.name}`,
          title: path.parse(item.name).name,
          type,
          category: type,
          image: `/${relativePath}/${item.name}`,
          fileUrl: `/${relativePath}/${item.name}`,
          description: `\u0645\u0648\u0631\u062F \u0628\u0635\u0631\u064A \u0645\u0646 \u0642\u0633\u0645 ${catName}`
        });
      }
    }
  }
  console.log(`Total local resources discovered: ${resources.length}`);
  return resources;
}

// server/routes.ts
import { execSync } from "child_process";
var weatherCache = /* @__PURE__ */ new Map();
var WEATHER_TTL_MS = 10 * 60 * 1e3;
function buildRoutes() {
  const r = Router();
  r.get("/health", (_req, res) => res.json({ status: "ok" }));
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
    } catch (e) {
      handleError(res, e);
    }
  });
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
    } catch (e) {
      res.status(500).send("");
    }
  });
  r.get("/local-resources", async (req, res) => {
    try {
      console.log("[API] Hit /api/local-resources");
      const list = await getLocalResources();
      res.json({ resources: list });
    } catch (e) {
      handleError(res, e);
    }
  });
  r.get("/infographics/folders", async (req, res) => {
    try {
      console.log("[API] Hit /api/infographics/folders");
      const folders = await getInfographicFolders();
      res.json({ folders });
    } catch (e) {
      handleError(res, e);
    }
  });
  function handleError(res, err) {
    if (err instanceof ZodError) {
      return res.status(400).json({ error: "\u0628\u064A\u0627\u0646\u0627\u062A \u063A\u064A\u0631 \u0635\u0627\u0644\u062D\u0629", details: err.flatten() });
    }
    const msg = err instanceof Error ? err.message : "\u062E\u0637\u0623 \u063A\u064A\u0631 \u0645\u0639\u0631\u0648\u0641";
    console.error("[routes] error:", msg);
    return res.status(500).json({ error: msg });
  }
  r.post("/auth/register", async (req, res) => {
    try {
      const data = insertUserSchema.parse(req.body);
      const existing = await storage.getUserByEmail(data.email);
      if (existing) return res.status(409).json({ error: "\u0627\u0644\u0628\u0631\u064A\u062F \u0627\u0644\u0625\u0644\u0643\u062A\u0631\u0648\u0646\u064A \u0645\u0633\u062C\u0644 \u0645\u0633\u0628\u0642\u0627\u064B" });
      const user = await storage.createUser(data);
      req.session.userId = user.id;
      res.status(201).json({ user });
    } catch (e) {
      handleError(res, e);
    }
  });
  r.post("/auth/login", async (req, res) => {
    try {
      const data = loginSchema.parse(req.body);
      const user = await storage.getUserByEmail(data.email);
      if (!user) return res.status(401).json({ error: "\u0628\u064A\u0627\u0646\u0627\u062A \u0627\u0644\u062F\u062E\u0648\u0644 \u063A\u064A\u0631 \u0635\u062D\u064A\u062D\u0629" });
      const ok = await storage.verifyPassword(data.password, user.passwordHash);
      if (!ok) return res.status(401).json({ error: "\u0628\u064A\u0627\u0646\u0627\u062A \u0627\u0644\u062F\u062E\u0648\u0644 \u063A\u064A\u0631 \u0635\u062D\u064A\u062D\u0629" });
      req.session.userId = user.id;
      const { passwordHash, ...pub } = user;
      res.json({ user: pub });
    } catch (e) {
      handleError(res, e);
    }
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
  r.post("/orders", async (req, res) => {
    try {
      const data = insertOrderSchema.parse(req.body);
      const order = await storage.createOrder(data, req.session.userId ?? null);
      res.status(201).json({ order });
    } catch (e) {
      handleError(res, e);
    }
  });
  r.get("/orders/mine", requireAuth, async (req, res) => {
    try {
      const list = await storage.getOrdersByUser(req.session.userId);
      res.json({ orders: list });
    } catch (e) {
      handleError(res, e);
    }
  });
  r.post("/academy/progress", requireAuth, async (req, res) => {
    try {
      const data = insertProgressSchema.parse(req.body);
      const row = await storage.markLessonComplete(req.session.userId, data.courseSlug, data.lessonSlug);
      res.status(201).json({ progress: row });
    } catch (e) {
      handleError(res, e);
    }
  });
  r.get("/academy/progress", requireAuth, async (req, res) => {
    try {
      const list = await storage.getProgressByUser(req.session.userId);
      res.json({ progress: list });
    } catch (e) {
      handleError(res, e);
    }
  });
  r.get("/leaderboard/:gameKey", async (req, res) => {
    try {
      const list = await storage.getLeaderboardByGame(req.params.gameKey, 10);
      res.json({ entries: list });
    } catch (e) {
      handleError(res, e);
    }
  });
  r.post("/leaderboard", async (req, res) => {
    try {
      const data = insertLeaderboardSchema.parse(req.body);
      const row = await storage.saveLeaderboard(data);
      res.status(201).json({ entry: row });
    } catch (e) {
      handleError(res, e);
    }
  });
  r.post("/contact", async (req, res) => {
    try {
      const data = insertContactSchema.parse(req.body);
      const msg = await storage.createContact(data);
      res.status(201).json({ message: msg });
    } catch (e) {
      handleError(res, e);
    }
  });
  r.get("/user/preferences", requireAuth, async (req, res) => {
    try {
      const prefs = await storage.getUserPreferences(req.session.userId);
      res.json({ preferences: prefs });
    } catch (e) {
      handleError(res, e);
    }
  });
  r.patch("/user/preferences", requireAuth, async (req, res) => {
    try {
      const data = userPreferencesSchema.parse(req.body);
      const prefs = await storage.upsertUserPreferences(req.session.userId, data);
      res.json({ preferences: prefs });
    } catch (e) {
      handleError(res, e);
    }
  });
  r.get("/admin/users", requireAdmin, async (req, res) => {
    try {
      const users2 = await storage.listUsers();
      res.json({ users: users2 });
    } catch (e) {
      handleError(res, e);
    }
  });
  r.patch("/admin/users/:id/role", requireAdmin, async (req, res) => {
    try {
      const userId = parseInt(String(req.params.id));
      const { role } = req.body;
      const user = await storage.updateUserRole(userId, role);
      res.json({ user });
    } catch (e) {
      handleError(res, e);
    }
  });
  r.get("/admin/stats", requireAdmin, async (req, res) => {
    try {
      const [users2, newsList, productsList, coursesList] = await Promise.all([
        storage.listUsers(),
        storage.listNews(),
        storage.listProducts(),
        storage.listCourses()
      ]);
      res.json({
        totalUsers: users2.length,
        totalNews: newsList.length,
        totalProducts: productsList.length,
        totalCourses: coursesList.length
      });
    } catch (e) {
      handleError(res, e);
    }
  });
  r.get("/admin/news", requireAdmin, async (req, res) => {
    try {
      res.json({ news: await storage.listNews() });
    } catch (e) {
      handleError(res, e);
    }
  });
  r.post("/admin/news", requireAdmin, async (req, res) => {
    try {
      res.status(201).json({ article: await storage.createNews(insertNewsSchema.parse(req.body)) });
    } catch (e) {
      handleError(res, e);
    }
  });
  r.patch("/admin/news/:id", requireAdmin, async (req, res) => {
    try {
      res.json({ article: await storage.updateNews(parseInt(String(req.params.id)), req.body) });
    } catch (e) {
      handleError(res, e);
    }
  });
  r.delete("/admin/news/:id", requireAdmin, async (req, res) => {
    try {
      await storage.deleteNews(parseInt(String(req.params.id)));
      res.status(204).end();
    } catch (e) {
      handleError(res, e);
    }
  });
  r.get("/admin/products", requireAdmin, async (req, res) => {
    try {
      res.json({ products: await storage.listProducts() });
    } catch (e) {
      handleError(res, e);
    }
  });
  r.post("/admin/products", requireAdmin, async (req, res) => {
    try {
      res.status(201).json({ product: await storage.createProduct(insertProductSchema.parse(req.body)) });
    } catch (e) {
      handleError(res, e);
    }
  });
  r.patch("/admin/products/:id", requireAdmin, async (req, res) => {
    try {
      res.json({ product: await storage.updateProduct(parseInt(String(req.params.id)), req.body) });
    } catch (e) {
      handleError(res, e);
    }
  });
  r.delete("/admin/products/:id", requireAdmin, async (req, res) => {
    try {
      await storage.deleteProduct(parseInt(String(req.params.id)));
      res.status(204).end();
    } catch (e) {
      handleError(res, e);
    }
  });
  r.get("/admin/courses", requireAdmin, async (req, res) => {
    try {
      res.json({ courses: await storage.listCourses() });
    } catch (e) {
      handleError(res, e);
    }
  });
  r.post("/admin/courses", requireAdmin, async (req, res) => {
    try {
      res.status(201).json({ course: await storage.createCourse(insertAcademyCourseSchema.parse(req.body)) });
    } catch (e) {
      handleError(res, e);
    }
  });
  r.patch("/admin/courses/:id", requireAdmin, async (req, res) => {
    try {
      res.json({ course: await storage.updateCourse(parseInt(String(req.params.id)), req.body) });
    } catch (e) {
      handleError(res, e);
    }
  });
  r.delete("/admin/courses/:id", requireAdmin, async (req, res) => {
    try {
      await storage.deleteCourse(parseInt(String(req.params.id)));
      res.status(204).end();
    } catch (e) {
      handleError(res, e);
    }
  });
  r.get("/youtube/channels", async (req, res) => {
    try {
      res.json({ channels: await storage.listYoutubeChannels() });
    } catch (e) {
      handleError(res, e);
    }
  });
  r.get("/youtube/videos", async (req, res) => {
    try {
      res.json({ videos: await storage.listYoutubeVideos(req.query.channelId) });
    } catch (e) {
      handleError(res, e);
    }
  });
  r.post("/admin/youtube/channels", requireAdmin, async (req, res) => {
    try {
      const channel = await storage.createYoutubeChannel(insertYoutubeChannelSchema.parse(req.body));
      res.status(201).json({ channel });
    } catch (e) {
      handleError(res, e);
    }
  });
  r.delete("/admin/youtube/channels/:id", requireAdmin, async (req, res) => {
    try {
      await storage.deleteYoutubeChannel(parseInt(String(req.params.id)));
      res.status(204).end();
    } catch (e) {
      handleError(res, e);
    }
  });
  r.post("/admin/youtube/sync/:channelId", requireAdmin, async (req, res) => {
    try {
      const { channelId } = req.params;
      const { videos } = req.body;
      if (!Array.isArray(videos)) throw new Error("\u0642\u0627\u0626\u0645\u0629 \u0627\u0644\u0641\u064A\u062F\u064A\u0648\u0647\u0627\u062A \u063A\u064A\u0631 \u0635\u0627\u0644\u062D\u0629");
      const parsedVideos = videos.map((v) => insertYoutubeVideoSchema.parse({
        ...v,
        channelId
      }));
      await storage.syncYoutubeVideos(String(channelId), parsedVideos);
      res.json({ ok: true, count: parsedVideos.length });
    } catch (e) {
      handleError(res, e);
    }
  });
  r.get("/sanity/query", async (req, res) => {
    try {
      const query = req.query.query;
      if (!query) return res.status(400).json({ error: "Missing query parameter" });
      const projectId = process.env.VITE_SANITY_PROJECT_ID;
      const dataset = process.env.VITE_SANITY_DATASET || "production";
      const apiVersion = process.env.VITE_SANITY_API_VERSION || "2024-05-03";
      const token = process.env.VITE_SANITY_READ_TOKEN;
      if (!projectId) return res.json({ result: [] });
      const url = new URL(`https://${projectId}.apicdn.sanity.io/v${apiVersion}/data/query/${dataset}`);
      url.searchParams.set("query", query);
      url.searchParams.set("returnQuery", "false");
      Object.entries(req.query).forEach(([k, v]) => {
        if (k.startsWith("$")) url.searchParams.set(k, v);
      });
      const headers = {};
      if (token && !url.hostname.includes("apicdn")) {
        headers["Authorization"] = `Bearer ${token}`;
      }
      const upstream = await fetch(url.toString(), { headers });
      const data = await upstream.json();
      res.status(upstream.status).json(data.result !== void 0 ? data.result : data);
    } catch (e) {
      handleError(res, e);
    }
  });
  r.post("/support-requests", async (req, res) => {
    try {
      const data = insertSupportRequestSchema.parse(req.body);
      const row = await storage.createSupportRequest(data, req.session.userId ?? null);
      res.status(201).json({ request: row });
    } catch (e) {
      handleError(res, e);
    }
  });
  r.get("/settings/social", async (req, res) => {
    try {
      const telegramUrl = await storage.getSetting("telegram_url");
      const instagramUrl = await storage.getSetting("instagram_url");
      const youtubeUrl = await storage.getSetting("youtube_url");
      res.json({ telegram: telegramUrl, instagram: instagramUrl, youtube: youtubeUrl });
    } catch (e) {
      handleError(res, e);
    }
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
    } catch (e) {
      handleError(res, e);
    }
  });
  r.post("/admin/settings", requireAdmin, async (req, res) => {
    try {
      const { github_token, telegram_url, instagram_url, youtube_url, facebook_url } = req.body;
      if (github_token) await storage.setSetting("github_token", github_token);
      if (telegram_url !== void 0) await storage.setSetting("telegram_url", telegram_url);
      if (instagram_url !== void 0) await storage.setSetting("instagram_url", instagram_url);
      if (youtube_url !== void 0) await storage.setSetting("youtube_url", youtube_url);
      if (facebook_url !== void 0) await storage.setSetting("facebook_url", facebook_url);
      res.json({ ok: true });
    } catch (e) {
      handleError(res, e);
    }
  });
  r.get("/hall-of-fame/nominees", async (req, res) => {
    try {
      const { status, relationship } = req.query;
      const nominees = await storage.listNominees({ status, relationship });
      res.json({ nominees });
    } catch (e) {
      handleError(res, e);
    }
  });
  r.post("/hall-of-fame/nominees", requireAuth, async (req, res) => {
    try {
      const { nomineeName, relationship, description, image } = req.body;
      if (!nomineeName || !relationship || !description) {
        return res.status(400).json({ error: "\u0628\u064A\u0627\u0646\u0627\u062A \u0646\u0627\u0642\u0635\u0629" });
      }
      const nominee = await storage.createNominee({ nomineeName, relationship, description, image }, req.session.userId);
      res.status(201).json({ nominee });
    } catch (e) {
      handleError(res, e);
    }
  });
  r.post("/hall-of-fame/nominees/:id/vote", requireAuth, async (req, res) => {
    try {
      const nomineeId = parseInt(String(req.params.id));
      const result = await storage.voteForNominee(nomineeId, req.session.userId);
      res.json(result);
    } catch (e) {
      handleError(res, e);
    }
  });
  r.post("/hall-of-fame/nominees/:id/view", async (req, res) => {
    try {
      await storage.incrementNomineeView(parseInt(String(req.params.id)));
      res.json({ ok: true });
    } catch (e) {
      handleError(res, e);
    }
  });
  r.get("/hall-of-fame/winners", async (req, res) => {
    try {
      const winners = await storage.listWinners();
      res.json({ winners });
    } catch (e) {
      handleError(res, e);
    }
  });
  r.post("/admin/hall-of-fame/winners", requireAdmin, async (req, res) => {
    try {
      const { nomineeId, rank, year, month, prizeTitle } = req.body;
      const winner = await storage.setWinner(parseInt(nomineeId), rank, year || (/* @__PURE__ */ new Date()).getFullYear(), month || (/* @__PURE__ */ new Date()).getMonth() + 1, prizeTitle);
      res.status(201).json({ winner });
    } catch (e) {
      handleError(res, e);
    }
  });
  r.patch("/admin/hall-of-fame/nominees/:id/status", requireAdmin, async (req, res) => {
    try {
      const { status } = req.body;
      const nominee = await storage.updateNomineeStatus(parseInt(String(req.params.id)), status);
      res.json({ nominee });
    } catch (e) {
      handleError(res, e);
    }
  });
  r.post("/admin/github/push", requireAdmin, async (req, res) => {
    try {
      const token = await storage.getSetting("github_token");
      if (!token) throw new Error("GitHub PAT token not configured");
      try {
        const remote = execSync("git remote get-url origin", { encoding: "utf8" }).trim();
        const pushUrl = remote.replace("https://", `https://${token}@`);
        execSync("git add .", { encoding: "utf8" });
        try {
          execSync(`git commit -m "Auto-sync from Al-Fahoud Admin Dashboard"`, { encoding: "utf8" });
        } catch (commitErr) {
          console.log("No changes to commit");
        }
        execSync(`git push ${pushUrl} main`, { encoding: "utf8" });
        res.json({ ok: true, message: "\u062A\u0645\u062A \u0627\u0644\u0645\u0632\u0627\u0645\u0646\u0629 \u0645\u0639 GitHub \u0628\u0646\u062C\u0627\u062D" });
      } catch (gitErr) {
        throw new Error(`Git error: ${gitErr.message}`);
      }
    } catch (e) {
      handleError(res, e);
    }
  });
  return r;
}

// server/vite.ts
import path2 from "path";
import fs2 from "fs";
import { fileURLToPath } from "url";
var __dirname = path2.dirname(fileURLToPath(import.meta.url));
async function setupVite(app, server) {
  const { createServer: createViteServer, createLogger } = await import("vite");
  const viteLogger = createLogger();
  const vite = await createViteServer({
    configFile: path2.resolve(__dirname, "..", "vite.config.ts"),
    customLogger: {
      ...viteLogger,
      error: (msg, options) => {
        viteLogger.error(msg, options);
      }
    },
    server: {
      middlewareMode: true,
      hmr: { server },
      allowedHosts: true
    },
    appType: "custom"
  });
  app.use(vite.middlewares);
  app.use("*", async (req, res, next) => {
    const url = req.originalUrl;
    if (url.startsWith("/api/")) return next();
    try {
      const indexPath = path2.resolve(__dirname, "..", "index.html");
      let template = fs2.readFileSync(indexPath, "utf-8");
      template = await vite.transformIndexHtml(url, template);
      res.status(200).set({ "Content-Type": "text/html" }).end(template);
    } catch (e) {
      vite.ssrFixStacktrace(e);
      next(e);
    }
  });
}
async function serveStatic(app) {
  const distPath = path2.resolve(__dirname, "..", "dist");
  if (!fs2.existsSync(distPath)) {
    throw new Error(`Build directory not found: ${distPath}. Run npm run build first.`);
  }
  const express2 = (await import("express")).default;
  app.use(
    "/assets",
    express2.static(path2.join(distPath, "assets"), {
      immutable: true,
      maxAge: "365d",
      etag: false
    })
  );
  app.get(["/sw.js", "/manifest.webmanifest"], (_req, res, next) => {
    res.setHeader("Cache-Control", "no-cache, must-revalidate");
    next();
  });
  app.use(
    express2.static(distPath, {
      maxAge: "1d",
      etag: true
    })
  );
  app.use("*", (req, res, next) => {
    if (req.originalUrl.startsWith("/api/")) return next();
    res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");
    res.sendFile(path2.resolve(distPath, "index.html"));
  });
}

// server/index.ts
async function bootstrap() {
  const app = express();
  app.disable("x-powered-by");
  app.use(compression({
    threshold: 1024,
    filter: (req, res) => {
      if (req.headers["x-no-compression"]) return false;
      return compression.filter(req, res);
    }
  }));
  app.use(express.json({ limit: "1mb" }));
  app.use(express.urlencoded({ extended: true }));
  app.set("trust proxy", 1);
  app.use(buildSessionMiddleware());
  app.use("/api", buildRoutes());
  app.get("/sitemap.xml", async (req, res) => {
    const { generateSitemap: generateSitemap2 } = await Promise.resolve().then(() => (init_seo(), seo_exports));
    const baseUrl = `${req.protocol}://${req.get("host")}`;
    const xml = await generateSitemap2(baseUrl);
    res.header("Content-Type", "application/xml");
    res.send(xml);
  });
  app.get("/robots.txt", async (req, res) => {
    const { generateRobots: generateRobots2 } = await Promise.resolve().then(() => (init_seo(), seo_exports));
    const baseUrl = `${req.protocol}://${req.get("host")}`;
    res.header("Content-Type", "text/plain");
    res.send(generateRobots2(baseUrl));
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
  const port = Number(process.env.PORT) || 5e3;
  server.listen({ port, host: "0.0.0.0" }, () => {
    console.log(`[server] listening on http://0.0.0.0:${port}`);
  });
}
bootstrap().catch((err) => {
  console.error("[bootstrap] fatal:", err);
  process.exit(1);
});
