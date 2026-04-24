const User = require('../models/User');
const Post = require('../models/Post');
const Category = require('../models/Category');

// Admin Dashboard Overview
exports.getDashboard = async (req, res) => {
    try {
        const userCount = await User.countDocuments();
        const adminCount = await User.countDocuments({ role: 'admin' });
        const posts = await Post.find();
        const postCount = posts.length;
        const categories = await Category.find();
        const categoryCount = categories.length;

        let totalComments = 0;
        let totalLikes = 0;

        posts.forEach(p => {
            totalComments += countAllComments(p.comments);
            totalLikes += p.likedBy ? p.likedBy.length : 0;
        });

        const recentUsers = await User.find().sort({ createdAt: -1 }).limit(5);
        const recentPosts = await Post.find().sort({ createdAt: -1 }).limit(5);

        res.render('admin/dashboard', {
            userCount,
            adminCount,
            postCount,
            categoryCount,
            totalComments,
            totalLikes,
            recentUsers,
            recentPosts,
            layout: 'admin/layout'
        });
    } catch (err) {
        console.error(err);
        res.redirect('/');
    }
};

// Manage Categories
exports.getCategories = async (req, res) => {
    try {
        const categories = await Category.find().sort({ name: 1 });
        res.render('admin/categories', { categories, layout: 'admin/layout', active: 'categories' });
    } catch (err) {
        res.redirect('/admin/dashboard');
    }
};

exports.postCategory = async (req, res) => {
    try {
        await Category.create({ name: req.body.name });
        res.redirect('/admin/categories');
    } catch (err) {
        res.redirect('/admin/categories');
    }
};

exports.deleteCategory = async (req, res) => {
    try {
        await Category.findByIdAndDelete(req.params.id);
        res.redirect('/admin/categories');
    } catch (err) {
        res.redirect('/admin/categories');
    }
};

// Toggle Post Status (Hide/Publish)
exports.togglePostStatus = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);
        post.status = post.status === 'published' ? 'hidden' : 'published';
        await post.save();
        res.redirect('/admin/posts');
    } catch (err) {
        res.redirect('/admin/posts');
    }
};

// Manage Users
exports.getUsers = async (req, res) => {
    try {
        const users = await User.find().sort({ createdAt: -1 }).lean();
        
        // Add post count to each user
        for (let user of users) {
            user.postCount = await Post.countDocuments({ authorId: user._id });
        }

        res.render('admin/users', { users, layout: 'admin/layout' });
    } catch (err) {
        console.error(err);
        res.redirect('/admin/dashboard');
    }
};

// Toggle User Role
exports.updateUserRole = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (user.email === 'faithinator.faithanic@gmail.com') {
            return res.redirect('/admin/users'); // Prevent demoting super admin
        }
        user.role = user.role === 'admin' ? 'user' : 'admin';
        await user.save();
        res.redirect('/admin/users');
    } catch (err) {
        res.redirect('/admin/users');
    }
};

// Delete User
exports.deleteUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (user.email === 'faithinator.faithanic@gmail.com') {
            return res.redirect('/admin/users'); // Prevent deleting super admin
        }
        await User.findByIdAndDelete(req.params.id);
        res.redirect('/admin/users');
    } catch (err) {
        res.redirect('/admin/users');
    }
};

// Manage Posts
exports.getPosts = async (req, res) => {
    try {
        const posts = await Post.find().sort({ createdAt: -1 });
        res.render('admin/posts', { posts, layout: 'admin/layout' });
    } catch (err) {
        res.redirect('/admin/dashboard');
    }
};

// Delete Post (Admin)
exports.deletePost = async (req, res) => {
    try {
        await Post.findByIdAndDelete(req.params.id);
        res.redirect('/admin/posts');
    } catch (err) {
        res.redirect('/admin/posts');
    }
};
