# GEMINI.md

## Project Overview
NexusBlog is a feature-rich Node.js blogging platform built according to a specific 4-part algorithm. It supports Markdown and Rich Text editing, nested comments, post liking, and full administrative moderation.

### Key Features (Algorithm Implementation)
1. **Advanced Editor:** Dual-tab editor for Markdown (rendered via `marked.js`) and Rich Text (powered by `Quill`). Supports Title, Category, and Tag metadata.
2. **Engagement Suite:** Post liking (toggle logic), recursive nested comments, and URL sharing with "Copy to Clipboard" functionality.
3. **Admin Power Portal:** 
   - Role-based access control (`user.role === 'admin'`).
   - Content Moderation: Hide/Publish toggle for posts and permanent deletion.
   - Category Management: Full CRUD for blog categories.
4. **Search Engine:** High-performance search indexing titles, tags, and authors using MongoDB text indexes and regex patterns.
5. **SEO & UX:** 
   - **Friendly URLs:** Posts use human-readable slugs (e.g., `/posts/my-awesome-story`) instead of IDs.
   - **Personal Profiles:** Dedicated user profile pages with avatars, bios, and publication history.
   - **Media:** Cloudinary-powered image uploads for post featured images and user profile pictures.

### Key Technologies
- **Backend:** Node.js, Express.js (v5.2.1)
- **Database:** MongoDB via Mongoose (v9.5.0) with Text Indexing.
- **Frontend Assets:** Bootstrap 5, Bootstrap Icons, Quill (Rich Text), Marked.js (Markdown).
- **Email:** `nodemailer` for comment notifications.

### Architecture
The project follows a standard Model-View-Controller (MVC) pattern:
- **`index.js`**: Application entry point, configures middleware (sessions, static files, view engine), and connects to MongoDB.
- **`models/`**: Defines data structures for `User` and `Post`. The `Post` model includes a recursive `commentSchema` for infinite nesting of replies.
- **`controllers/`**: Contains the business logic for authentication, blog operations, and administrative tasks.
- **`routes/`**: Maps URLs to controller functions.
- **`views/`**: Contains EJS templates, organized by feature (auth, blog, admin) and reusable partials.
- **`middleware/`**: Custom logic for authentication (`isLoggedIn`) and authorization (`isAuthor`, `adminAuth`).
- **`utils/`**: Utility modules like `mailer.js` for sending emails.

---

## Building and Running

### Prerequisites
- Node.js installed.
- A running MongoDB instance (Local or Atlas).

### Setup
1. Clone the repository and install dependencies:
   ```bash
   npm install
   ```
2. Create a `.env` file in the root directory with the following variables:
   ```env
   MONGODB_URI=your_mongodb_connection_string
   SESSION_SECRET=your_secret_key
   PORT=3000
   EMAIL_USER=your_email@gmail.com
   EMAIL_PASS=your_app_password
   ```

### Execution
- **Production:** `npm start`
- **Development:** `npm run dev` (uses `nodemon` for auto-reloading)

---

## Development Conventions

### Coding Style
- **Modules:** Uses CommonJS (`require` and `module.exports`).
- **Asynchronous Code:** Prefers `async/await` over callbacks or raw promises for database interactions.
- **Error Handling:** Controllers use `try/catch` blocks to handle operational errors, often redirecting or rendering error states to the UI.

### Authorization & Security
- **Middleware:** Routes requiring authentication must use the `isLoggedIn` middleware.
- **Ownership:** Routes that modify data (edit/delete) must use the `isAuthor` middleware to ensure users can only modify their own content.
- **Passwords:** Always hashed using `bcryptjs` before storage.

### Templating Patterns
- **Partials:** Common UI elements (navbar, footer, headers) are located in `views/partials/` and `views/admin/`.
- **Global Context:** The logged-in user's state is globally available in templates via `res.locals.user`, set in `index.js`.
- **Method Override:** Forms use `?_method=PUT` or `?_method=DELETE` to support RESTful routing beyond simple GET/POST.

### Comments & Replies
- Nested replies are handled recursively both in the Mongoose schema (`models/Post.js`) and in the controller logic (`controllers/blogController.js`).
