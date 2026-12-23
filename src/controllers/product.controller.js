const mongoose = require('mongoose');
const Product = require('../models/product.model.js');

const isValidId = (id) =>mongoose.Types.ObjectId.isValid(id);

exports.createProduct = async (req,res,next) => {
    try {
        const product = await Product.create(req.body);
        res.status(201).json({success:true, data: product});
    } catch (error) {
        next(err);
    }
};


// GET
exports.getProducts = async (req,res,next)=>{
    try {
        const {
      q,
      category,
      brand,
      status,
      minPrice,
      maxPrice,
      sort = "-createdAt",
      page = 1,
      limit = 10
    } = req.query;

    const filter = { isDeleted: false };

    if (category) filter.category = category;
    if (brand) filter.brand = brand;
    if (status) filter.status = status;

    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.price = {};
      if (minPrice !== undefined) filter.price.$gte = Number(minPrice);
      if (maxPrice !== undefined) filter.price.$lte = Number(maxPrice);
    }

    if (q) {
      filter.$text = { $search: q };
    }

    const pageNum = Math.max(Number(page) || 1, 1);
    const limitNum = Math.min(Math.max(Number(limit) || 10, 1), 100);
    const skip = (pageNum - 1) * limitNum;

    const [items, total] = await Promise.all([
      Product.find(filter).sort(sort).skip(skip).limit(limitNum),
      Product.countDocuments(filter)
    ]);

    res.json({
      success: true,
      meta: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum)
      },
      data: items
    });
    } catch (error) {
        next(err);
    }
};


// GET:ID
exports.getProductById = async (req, res, next) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid product ID" });
    }

    const product = await Product.findOne({ _id: req.params.id, isDeleted: false });
    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    res.json({ success: true, data: product });
  } catch (err) {
    next(err);
  }
};

// PUT
exports.updateProduct = async (req, res, next) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid product ID" });
    }

    // Prevent accidental un-deleting via standard PUT unless explicitly intended
    const updates = { ...req.body };
    delete updates.isDeleted;

    const product = await Product.findOneAndUpdate(
      { _id: req.params.id, isDeleted: false },
      updates,
      { new: true, runValidators: true }
    );

    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    res.json({ success: true, data: product });
  } catch (err) {
    next(err);
  }
};

// DELETE
exports.deleteProduct = async (req, res, next) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid product ID" });
    }

    const product = await Product.findOneAndUpdate(
      { _id: req.params.id, isDeleted: false },
      { isDeleted: true, status: "archived" },
      { new: true }
    );

    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    res.json({ success: true, message: "Product soft deleted", data: product });
  } catch (err) {
    next(err);
  }
};