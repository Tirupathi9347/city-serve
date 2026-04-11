const express = require('express');
const router = express.Router();
const { getCategories, requestCategory, addCategory, updateCategory, deleteCategory } = require('../controllers/categoryController');
const { protect, admin } = require('../middleware/authMiddleware');

router.get('/', getCategories);
router.post('/request', protect, requestCategory);
router.post('/', protect, admin, addCategory);
router.route('/:id')
    .put(protect, admin, updateCategory)
    .delete(protect, admin, deleteCategory);

module.exports = router;
