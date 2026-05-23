import { storage } from "./storage";

export async function generateSitemap(baseUrl: string): Promise<string> {
  const [news, products, courses] = await Promise.all([
    storage.listNews(),
    storage.listProducts(),
    storage.listCourses(),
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
    "/terms",
  ];

  let xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`;

  // Static pages
  staticPages.forEach(page => {
    xml += `
  <url>
    <loc>${baseUrl}${page}</loc>
    <changefreq>weekly</changefreq>
    <priority>${page === "" ? "1.0" : "0.8"}</priority>
  </url>`;
  });

  // News/Articles
  news.forEach(article => {
    xml += `
  <url>
    <loc>${baseUrl}/news/${article.id}</loc>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>`;
  });

  // Products
  products.forEach(product => {
    xml += `
  <url>
    <loc>${baseUrl}/product/${product.id}</loc>
    <changefreq>monthly</changefreq>
    <priority>0.6</priority>
  </url>`;
  });

  // Courses
  courses.forEach(course => {
    xml += `
  <url>
    <loc>${baseUrl}/academy/course/${course.id}</loc>
    <changefreq>monthly</changefreq>
    <priority>0.6</priority>
  </url>`;
  });

  // Placeholder for Sanity content (Programs, Regions, Events)
  // These would ideally be fetched from Sanity API
  
  xml += `
</urlset>`;

  return xml;
}

export function generateRobots(baseUrl: string): string {
  return `User-agent: *
Allow: /
Disallow: /admin/
Disallow: /account/
Disallow: /api/

Sitemap: ${baseUrl}/sitemap.xml
`;
}
