require('dotenv').config();
const express = require('express');
const path = require('path');
const mongoose = require("mongoose");
const cookieParser = require("cookie-parser");
const cors = require("cors");
const authRouter = require("./routes/auth/auth-routes");

const adminProductsRouter = require('./routes/admin/products-routes');
const shopProductsRouter = require('./routes/shop/shop-items-routes')
const shopAddressRouter = require("./routes/shop/address-routes");
const shopOrderRouter = require("./routes/shop/order-routes");
const shopCartRouter = require("./routes/shop/cart-routes");
const commonFeatureRouter = require('./routes/common/feature-routes');

const app = express();
const PORT = process.env.PORT || 5000;

// 1. Middleware Configuration
const allowedOrigins = [
    "http://localhost:5173",
    process.env.CLIENT_URL,
].filter(Boolean);

app.use(
    cors({
        origin: (origin, callback) => {
            if (!origin || allowedOrigins.includes(origin) || process.env.VERCEL) {
                return callback(null, true);
            }
            return callback(new Error("Not allowed by CORS"));
        },
        methods: ["GET", "POST", "PUT", "DELETE"],
        allowedHeaders: [
            "Content-Type",
            "Authorization",
            "Cache-Control",
            "Expires",
            "Pragma",
        ],
        credentials: true
    })
);

app.use(cookieParser());
app.use(express.json());

// Database connection helper (cached across Vercel serverless invocations)
let cachedDbPromise = null;
function connectToDatabase() {
    if (mongoose.connection.readyState === 1) {
        return Promise.resolve(mongoose.connection);
    }
    if (!cachedDbPromise) {
        cachedDbPromise = mongoose
            .connect(process.env.MONGO_URI, {
                serverSelectionTimeoutMS: 5000,
                family: 4,
            })
            .then((conn) => {
                console.log("Connected to MongoDB successfully!");
                return conn;
            })
            .catch((err) => {
                cachedDbPromise = null;
                throw err;
            });
    }
    return cachedDbPromise;
}

app.use(async (req, res, next) => {
    try {
        await connectToDatabase();
        next();
    } catch (err) {
        console.error("MongoDB Connection Error:", err.message);
        res.status(500).json({ success: false, message: "Database connection failed" });
    }
});

// 2. Routes
app.use("/api/auth", authRouter);
app.use("/api/admin/products", adminProductsRouter);
app.use("/api/shop/products", shopProductsRouter)

app.use("/api/shop/items", require("./routes/shop/shop-items-routes"));
app.use("/api/shop/address", shopAddressRouter);
app.use("/api/shop/order", shopOrderRouter);
app.use("/api/shop/cart", shopCartRouter);
app.use("/api/common/feature", commonFeatureRouter);

// Serve frontend static assets & start HTTP server when running outside Vercel
if (!process.env.VERCEL) {
    const fs = require('fs');
    const frontendDistPath = path.join(__dirname, '../client/dist');
    const indexHtmlPath = path.join(frontendDistPath, 'index.html');

    if (fs.existsSync(indexHtmlPath)) {
        app.use(express.static(frontendDistPath));
        app.get(/.*/, (req, res) => {
            res.sendFile(indexHtmlPath, (err) => {
                if (err && !res.headersSent) {
                    res.status(500).send("Error loading frontend: " + err.message);
                }
            });
        });
    }

    connectToDatabase()
        .then(() => {
            app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
        })
        .catch((err) => {
            console.error("MongoDB Connection Error: ", err.message);
            process.exit(1);
        });
}

module.exports = app;