const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { isLoggedIn } = require('../middleware/auth');

const { upload } = require('../utils/cloudinary');

router.get('/signup', authController.getSignup);
router.post('/signup', authController.postSignup);
router.get('/login', authController.getLogin);
router.post('/login', authController.postLogin);
router.get('/logout', authController.logout);

router.get('/profile', isLoggedIn, authController.getProfile);
router.post('/profile', isLoggedIn, upload.single('avatar'), authController.updateProfile);

module.exports = router;
