import { categoryOptionsMap, brandOptionsMap } from "@/config";

/**
 * The catalogue ships with 24 leaf categories. For a premium marketplace
 * experience we group them into 10 shopper-friendly departments. Keeping the
 * groups here means navigation, category heroes and filters all stay in sync.
 */
export const CATEGORY_GROUPS = [
  {
    slug: "electronics",
    label: "Electronics",
    shortLabel: "Electronics",
    tagline: "Laptops, phones and tablets",
    description: "Laptops, phones, tablets and accessories.",
    categories: ["laptops", "smartphones", "tablets", "mobile-accessories"],
    accent: "#dbe9ff",
    ink: "#173a66",
    visual: "tech",
  },
  {
    slug: "fashion",
    label: "Fashion",
    shortLabel: "Fashion",
    tagline: "Shirts, tops and dresses",
    description: "Shirts, tops and dresses.",
    categories: ["mens-shirts", "womens-dresses", "tops"],
    accent: "#ffe3d5",
    ink: "#6b2d12",
    visual: "fashion",
  },
  {
    slug: "footwear",
    label: "Footwear",
    shortLabel: "Footwear",
    tagline: "Trainers, heels and slippers",
    description: "Trainers, heels, slippers and sports shoes.",
    categories: ["mens-shoes", "womens-shoes"],
    accent: "#ece4ff",
    ink: "#3c2a66",
    visual: "shoes",
  },
  {
    slug: "beauty",
    label: "Beauty",
    shortLabel: "Beauty",
    tagline: "Make-up, perfume and skin care",
    description: "Make-up, perfume, skin care and sunglasses.",
    categories: ["beauty", "fragrances", "skin-care", "sunglasses"],
    accent: "#ffe1ea",
    ink: "#6a233c",
    visual: "beauty",
  },
  {
    slug: "home-kitchen",
    label: "Home & Kitchen",
    shortLabel: "Home",
    tagline: "Lamps, plants and frames",
    description: "Lamps, plants, frames and kitchen tools.",
    categories: ["kitchen-accessories", "home-decoration"],
    accent: "#e3f1e4",
    ink: "#1f4a2b",
    visual: "home",
  },
  {
    slug: "furniture",
    label: "Furniture",
    shortLabel: "Furniture",
    tagline: "Beds, sofas and chairs",
    description: "Beds, sofas, chairs and tables.",
    categories: ["furniture"],
    accent: "#f1e5d2",
    ink: "#523617",
    visual: "furniture",
  },
  {
    slug: "sports",
    label: "Sports & Auto",
    shortLabel: "Sports & Auto",
    tagline: "Sports gear, motorbikes and cars",
    description: "Sports gear, motorbikes and cars.",
    categories: ["sports-accessories", "motorcycle", "vehicle"],
    accent: "#e0efe8",
    ink: "#184838",
    visual: "sports",
  },
  {
    slug: "watches",
    label: "Watches",
    shortLabel: "Watches",
    tagline: "Men’s and women’s watches",
    description: "Men’s and women’s watches.",
    categories: ["mens-watches", "womens-watches"],
    accent: "#e8e4da",
    ink: "#3b3528",
    visual: "watches",
  },
  {
    slug: "accessories",
    label: "Bags & Jewellery",
    shortLabel: "Bags & Jewellery",
    tagline: "Handbags and earrings",
    description: "Handbags, backpacks and earrings.",
    categories: ["womens-bags", "womens-jewellery"],
    accent: "#f6e0c8",
    ink: "#5b3b13",
    visual: "accessories",
  },
  {
    slug: "grocery",
    label: "Grocery",
    shortLabel: "Grocery",
    tagline: "Food and drink",
    description: "Food and drink.",
    categories: ["groceries"],
    accent: "#e6efd4",
    ink: "#34441a",
    visual: "grocery",
  },
];

export const CATEGORY_GROUP_BY_SLUG = Object.fromEntries(
  CATEGORY_GROUPS.map((group) => [group.slug, group])
);

export const CATEGORY_GROUP_BY_LEAF = CATEGORY_GROUPS.reduce(
  (accumulator, group) => {
    group.categories.forEach((category) => {
      if (!accumulator[category]) accumulator[category] = group;
    });
    return accumulator;
  },
  {}
);

export function groupForSlug(slug) {
  return CATEGORY_GROUP_BY_SLUG[slug] || null;
}

export function groupForCategory(category) {
  return CATEGORY_GROUP_BY_LEAF[category] || null;
}

export function leafCategoriesForSlug(slug) {
  return CATEGORY_GROUP_BY_SLUG[slug]?.categories || [];
}

export function categoryLabel(category) {
  if (!category) return "";
  return categoryOptionsMap[category] || titleCase(category.replace(/-/g, " "));
}

export function brandLabel(brand) {
  if (!brand) return "";
  return brandOptionsMap[brand] || titleCase(String(brand).replace(/-/g, " "));
}

export function titleCase(value = "") {
  return String(value)
    .toLowerCase()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

/**
 * Converts shareable URL search params into the filter object the product API
 * understands. Supports comma separated lists (category=a,b) and single values.
 */
export function parseCatalogFilters(searchParams) {
  const filters = {};

  const listKeys = ["category", "brand"];
  listKeys.forEach((key) => {
    const raw = searchParams.get(key);
    if (!raw) return;
    const values = raw
      .split(",")
      .map((value) => value.trim())
      .filter(Boolean);
    if (values.length) filters[key] = values;
  });

  const rating = searchParams.get("rating");
  if (rating) filters.rating = rating;

  const minPrice = searchParams.get("minPrice");
  if (minPrice) filters.minPrice = minPrice;
  const maxPrice = searchParams.get("maxPrice");
  if (maxPrice) filters.maxPrice = maxPrice;

  if (searchParams.get("availability") === "in-stock") {
    filters.availability = "in-stock";
  }

  return filters;
}

export const SIZE_GUIDE = {
  apparel: ["XS", "S", "M", "L", "XL", "XXL"],
  shoes: ["UK 5", "UK 6", "UK 7", "UK 8", "UK 9", "UK 10", "UK 11"],
};

export const PRODUCT_COLORS = [
  { name: "Ink", hex: "#16181b" },
  { name: "Sand", hex: "#d8c5a8" },
  { name: "Clay", hex: "#b85c3e" },
  { name: "Sage", hex: "#7e8f78" },
];

export function variantTypeForCategory(category = "") {
  if (category.includes("shoes")) return "shoes";
  if (["tops", "mens-shirts", "womens-dresses"].includes(category))
    return "apparel";
  return null;
}
