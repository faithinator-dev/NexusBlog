const Post = require('../models/Post');
const User = require('../models/User');
const sendEmail = require('../utils/mailer');

// Home Page
exports.getHome = async (req, res) => {
    try {
        const posts = await Post.find().sort({ createdAt: -1 });
        res.render('index', { posts });
    } catch (err) {
        res.render('index', { posts: [], error: 'Could not load posts' });
    }
};

// Single Post Page
exports.getPost = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);
        if (!post) return res.redirect('/');
        
        // Find usernames of those who liked
        const likers = await User.find({ _id: { $in: post.likedBy } });
        const likerUsernames = likers.map(u => u.username);

        res.render('show', { post, likerUsernames });
    } catch (err) {
        res.redirect('/');
    }
};

// New Post Form
exports.getNewPost = (req, res) => {
    res.render('new');
};

// Create Post
exports.postNewPost = async (req, res) => {
    try {
        const { title, content } = req.body;
        const author = await User.findById(req.session.user.id);
        
        const newPost = new Post({
            title,
            content,
            authorId: req.session.user.id,
            authorName: req.session.user.username,
            authorEmail: author ? author.email : null
        });

        await newPost.save();
        res.redirect('/');
    } catch (err) {
        res.redirect('/posts/new');
    }
};

// Edit Post Form
exports.getEditPost = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);
        if (!post) return res.redirect('/');
        res.render('edit', { post });
    } catch (err) {
        res.redirect('/');
    }
};

// Update Post
exports.putEditPost = async (req, res) => {
    try {
        await Post.findByIdAndUpdate(req.params.id, {
            title: req.body.title,
            content: req.body.content
        });
        res.redirect(`/posts/${req.params.id}`);
    } catch (err) {
        res.redirect('/');
    }
};

// Delete Post
exports.deletePost = async (req, res) => {
    try {
        await Post.findByIdAndDelete(req.params.id);
        res.redirect('/dashboard');
    } catch (err) {
        res.redirect('/dashboard');
    }
};

// Like/Unlike Toggle
exports.postLike = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);
        const userId = req.session.user.id;
        
        const index = post.likedBy.indexOf(userId);
        if (index === -1) {
            post.likedBy.push(userId);
        } else {
            post.likedBy.splice(index, 1);
        }
        
        await post.save();
        res.redirect(`/posts/${req.params.id}`);
    } catch (err) {
        res.redirect(`/posts/${req.params.id}`);
    }
};

// Add Comment
exports.postComment = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);
        post.comments.push({
            username: req.session.user.username,
            text: req.body.text
        });

        await post.save();

        if (post.authorEmail) {
            sendEmail(
                post.authorEmail,
                'New Comment on Nexus Blog',
                `<h3>Hi ${post.authorName},</h3><p>${req.session.user.username} just commented on: "<strong>${post.title}</strong>"</p>`
            );
        }
        res.redirect(`/posts/${req.params.id}`);
    } catch (err) {
        res.redirect(`/posts/${req.params.id}`);
    }
};

// Recursive helper for Nested Replies in Mongoose
const addReplyRecursive = (comments, targetId, newReply) => {
    for (let comment of comments) {
        if (comment._id.toString() === targetId) {
            comment.replies.push(newReply);
            return true;
        }
        if (comment.replies && comment.replies.length > 0) {
            if (addReplyRecursive(comment.replies, targetId, newReply)) return true;
        }
    }
    return false;
};

// Add Reply
exports.postReply = async (req, res) => {
    try {
        const post = await Post.findById(req.params.postId);
        const newReply = {
            username: req.session.user.username,
            text: req.body.text
        };

        addReplyRecursive(post.comments, req.params.commentId, newReply);
        
        await post.save();
        res.redirect(`/posts/${req.params.postId}`);
    } catch (err) {
        console.error(err);
        res.redirect(`/posts/${req.params.postId}`);
    }
};

// User Dashboard
exports.getDashboard = async (req, res) => {
    try {
        const posts = await Post.find({ authorId: req.session.user.id }).sort({ createdAt: -1 });
        res.render('dashboard', { posts });
    } catch (err) {
        res.redirect('/');
    }
};
