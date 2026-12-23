const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const productRoutes = require("./routes/product.routes");
const errorHandler = require("./middleware/error.middleware");

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

app.get("/health", (req, res) => res.json({ status: "ok" }));
app.use("/api/v1/products", productRoutes);

app.use(errorHandler);

module.exports = app;