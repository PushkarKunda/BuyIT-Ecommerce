// Checks route protection with stubbed models; never touches a database.
process.env.JWT_SECRET = "test-only-secret";
const assert = require("node:assert");
const express = require("express");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const Product = require("../models/Product");
const Order = require("../models/Order");
const Address = require("../models/Address");

const ME = "64b000000000000000000001";
const OTHER = "64b000000000000000000002";

const app = express();
app.use(require("cookie-parser")(), express.json());
app.use("/auth", require("../routes/auth/auth-routes"));
app.use("/admin", require("../routes/admin/products-routes"));
app.use("/feature", require("../routes/common/feature-routes"));
app.use("/cart", require("../routes/shop/cart-routes"));
app.use("/order", require("../routes/shop/order-routes"));
app.use("/address", require("../routes/shop/address-routes"));

const sign = (role, secret = process.env.JWT_SECRET, opts) => jwt.sign({ id: ME, role }, secret, opts);

const server = app.listen(0, async () => {
  const base = `http://localhost:${server.address().port}`;
  const call = (method, path, token, body) =>
    fetch(base + path, {
      method,
      headers: { "Content-Type": "application/json", ...(token && { Cookie: `token=${token}` }) },
      body: body && JSON.stringify(body),
    });
  const expect = async (status, ...args) =>
    assert.strictEqual((await call(...args)).status, status, `${args[0]} ${args[1]} should be ${status}`);

  try {
    const adminOnly = [
      ["GET", "/admin/get"], ["POST", "/admin/add"], ["POST", "/admin/upload-image"],
      ["PUT", `/admin/edit/${ME}`], ["DELETE", `/admin/delete/${ME}`], ["POST", "/feature/add"],
    ];
    const userOnly = [
      ["GET", `/cart/get/${ME}`], ["POST", "/cart/add"], ["GET", `/order/list/${ME}`],
      ["GET", `/order/details/${ME}`], ["POST", "/order/create-cod"], ["GET", `/address/get/${ME}`],
    ];
    for (const [method, path] of [...adminOnly, ...userOnly]) {
      await expect(401, method, path);
      await expect(401, method, path, sign("admin", "CLIENT_SECRET_KEY")); // the old public secret
      await expect(401, method, path, sign("admin", "", { algorithm: "none" }));
      await expect(401, method, path, sign("admin", undefined, { expiresIn: -1 }));
    }
    for (const [method, path] of adminOnly) await expect(403, method, path, sign("user"));
    for (const path of ["/cart/get/", "/order/list/", "/address/get/"])
      await expect(403, "GET", path + OTHER, sign("user"));

    // A missing secret must lock everyone out
    const good = sign("admin");
    delete process.env.JWT_SECRET;
    await expect(401, "GET", "/admin/get", good);
    process.env.JWT_SECRET = "test-only-secret";

    // Real login still leads to working admin access
    Product.find = async () => [];
    User.findOne = async () => ({
      _id: ME, id: ME, role: "admin", email: "a@b.c", userName: "a", password: bcrypt.hashSync("pw", 4),
    });
    const login = await call("POST", "/auth/login", null, { email: "a@b.c", password: "pw" });
    const token = login.headers.get("set-cookie").match(/token=([^;]+)/)[1];
    await expect(200, "GET", "/admin/get", token);
    await expect(200, "GET", "/auth/auth-middleware", token);

    // Users reach their own data, and a spoofed body userId is overwritten
    Address.find = async () => [];
    await expect(200, "GET", `/address/get/${ME}`, sign("user"));
    Address.prototype.save = async function () {};
    const saved = await call("POST", "/address/add", sign("user"), {
      userId: OTHER, address: "a", city: "b", pincode: "c", phone: "d", notes: "e",
    });
    assert.strictEqual((await saved.json()).data.userId, ME);
    let filter;
    Order.findOne = async (query) => { filter = query; return null; };
    await expect(404, "GET", `/order/details/${OTHER}`, sign("user"));
    assert.strictEqual(filter.userId, ME);

    console.log("auth checks passed");
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  } finally {
    server.close();
    server.closeAllConnections();
  }
});
