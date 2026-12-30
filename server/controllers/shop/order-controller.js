
const Order = require("../../models/Order");
const Cart = require("../../models/Cart");
const Product = require("../../models/Product");
const stripe = require("../../helpers/stripe");

const createOrder = async (req, res) => {
  try {
    if (!stripe) {
      return res.status(503).json({
        success: false,
        message: "Stripe is not configured on the server (missing STRIPE_SECRET_KEY).",
      });
    }

    const {
      userId,
      cartItems,
      addressInfo,
      orderStatus,
      paymentMethod,
      paymentStatus,
      totalAmount,
      orderDate,
      orderUpdateDate,
      paymentId,
      payerId,
      cartId,
    } = req.body;

    const baseUrl = (process.env.CLIENT_URL || "http://localhost:5173").replace(/\/auth\/login\/?$/, "");

    // Create a Stripe checkout session
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: cartItems.map((item) => ({
        price_data: {
          currency: "usd",
          product_data: {
            name: item.title,
            // Optional image array (must filter out invalid image links if necessary)
            images: item.image ? [item.image] : [],
          },
          unit_amount: Math.round(item.price * 100), // Stripe expects cents
        },
        quantity: item.quantity,
      })),
      mode: "payment",
      success_url: `${baseUrl}/shop/stripe-return?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${baseUrl}/shop/checkout`,
    });

    const newlyCreatedOrder = new Order({
      userId,
      cartId,
      cartItems,
      addressInfo,
      orderStatus,
      paymentMethod: "stripe",
      paymentStatus,
      totalAmount,
      orderDate,
      orderUpdateDate,
      paymentId: session.id, // Store session id as paymentId
      payerId,
    });

    await newlyCreatedOrder.save();

    res.status(201).json({
      success: true,
      approvalURL: session.url, // Return session checkout url
      orderId: newlyCreatedOrder._id,
    });
  } catch (e) {
    console.log(e);
    res.status(500).json({
      success: false,
      message: "Some error occured while creating Stripe session!",
    });
  }
};

const capturePayment = async (req, res) => {
  try {
    if (!stripe) {
      return res.status(503).json({
        success: false,
        message: "Stripe is not configured on the server (missing STRIPE_SECRET_KEY).",
      });
    }

    const { paymentId, orderId } = req.body;

    let order = await Order.findOne({ _id: orderId, userId: req.user.id, paymentId: String(paymentId) });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order can not be found",
      });
    }

    // Retrieve checkout session details from Stripe to verify status
    const session = await stripe.checkout.sessions.retrieve(paymentId);

    if (session.payment_status !== "paid") {
      return res.status(400).json({
        success: false,
        message: "Payment has not been completed or verified!",
      });
    }

    order.paymentStatus = "paid";
    order.orderStatus = "confirmed";
    order.paymentId = paymentId;
    order.payerId = session.customer_details?.email || ""; // Use customer email as payerId record

    for (let item of order.cartItems) {
      let product = await Product.findById(item.productId);

      if (!product) {
        return res.status(404).json({
          success: false,
          message: `Not enough stock for this product ${product.title}`,
        });
      }

      product.totalStock -= item.quantity;

      await product.save();
    }

    const getCartId = order.cartId;
    await Cart.findOneAndDelete({ _id: getCartId, userId: req.user.id });

    await order.save();

    res.status(200).json({
      success: true,
      message: "Order confirmed",
      data: order,
    });
  } catch (e) {
    console.log(e);
    res.status(500).json({
      success: false,
      message: "Some error occured while capturing Stripe payment!",
    });
  }
};

/**
 * Cash-on-delivery / pay-on-delivery order placement.
 * This is an additive payment path. The existing PayPal flow is untouched.
 */
const createCodOrder = async (req, res) => {
  try {
    const {
      userId,
      cartId,
      cartItems = [],
      addressInfo,
      totalAmount,
      orderDate,
    } = req.body;

    if (!userId || !Array.isArray(cartItems) || cartItems.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid order data",
      });
    }

    if (
      !addressInfo ||
      !addressInfo.address ||
      !addressInfo.city ||
      !addressInfo.phone
    ) {
      return res.status(400).json({
        success: false,
        message: "A delivery address is required",
      });
    }

    const productIds = cartItems.map((item) => item.productId);
    const products = await Product.find({ _id: { $in: productIds } });
    const productMap = new Map(
      products.map((product) => [String(product._id), product])
    );

    let calculatedTotal = 0;
    const orderItems = [];

    for (const item of cartItems) {
      const product = productMap.get(String(item.productId));
      if (!product) {
        return res.status(404).json({
          success: false,
          message: `Product ${item.title || item.productId} is no longer available`,
        });
      }

      if (Number(product.totalStock) < Number(item.quantity)) {
        return res.status(409).json({
          success: false,
          message: `Not enough stock for ${product.title}`,
        });
      }

      const unitPrice =
        Number(product.salePrice) > 0
          ? Number(product.salePrice)
          : Number(product.price);

      calculatedTotal += unitPrice * Number(item.quantity);
      orderItems.push({
        productId: product._id,
        title: product.title,
        image: product.image,
        price: unitPrice,
        quantity: Number(item.quantity),
      });
    }

    const requestedTotal = Number(totalAmount);
    const finalTotal =
      Number.isFinite(requestedTotal) && requestedTotal > 0
        ? Math.min(requestedTotal, calculatedTotal + 50)
        : calculatedTotal;

    const order = new Order({
      userId,
      cartId,
      cartItems: orderItems,
      addressInfo,
      orderStatus: "confirmed",
      paymentMethod: "cod",
      paymentStatus: "pending",
      totalAmount: Number(finalTotal.toFixed(2)),
      orderDate: orderDate || new Date(),
      orderUpdateDate: new Date(),
      paymentId: "",
      payerId: "",
    });

    await order.save();

    for (const item of orderItems) {
      await Product.findByIdAndUpdate(item.productId, {
        $inc: { totalStock: -item.quantity },
      });
    }

    if (cartId) {
      await Cart.findOneAndDelete({ _id: cartId, userId: req.user.id });
    }

    res.status(201).json({
      success: true,
      message: "Order placed successfully",
      orderId: order._id,
      data: order,
    });
  } catch (e) {
    console.log(e);
    res.status(500).json({
      success: false,
      message: "Some error occured!",
    });
  }
};

const getAllOrdersByUser = async (req, res) => {
  try {
    const { userId } = req.params;

    const orders = await Order.find({ userId });

    if (!orders.length) {
      return res.status(404).json({
        success: false,
        message: "No orders found!",
      });
    }

    res.status(200).json({
      success: true,
      data: orders,
    });
  } catch (e) {
    console.log(e);
    res.status(500).json({
      success: false,
      message: "Some error occured!",
    });
  }
};

const getOrderDetails = async (req, res) => {
  try {
    const { id } = req.params;

    const order = await Order.findOne({ _id: id, userId: req.user.id });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found!",
      });
    }

    res.status(200).json({
      success: true,
      data: order,
    });
  } catch (e) {
    console.log(e);
    res.status(500).json({
      success: false,
      message: "Some error occured!",
    });
  }
};

module.exports = {
  createOrder,
  createCodOrder,
  capturePayment,
  getAllOrdersByUser,
  getOrderDetails,
};