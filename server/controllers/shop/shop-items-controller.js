const mongoose = require("mongoose");
const Product = require("../../models/Product");

// The stored rating came with the seed data and disagrees with the reviews,
// so work it out from the reviews. No reviews means no rating.
const RATING_FROM_REVIEWS = {
  $set: {
    rating: { $avg: "$reviews.rating" },
    reviewCount: { $size: { $ifNull: ["$reviews", []] } },
  },
};

const escapeRegex = (value = "") =>
  String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const toPositiveNumber = (value) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
};

const getItems = async (req, res) => {
  try {
    const {
      category = [],
      brand = [],
      sortBy = "price-lowtohigh",
      search = "",
      minPrice,
      maxPrice,
      rating,
      availability,
      limit,
      page,
    } = req.query;

    const filters = {};

    if (category.length) {
      filters.category = { $in: String(category).split(",") };
    }

    if (brand.length) {
      filters.brand = { $in: String(brand).split(",") };
    }

    if (search && String(search).trim()) {
      const term = new RegExp(escapeRegex(String(search).trim()), "i");
      filters.$or = [
        { title: term },
        { description: term },
        { brand: term },
        { category: term },
        { tags: term },
      ];
    }

    const min = toPositiveNumber(minPrice);
    const max = toPositiveNumber(maxPrice);
    if (min !== null || max !== null) {
      filters.price = {};
      if (min !== null) filters.price.$gte = min;
      if (max !== null) filters.price.$lte = max;
    }

    const minRating = toPositiveNumber(rating);
    if (minRating !== null) {
      filters.rating = { $gte: Math.min(minRating, 5) };
    }

    if (availability === "in-stock") {
      filters.totalStock = { $gt: 0 };
    }

    let sort = {};
    switch (sortBy) {
      case "price-lowtohigh":
        sort.price = 1;
        break;
      case "price-hightolow":
        sort.price = -1;
        break;
      case "title-atoz":
        sort.title = 1;
        break;
      case "title-ztoa":
        sort.title = -1;
        break;
      case "rating":
        sort.rating = -1;
        break;
      case "popularity":
        sort.rating = -1;
        sort.reviewCount = -1;
        break;
      case "newest":
        sort.createdAt = -1;
        break;
      case "discount":
        sort.discountPercentage = -1;
        break;
      default:
        sort.price = 1;
    }

    sort._id = 1; // keeps ties in a stable order across pages

    const parsedLimit = toPositiveNumber(limit);
    const parsedPage = Math.max(1, Number(page) || 1);
    const skip = parsedLimit ? (parsedPage - 1) * parsedLimit : 0;

    const matching = [RATING_FROM_REVIEWS, { $match: filters }];
    const [items, counted] = await Promise.all([
      Product.aggregate([
        ...matching,
        { $sort: sort },
        ...(parsedLimit ? [{ $skip: skip }, { $limit: parsedLimit }] : []),
      ]),
      parsedLimit ? Product.aggregate([...matching, { $count: "total" }]) : null,
    ]);
    const total = counted ? counted[0]?.total || 0 : items.length;

    // Public list: let Vercel's CDN answer instantly. A price or stock change
    // can take up to 11 minutes to show in lists; product pages stay live.
    res.set("Cache-Control", "public, max-age=0, s-maxage=60, stale-while-revalidate=600");
    res.status(200).json({
      success: true,
      data: items,
      meta: { total, page: parsedPage, limit: parsedLimit },
    });
  } catch (e) {
    console.log(e);
    res.status(500).json({
      success: false,
      message: "Some error occured",
    });
  }
};

const getProductsDetails = async (req, res) => {
  try {
    const { id } = req.params;
    const [product] = await Product.aggregate([
      { $match: { _id: new mongoose.Types.ObjectId(id) } },
      RATING_FROM_REVIEWS,
    ]);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    res.status(200).json({
      success: true,
      data: product,
    });
  } catch (e) {
    console.log(e);
    res.status(500).json({
      success: false,
      message: "Some error occured",
    });
  }
};

module.exports = { getItems, getProductsDetails };
