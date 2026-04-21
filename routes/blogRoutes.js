const express = require('express');
const router = express.Router();
const blogController = require('../controllers/blogController');
const { isLoggedIn, isAuthor } = require('../middleware/auth');

router.get('/', blogController.getHome);
router.get('/posts/new', isLoggedIn, blogController.getNewPost);
router.post('/posts', isLoggedIn, blogController.postNewPost);
router.get('/posts/:id', blogController.getPost);
router.get('/posts/:id/edit', isLoggedIn, isAuthor, blogController.getEditPost);
router.put('/posts/:id', isLoggedIn, isAuthor, blogController.putEditPost);
router.delete('/posts/:id', isLoggedIn, isAuthor, blogController.deletePost);
router.post('/posts/:id/like', isLoggedIn, blogController.postLike);
router.post('/posts/:id/comment', isLoggedIn, blogController.postComment);
router.post('/posts/:postId/comments/:commentId/reply', isLoggedIn, blogController.postReply);
router.get('/dashboard', isLoggedIn, blogController.getDashboard);

module.exports = router;
