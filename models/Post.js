const mongoose = require('mongoose');
const slugify = require('slugify');

const commentSchema = new mongoose.Schema();
commentSchema.add({
    username: { type: String, required: true },
    text: { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
    replies: [commentSchema] // Recursive structure for nested replies
});

const postSchema = new mongoose.Schema({
    title: { type: String, required: true },
    slug: { type: String, unique: true },
    content: { type: String, required: true },
    featuredImage: { type: String }, // For Cloudinary requirement
    contentType: { type: String, enum: ['markdown', 'html'], default: 'markdown' },
    authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    authorName: { type: String, required: true },
    authorEmail: { type: String },
    categoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },
    tags: [{ type: String }],
    status: { type: String, enum: ['published', 'hidden'], default: 'published' },
    likedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    comments: [commentSchema],
    createdAt: { type: Date, default: Date.now }
});

// Middleware to generate slug before save
postSchema.pre('save', function(next) {
    if (this.isModified('title')) {
        this.slug = slugify(this.title, { lower: true, strict: true });
    }
    next();
});

// Create text index for search
postSchema.index({ title: 'text', tags: 'text' });

module.exports = mongoose.model('Post', postSchema);
