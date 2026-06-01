const Product = require('../models/Product');

const getProducts = async (req, res) => {
  const { category, sortBy = 'createdAt', order = 'desc' } = req.query;
  const filter = {};

  if (category) {
    filter.category = category;
  }

  const products = await Product.find(filter).sort({ [sortBy]: order === 'asc' ? 1 : -1 });

  res.status(200).json({
    message: 'Products fetched successfully',
    count: products.length,
    products
  });
};

const getProductById = async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    return res.status(404).json({ message: 'Product not found' });
  }

  res.status(200).json({
    message: 'Product fetched successfully',
    product
  });
};

const createProduct = async (req, res) => {
  const product = await Product.create(req.body);

  res.status(201).json({
    message: 'Product created successfully',
    product
  });
};

const updateProduct = async (req, res) => {
  const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true
  });

  if (!product) {
    return res.status(404).json({ message: 'Product not found' });
  }

  res.status(200).json({
    message: 'Product updated successfully',
    product
  });
};

const deleteProduct = async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);

  if (!product) {
    return res.status(404).json({ message: 'Product not found' });
  }

  res.status(200).json({
    message: 'Product deleted successfully'
  });
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct
};
