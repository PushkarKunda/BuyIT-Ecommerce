const mongoose = require('mongoose');

const ReviewSchema = new mongoose.Schema(
  {
    reviewerName: String,
    rating: Number,
    comment: String,
    date: Date,
  },
  { _id: false }
);

const ProductSchema = new mongoose.Schema(
  {
    image: String,
    title: String,
    description: String,
    category: String,
    brand: String,
    price: Number,
    salePrice: Number,
    totalStock: Number,

    /* Optional, richer merchandising fields. These are additive so every
       existing product and admin flow keeps working even when they are absent. */
    images: [String],
    rating: Number,
    reviewCount: Number,
    reviews: [ReviewSchema],
    tags: [String],
    sku: String,
    discountPercentage: Number,
    warrantyInformation: String,
    shippingInformation: String,
    returnPolicy: String,
    availabilityStatus: String,
    weight: Number,
    dimensions: {
      width: Number,
      height: Number,
      depth: Number,
    },
    minimumOrderQuantity: Number,
    highlights: [String],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Product', ProductSchema);
