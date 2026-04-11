const Category = require('../models/Category');

// @desc Get all approved categories (public)
const getCategories = async (req, res) => {
    try {
        const categories = await Category.find({ status: 'approved' });
        res.json(categories);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc Request a new category (authenticated user)
const requestCategory = async (req, res) => {
    const { name } = req.body;
    if (!name) return res.status(400).json({ message: 'name is required' });
    try {
        const category = await Category.create({
            name,
            status: 'pending',
            createdBy: req.user._id,
        });
        res.status(201).json(category);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc Add a category directly (admin)
const addCategory = async (req, res) => {
    const { name, status } = req.body;
    if (!name) return res.status(400).json({ message: 'name is required' });
    try {
        const category = await Category.create({
            name,
            status: status || 'approved',
            createdBy: req.user._id,
        });
        res.status(201).json(category);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc Update a category (admin)
const updateCategory = async (req, res) => {
    try {
        const category = await Category.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true }
        );
        if (!category) return res.status(404).json({ message: 'Category not found' });
        res.json(category);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc Delete a category (admin)
const deleteCategory = async (req, res) => {
    try {
        const category = await Category.findByIdAndDelete(req.params.id);
        if (!category) return res.status(404).json({ message: 'Category not found' });
        res.json({ message: 'Category removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getCategories, requestCategory, addCategory, updateCategory, deleteCategory };
