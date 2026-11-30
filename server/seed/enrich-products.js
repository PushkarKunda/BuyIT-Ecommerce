/**
 * Non-destructive merchandising enrichment.
 *
 * The original seed stored only the core product fields. This script copies the
 * optional, display-rich fields (gallery, rating, reviews, tags, specs) from the
 * catalogue JSON onto the *existing* Mongo documents. It never deletes products
 * and never overwrites price, stock or ownership fields.
 *
 * Run once:  node seed/enrich-products.js
 */
const mongoose = require("mongoose");
const path = require("path");
const fs = require("fs");
const Product = require("../models/Product");
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });

const run = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB.");

    const raw = fs.readFileSync(
      path.join(__dirname, "../../products.json"),
      "utf-8"
    );
    const sourceProducts = JSON.parse(raw).products || [];

    const documents = await Product.find({});
    console.log(`Enriching ${documents.length} store products...`);

    const byTitle = new Map(
      sourceProducts.map((product) => [product.title.toLowerCase(), product])
    );

    const operations = [];
    let matched = 0;

    for (const document of documents) {
      const source = byTitle.get((document.title || "").toLowerCase());
      if (!source) continue;
      matched += 1;

      const images =
        Array.isArray(source.images) && source.images.length
          ? source.images
          : source.thumbnail
          ? [source.thumbnail]
          : [];

      const update = {
        images,
        rating:
          typeof source.rating === "number" ? source.rating : document.rating,
        reviewCount: Array.isArray(source.reviews)
          ? source.reviews.length
          : document.reviewCount || 0,
        reviews: Array.isArray(source.reviews)
          ? source.reviews.map((review) => ({
              reviewerName: review.reviewerName,
              rating: review.rating,
              comment: review.comment,
              date: review.date ? new Date(review.date) : undefined,
            }))
          : document.reviews || [],
        tags: Array.isArray(source.tags) ? source.tags : document.tags || [],
        sku: source.sku || document.sku,
        discountPercentage:
          typeof source.discountPercentage === "number"
            ? source.discountPercentage
            : document.discountPercentage,
        warrantyInformation:
          source.warrantyInformation || document.warrantyInformation,
        shippingInformation:
          source.shippingInformation || document.shippingInformation,
        returnPolicy: source.returnPolicy || document.returnPolicy,
        availabilityStatus:
          source.availabilityStatus ||
          (document.totalStock > 0 ? "In Stock" : "Out of Stock"),
        weight: source.weight || document.weight,
        dimensions: source.dimensions || document.dimensions,
        minimumOrderQuantity:
          source.minimumOrderQuantity || document.minimumOrderQuantity,
      };

      if (source.brand && !document.brand) update.brand = source.brand;

      operations.push({
        updateOne: {
          filter: { _id: document._id },
          update: { $set: update },
        },
      });
    }

    if (operations.length) {
      await Product.bulkWrite(operations);
    }

    console.log(
      `Done. Matched and enriched ${matched} of ${documents.length} products.`
    );
    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error("Enrichment failed:", error);
    process.exit(1);
  }
};

run();
