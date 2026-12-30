const express = require("express");

const {
  createOrder,
  createCodOrder,
  getAllOrdersByUser,
  getOrderDetails,
  capturePayment,
} = require("../../controllers/shop/order-controller");

const { protectUserRoutes } = require("../../controllers/auth/auth-controller");

const router = express.Router();
protectUserRoutes(router);

router.post("/create", createOrder);
router.post("/create-cod", createCodOrder);
router.post("/capture", capturePayment);
router.get("/list/:userId", getAllOrdersByUser);
router.get("/details/:id", getOrderDetails);

module.exports = router;