const express = require("express");

const {
  addFeatureImage,
  getFeatureImages,
} = require("../../controllers/common/feature-controller");

const { authMiddleware, requireAdmin } = require("../../controllers/auth/auth-controller");

const router = express.Router();

router.post("/add", authMiddleware, requireAdmin, addFeatureImage);
router.get("/get", getFeatureImages);

module.exports = router;