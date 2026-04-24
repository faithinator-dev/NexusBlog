const Post = require('../models/Post');
const User = require('../models/User');
const Category = require('../models/Category');
const sendEmail = require('../utils/mailer');

// Home Page
exports.getHome = async (req, res) => {
    try {
        const categories = await Category.find();
        const posts = await Post.find({ status: { $ne: 'hidden' } })
            .populate('categoryId')
            .sort({ createdAt: -1 });
        res.render('index', { posts, categories });
    } catch (err) {
        res.render('index', { posts: [], categories: [], error: 'Could not load posts' });
    }
};

// Search Posts
exports.searchPosts = async (req, res) => {
    try {
        const keyword = req.query.q;
        if (!keyword) return res.redirect('/');

        // 4.4.1 Search posts using text index
        const postsByText = await Post.find({ 
            $text: { $search: keyword }, 
            status: { $ne: 'hidden' } 
        }).populate('categoryId');

        // 4.4.2 Search authors (regex case-insensitive)
        const authors = await User.find({ username: { $regex: keyword, $options: "i" } });
        const authorIds = authors.map(u => u._id);

        // 4.4.3 Find posts by authors
        const postsByAuthors = await Post.find({ 
            authorId: { $in: authorIds }, 
            status: { $ne: 'hidden' } 
        }).populate('categoryId');

        // 4.5 Merge and remove duplicates
        const allResults = [...postsByText, ...postsByAuthors];
        const uniquePosts = Array.from(new Set(allResults.map(p => p._id.toString())))
            .map(id => allResults.find(p => p._id.toString() === id))
            .sort((a, b) => b.createdAt - a.createdAt);

        const categories = await Category.find();
        res.render('index', { posts: uniquePosts, keyword, categories });
    } catch (err) {
        res.redirect('/');
    }
};

// Single Post Page
exports.getPost = async (req, res) => {
    try {
        // Fallback for ID if slug not found
        const query = req.params.slug && req.params.slug.length > 20 ? { _id: req.params.slug } : { slug: req.params.slug };
        const post = await Post.findOne(query).populate('categoryId');
        if (!post) return res.redirect('/');
        
        const likers = await User.find({ _id: { $in: post.likedBy } });
        const likerUsernames = likers.map(u => u.username);

        res.render('show', { post, likerUsernames });
    } catch (err) {
        res.redirect('/');
    }
};

// New Post Form
exports.getNewPost = async (req, res) => {
    const categories = await Category.find();
    res.render('new', { categories });
};

// Create Post
exports.postNewPost = async (req, res) => {
    try {
        const { title, content, contentType, tags, categoryId } = req.body;
        
        if (!title || !content || !categoryId) {
            return res.redirect('/posts/new');
        }

        const author = await User.findById(req.session.user.id);
        const tagsArray = tags ? tags.split(',').map(t => t.trim()) : [];

        const newPost = new Post({
            title,
            content,
            contentType: contentType || 'markdown',
            featuredImage: req.file ? req.file.path : null, // Cloudinary URL
            authorId: req.session.user.id,
            authorName: req.session.user.username,
            authorEmail: author ? author.email : null,
            categoryId,
            tags: tagsArray,
            status: 'published'
        });

        await newPost.save();
        res.redirect(`/posts/${newPost.slug}`);
    } catch (err) {
        console.error(err);
        res.redirect('/posts/new');
    }
};

// Edit Post Form
exports.getEditPost = async (req, res) => {
    try {
        const query = req.params.slug && req.params.slug.length > 20 ? { _id: req.params.slug } : { slug: req.params.slug };
        const post = await Post.findOne(query);
        if (!post) return res.redirect('/');
        res.render('edit', { post });
    } catch (err) {
        res.redirect('/');
    }
};

// Update Post
exports.putEditPost = async (req, res) => {
    try {
        const updateData = {
            title: req.body.title,
            content: req.body.content
        };
        if (req.file) updateData.featuredImage = req.file.path;

        const query = req.params.slug && req.params.slug.length > 20 ? { _id: req.params.slug } : { slug: req.params.slug };
        const post = await Post.findOneAndUpdate(query, updateData, { new: true });
        res.redirect(`/posts/${post.slug}`);
    } catch (err) {
        res.redirect('/');
    }
};

// Delete Post
exports.deletePost = async (req, res) => {
    try {
        const query = req.params.slug && req.params.slug.length > 20 ? { _id: req.params.slug } : { slug: req.params.slug };
        await Post.findOneAndDelete(query);
        res.redirect('/dashboard');
    } catch (err) {
        res.redirect('/dashboard');
    }
};

// User Profile View
exports.getProfile = async (req, res) => {
    try {
        const profileUser = await User.findOne({ username: req.params.username });
        if (!profileUser) return res.redirect('/');
        
        const posts = await Post.find({ authorId: profileUser._id, status: 'published' }).sort({ createdAt: -1 });
        res.render('profile', { profileUser, posts });
    } catch (err) {
        res.redirect('/');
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
