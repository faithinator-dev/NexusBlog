const express = require('express');
const router = express.Router();
const blogController = require('../controllers/blogController');
const { isLoggedIn, isAuthor } = require('../middleware/auth');

const { upload } = require('../utils/cloudinary');

router.get('/', blogController.getHome);
router.get('/search', blogController.searchPosts);
router.get('/posts/new', isLoggedIn, blogController.getNewPost);
router.post('/posts', isLoggedIn, upload.single('featuredImage'), blogController.postNewPost);
router.get('/posts/:slug', blogController.getPost);
router.get('/posts/:slug/edit', isLoggedIn, isAuthor, blogController.getEditPost);
router.put('/posts/:slug', isLoggedIn, isAuthor, upload.single('featuredImage'), blogController.putEditPost);
router.delete('/posts/:slug', isLoggedIn, isAuthor, blogController.deletePost);
router.post('/posts/:id/like', isLoggedIn, blogController.postLike);
router.post('/posts/:id/comment', isLoggedIn, blogController.postComment);
router.post('/posts/:postId/comments/:commentId/reply', isLoggedIn, blogController.postReply);
router.get('/dashboard', isLoggedIn, blogController.getDashboard);
router.get('/profile/:username', blogController.getProfile);

module.exports = router;
