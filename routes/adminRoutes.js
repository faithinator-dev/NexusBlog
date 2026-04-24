const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { isAdmin } = require('../middleware/adminAuth');
const { isLoggedIn } = require('../middleware/auth');

// All admin routes require login and admin role
router.use(isLoggedIn, isAdmin);

router.get('/', (req, res) => res.redirect('/admin/dashboard'));
router.get('/dashboard', adminController.getDashboard);
router.get('/users', adminController.getUsers);
router.put('/users/:id/role', adminController.updateUserRole);
router.delete('/users/:id', adminController.deleteUser);
router.get('/posts', adminController.getPosts);
router.put('/posts/:id/status', adminController.togglePostStatus);
router.delete('/posts/:id', adminController.deletePost);

router.get('/categories', adminController.getCategories);
router.post('/categories', adminController.postCategory);
router.delete('/categories/:id', adminController.deleteCategory);

module.exports = router;
