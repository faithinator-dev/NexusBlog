const User = require('../models/User');
const Post = require('../models/Post');

// Admin Dashboard Overview
exports.getDashboard = async (req, res) => {
    try {
        const userCount = await User.countDocuments();
        const postCount = await Post.countDocuments();
        const recentUsers = await User.find().sort({ createdAt: -1 }).limit(5);
        const recentPosts = await Post.find().sort({ createdAt: -1 }).limit(5);

        res.render('admin/dashboard', {
            userCount,
            postCount,
            recentUsers,
            recentPosts,
            layout: 'admin/layout'
        });
    } catch (err) {
        console.error(err);
        res.redirect('/');
    }
};

// Manage Users
exports.getUsers = async (req, res) => {
    try {
        const users = await User.find().sort({ createdAt: -1 });
        res.render('admin/users', { users, layout: 'admin/layout' });
    } catch (err) {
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
