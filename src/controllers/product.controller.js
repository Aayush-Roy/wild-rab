import Product from '../models/Product.js';

// @desc    Create a product
// @route   POST /api/products
// @access  Admin
const createProduct = async (req, res) => {
  try {
    const product = new Product(req.body);
    await product.save();
    res.status(201).json(product);
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: error.message, errors: error.errors });
    }
    if (error.code === 11000) { // Duplicate key error for SKU
      const field = Object.keys(error.keyValue)[0];
      return res.status(400).json({ message: `Duplicate ${field}: ${error.keyValue[field]} already exists.` });
    }
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all products
// @route   GET /api/products
// @access  Public
const getAllProducts = async (req, res) => {
  try {
    const pageSize = parseInt(req.query.pageSize) || 10;
    const page = parseInt(req.query.pageNumber) || 1;
    const category = req.query.category;
    const colorName = req.query.color;
    const size = req.query.size;
    const search = req.query.search;

    let query = { isActive: true };

    if (category) {
      query.category = category;
    }

    if (colorName) {
      query['variants.color.name'] = { $regex: colorName, $options: 'i' };
    }

    if (size) {
      query['variants.sizes.size'] = size;
      query['variants.sizes.stock'] = { $gt: 0 }; // Only show sizes with stock > 0
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { brand: { $regex: search, $options: 'i' } },
      ];
    }

    const count = await Product.countDocuments(query);
    const products = await Product.find(query)
      .limit(pageSize)
      .skip(pageSize * (page - 1));

    res.json({ products, page, pages: Math.ceil(count / pageSize), total: count });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single product by ID
// @route   GET /api/products/:id
// @access  Public
const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (product && product.isActive) {
      res.json(product);
    } else if (product && !product.isActive && req.user && req.user.role === 'admin') {
      // Allow admin to view inactive products
      res.json(product);
    }
    else {
      res.status(404).json({ message: 'Product not found or is inactive' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update a product
// @route   PUT /api/products/:id
// @access  Admin
const updateProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Handle updates to top-level fields
    if (req.body.name) product.name = req.body.name;
    if (req.body.category) product.category = req.body.category;
    if (req.body.description) product.description = req.body.description;
    if (req.body.brand) product.brand = req.body.brand;
    if (req.body.sizeChart) product.sizeChart = req.body.sizeChart;
    if (typeof req.body.isActive === 'boolean') product.isActive = req.body.isActive;

    // Handle variant updates
    if (req.body.variants) {
      // Basic validation for stock not going negative during update
      for (const newVariant of req.body.variants) {
        for (const newSize of newVariant.sizes) {
          if (newSize.stock < 0) {
            return res.status(400).json({ message: `Stock for SKU ${newSize.sku} cannot be negative.` });
          }
        }
      }
      product.variants = req.body.variants;
    }

    await product.save();
    res.json(product);
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: error.message, errors: error.errors });
    }
    if (error.code === 11000) { // Duplicate key error for SKU
      const field = Object.keys(error.keyValue)[0];
      return res.status(400).json({ message: `Duplicate ${field}: ${error.keyValue[field]} already exists.` });
    }
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a product
// @route   DELETE /api/products/:id
// @access  Admin
const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    res.json({ message: 'Product removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export {
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  deleteProduct,
};