const Product = require('../models/productModel');

// Get all products (public)
const getProducts = async (req, res) => {
    try {
        const products = await Product.find({});
        res.json(products);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}

// Get products owned by the logged-in admin
const getMyProducts = async (req, res) => {
    try {
        const products = await Product.find({ owner: req.user._id });
        res.json(products);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}

// Create product (admin only)
const createProduct = async (req, res) => {
    try {
        const { name, description, price, image, category, stockCount } = req.body;
        const product = await Product.create({
            name,
            description,
            price,
            image,
            category,
            stockCount,
            owner: req.user._id
        });

        res.status(201).json(product);
    } catch (error) {
        console.error('Product creation error:', error);
        res.status(500).json({ message: error.message });
    }
}

// Update product (admin only - owner only)
const updateProduct = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product) return res.status(404).json({ message: 'Product not found' });
        if (product.owner.toString() !== req.user._id.toString())
            return res.status(403).json({ message: 'Not authorized to edit this product' });

        const { name, description, price, image, category, stockCount } = req.body;
        const updates = { name, description, price, image, category, stockCount };
        Object.keys(updates).forEach((key) => updates[key] === undefined && delete updates[key]);

        const updated = await Product.findByIdAndUpdate(req.params.id, updates, { new: true });
        res.json(updated);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}

// Delete product (admin only - owner only)
const deleteProduct = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product) return res.status(404).json({ message: 'Product not found' });
        if (product.owner.toString() !== req.user._id.toString())
            return res.status(403).json({ message: 'Not authorized to delete this product' });
        await Product.findByIdAndDelete(req.params.id);
        res.json({ message: 'Product deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}

module.exports = { getProducts, getMyProducts, createProduct, updateProduct, deleteProduct };