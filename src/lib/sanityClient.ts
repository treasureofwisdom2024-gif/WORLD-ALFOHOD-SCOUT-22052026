import { createClient, type SanityClient } from "@sanity/client";

const projectId = import.meta.env.VITE_SANITY_PROJECT_ID;
const dataset = import.meta.env.VITE_SANITY_DATASET || "production";
const apiVersion = import.meta.env.VITE_SANITY_API_VERSION || "2024-05-03";

export const isSanityConfigured = Boolean(projectId);

let _client: SanityClient | null = null;
try {
  if (projectId) {
    _client = createClient({ projectId, dataset, apiVersion, useCdn: true });
  }
} catch (_) {
  _client = null;
}
export const client = _client;

export function urlFor(source: any) {
  if (!_client) return { url: () => "" };
  try {
    const { createImageUrlBuilder } = require("@sanity/image-url");
    return createImageUrlBuilder(_client).image(source);
  } catch (_) {
    return { url: () => "" };
  }
}

async function sanityFetch<T = any>(
  query: string,
  params?: Record<string, any>
): Promise<T> {
  if (!isSanityConfigured) return [] as unknown as T;

  const url = new URL("/api/sanity/query", window.location.origin);
  url.searchParams.set("query", query);
  if (params) {
    Object.entries(params).forEach(([k, v]) => {
      url.searchParams.set(`$${k}`, JSON.stringify(v));
    });
  }

  const res = await fetch(url.toString());
  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error((errData as any)?.error || `Sanity query failed: ${res.status}`);
  }
  return res.json();
}

export async function getLeadership() {
  return sanityFetch<any[]>(`*[_type == "leadership"] { name, rank, image, bio }`);
}

export async function getNews() {
  return sanityFetch<any[]>(`*[_type == "news"] | order(eventDate desc) {
    _id, title, "slug": slug.current, eventDate, location, content,
    mainImage, gallery, category, excerpt, tags, featured, views, likes, author
  }`);
}

export async function getNewsBySlug(slug: string) {
  return sanityFetch<any>(
    `*[_type == "news" && slug.current == $slug][0] {
      _id, title, "slug": slug.current, eventDate, location, content,
      mainImage, gallery, category, excerpt, tags, featured, views, likes, author
    }`,
    { slug }
  );
}

export async function getAcademyCourses() {
  return sanityFetch<any[]>(`*[_type == "academyCourse"] {
    _id, title, "slug": slug.current, description, instructor, duration,
    lessons, level, rating, reviewCount, price, oldPrice, image, category, featured, enrollmentCount
  }`);
}

export async function getProducts() {
  return sanityFetch<any[]>(`*[_type == "product"] {
    _id, name, "slug": slug.current, description, price, priceFrom, currency,
    category, tag, image, gallery, colors, sizes, inStock, rating, reviewCount, collections
  }`);
}

export async function getProductBySlug(slug: string) {
  return sanityFetch<any>(
    `*[_type == "product" && slug.current == $slug][0] {
      _id, name, "slug": slug.current, description, price, priceFrom, currency,
      category, tag, image, gallery, colors, sizes, inStock, rating, reviewCount, collections
    }`,
    { slug }
  );
}
