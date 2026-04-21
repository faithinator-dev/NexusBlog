const Post = require('../models/Post');

// Middleware to check if user is logged in
exports.isLoggedIn = (req, res, next) => {
    if (req.session.user) {
        return next();
    }
    res.redirect('/login');
};

// Middleware to check if user is the author of a post
exports.isAuthor = async (req, res, next) => {
    try {
        const post = await Post.findById(req.params.id);
        if (post && post.authorId.toString() === req.session.user.id.toString()) {
            return next();
        }
        res.redirect('/');
    } catch (err) {
        res.redirect('/');
    }
};
