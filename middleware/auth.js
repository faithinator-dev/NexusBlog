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
        const query = req.params.slug && req.params.slug.length > 20 ? { _id: req.params.slug } : { slug: req.params.slug };
        const post = await Post.findOne(query);
        if (post && post.authorId.toString() === req.session.user.id.toString()) {
            return next();
        }
        res.redirect('/');
    } catch (err) {
        res.redirect('/');
    }
};
