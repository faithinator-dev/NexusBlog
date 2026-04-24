const bcrypt = require('bcryptjs');
const User = require('../models/User');
const sendEmail = require('../utils/mailer');

// GET Signup Page
exports.getSignup = (req, res) => {
    res.render('signup');
};

// POST Signup
exports.postSignup = async (req, res) => {
    try {
        const { username, email, password } = req.body;
        
        // Check if user exists
        const existingUser = await User.findOne({ $or: [{ username }, { email }] });
        if (existingUser) {
            return res.render('signup', { error: 'Username or Email already exists' });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 12);
        
        // Auto-assign admin role for super admin email
        const role = email === 'faithinator.faithanic@gmail.com' ? 'admin' : 'user';
        
        const newUser = new User({
            username,
            email,
            password: hashedPassword,
            role
        });
        
        await newUser.save();

        // Send Welcome Email
        sendEmail(
            email, 
            'Welcome to Nexus Blog!', 
            `<h1>Welcome, ${username}!</h1><p>We are excited to have you in our community.</p>`
        );

        res.redirect('/login');
    } catch (err) {
        console.error(err);
        res.render('signup', { error: 'Something went wrong. Try again.' });
    }
};

// GET Login Page
exports.getLogin = (req, res) => {
    res.render('login');
};

// POST Login
exports.postLogin = async (req, res) => {
    try {
        const { username, password } = req.body;
        const user = await User.findOne({ username });

        if (!user) {
            return res.render('login', { error: 'Invalid username or password' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.render('login', { error: 'Invalid username or password' });
        }

        // Auto-assign admin role for super admin email if not already set
        if (user.email === 'faithinator.faithanic@gmail.com' && user.role !== 'admin') {
            user.role = 'admin';
            await user.save();
        }

        // Set session
        req.session.user = {
            id: user._id,
            username: user.username,
            role: user.role
        };

        res.redirect('/');
    } catch (err) {
        console.error(err);
        res.render('login', { error: 'Login failed. Try again.' });
    }
};

// Logout
exports.logout = (req, res) => {
    req.session.destroy(() => {
        res.redirect('/');
    });
};

// GET Profile Edit Page
exports.getProfile = async (req, res) => {
    try {
        const user = await User.findById(req.session.user.id);
        res.render('profile', { profileUser: user, posts: [], editMode: true });
    } catch (err) {
        res.redirect('/dashboard');
    }
};

// POST Update Profile
exports.updateProfile = async (req, res) => {
    try {
        const { username, email, bio, password } = req.body;
        const user = await User.findById(req.session.user.id);
        
        user.username = username;
        user.email = email;
        user.bio = bio;
        
        if (req.file) {
            user.avatarUrl = req.file.path; // Cloudinary URL
        }

        if (password && password.trim() !== "") {
            user.password = await bcrypt.hash(password, 12);
        }

        await user.save();

        // Update session
        req.session.user.username = user.username;
        
        res.redirect(`/profile/${user.username}`);
    } catch (err) {
        console.error(err);
        const user = await User.findById(req.session.user.id);
        res.render('profile', { profileUser: user, posts: [], editMode: true, error: 'Update failed. Username or email might be taken.' });
    }
};
