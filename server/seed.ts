import { storage } from "./storage";

/**
 * Seeds a default administrator account at startup.
 * The account is only created if no user with ADMIN_EMAIL already exists.
 *
 * Credentials (can be overridden via environment variables):
 *   ADMIN_EMAIL    – defaults to hassanalihassansuleiman@gmail.com
 *   ADMIN_PASSWORD – defaults to Scout@Admin2024
 *   ADMIN_NAME     – defaults to حسن علي حسن سليمان
 */
export async function seedAdminUser(): Promise<void> {
  const email    = process.env.ADMIN_EMAIL    || "hassanalihassansuleiman@gmail.com";
  const password = process.env.ADMIN_PASSWORD || "Scout@Admin2024";
  const fullName = process.env.ADMIN_NAME     || "حسن علي حسن سليمان";

  try {
    const existing = await storage.getUserByEmail(email);
    if (existing) {
      // Ensure the existing user is an admin
      if (existing.role !== "admin") {
        await storage.updateUserRole(existing.id, "admin");
        console.log(`[seed] Updated role to admin for: ${email}`);
      } else {
        console.log(`[seed] Admin account already exists: ${email}`);
      }
      return;
    }

    const user = await storage.createUser({
      email,
      password,
      fullName,
      role: "admin",
      age: null,
      city: "القاهرة",
    });

    // Ensure role is admin (createUser defaults to "student" if not overridden by storage)
    if (user.role !== "admin") {
      await storage.updateUserRole(user.id, "admin");
    }

    console.log(`[seed] ✅ Admin account created successfully:`);
    console.log(`[seed]    Email   : ${email}`);
    console.log(`[seed]    Password: ${password}`);
    console.log(`[seed]    Name    : ${fullName}`);
  } catch (err) {
    console.error("[seed] Failed to seed admin user:", err);
  }
}
