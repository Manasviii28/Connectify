const dns = require("dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);

const express = require("express");
const app = express();
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const cookieparser = require("cookie-parser");
const multer = require("multer");
const { storage } = require("./config/cloudinary");

const userModel = require("./models/user");
const postModel = require("./models/post");
const { sendResetPasswordEmail } = require("./config/mail");
require("dotenv").config();

const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || "shhh";

// Set View Engine
app.set("view engine", "ejs");

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieparser());
app.use(express.static(path.join(__dirname, "public")));



// Multer Storage Configuration
const upload = multer({
    storage: storage,
    limits: { fileSize: 10 * 1024 * 1024 },
    fileFilter: function (req, file, cb) {
        const filetypes = /jpeg|jpg|png|gif|webp|bmp|svg|avif/;
        const extname = filetypes.test(
            path.extname(file.originalname).toLowerCase()
        );
        const mimetype = filetypes.test(file.mimetype) || (file.mimetype && file.mimetype.startsWith("image/"));

        if (mimetype || extname) {
            return cb(null, true);
        } else {
            cb(new Error("Only image files (jpeg, jpg, png, gif, webp, etc.) are allowed"));
        }
    }
});

// Helper to extract web-accessible Image URL (Cloudinary or local storage)
function getImageUrl(file) {
    if (!file) return "";
    if (file.path && (file.path.startsWith("http://") || file.path.startsWith("https://"))) {
        return file.path;
    }
    if (file.secure_url) {
        return file.secure_url;
    }
    return "/images/uploads/" + file.filename;
}



// Flash message locals middleware
app.use((req, res, next) => {
    res.locals.error = req.query.error || null;
    res.locals.success = req.query.success || null;
    res.locals.token = req.cookies.token || null;
    next();
});

// Database Connection
const db = require("./config/db");
db();

// Authentication Guard Middleware
async function isloggedin(req, res, next) {
    const token = req.cookies.token;
    if (!token) {
        return res.redirect("/login?error=Please log in to continue");
    }
    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = decoded;
        const user = await userModel.findById(decoded.userid);
        if (!user) {
            res.cookie("token", "");
            return res.redirect("/login?error=User account not found");
        }
        res.locals.currentUser = user;
        next();
    } catch (err) {
        res.cookie("token", "");
        return res.redirect("/login?error=Session expired. Please log in again");
    }
}

// Redirect logged-in users away from auth pages
function isLoggedOut(req, res, next) {
    const token = req.cookies.token;
    if (!token) return next();
    try {
        jwt.verify(token, JWT_SECRET);
        return res.redirect("/feed");
    } catch (err) {
        return next();
    }
}

// --- ROUTES ---

// 1. Landing / Signup Page
app.get("/", isLoggedOut, (req, res) => {
    res.render("index");
});

app.post("/signup", isLoggedOut, async (req, res) => {
    try {
        let { email, name, password, age } = req.body;
        if (!email || !name || !password) {
            return res.redirect("/?error=Please fill in all required fields");
        }
        
        let existingUser = await userModel.findOne({ email: email.toLowerCase() });
        if (existingUser) {
            return res.redirect("/?error=An account with this email already exists");
        }

        const salt = await bcrypt.genSalt(10);
        const hash = await bcrypt.hash(password, salt);

        let user = await userModel.create({
            name,
            email: email.toLowerCase(),
            age: age ? Number(age) : undefined,
            password: hash
        });

        let token = jwt.sign({ userid: user._id }, JWT_SECRET, { expiresIn: "7d" });
        res.cookie("token", token);
        res.redirect("/feed?success=Welcome to Connectify! Your account has been created.");
    } catch (err) {
        console.error("Signup error:", err);
        res.redirect("/?error=Something went wrong during registration");
    }
});

// 2. Login Page
app.get("/login", isLoggedOut, (req, res) => {
    res.render("login");
});

app.post("/login", isLoggedOut, async (req, res) => {
    try {
        let { email, password } = req.body;
        if (!email || !password) {
            return res.redirect("/login?error=Please enter email and password");
        }

        let user = await userModel.findOne({ email: email.toLowerCase() });
        if (!user) {
            return res.redirect("/login?error=Invalid email or password");
        }

        const match = await bcrypt.compare(password, user.password);
        if (!match) {
            return res.redirect("/login?error=Invalid email or password");
        }

        let token = jwt.sign({ userid: user._id }, JWT_SECRET, { expiresIn: "7d" });
        res.cookie("token", token);
        res.redirect("/feed?success=Welcome back, " + user.name + "!");
    } catch (err) {
        console.error("Login error:", err);
        res.redirect("/login?error=An error occurred while logging in");
    }
});

// 3. Logout
app.get("/logout", (req, res) => {
    res.cookie("token", "");
    res.redirect("/login?success=Logged out successfully");
});

// 4. Global Community Feed
app.get("/feed", isloggedin, async (req, res) => {
    try {
        const user = await userModel.findById(req.user.userid);
        const posts = await postModel.find()
            .populate("users", "name email age profilePicture")
            .sort({ createdAt: -1 });

        res.render("feed", { user, posts });
    } catch (err) {
        console.error("Feed error:", err);
        res.redirect("/profile?error=Could not load feed");
    }
});

// 5. User Profile Page
app.get("/profile", isloggedin, async (req, res) => {


    try {
        let user = await userModel.findById(req.user.userid).populate({
            path: "posts",
            options: { sort: { createdAt: -1 } }
        });
        res.render("profile", { user });
    } catch (err) {
        console.error("Profile error:", err);
        res.redirect("/feed?error=Could not load profile");
    }
});

// Update Profile Info & Profile Picture
app.post("/profile/edit", isloggedin, upload.single("profilePicture"), async (req, res) => {
    try {
        let { name, age, bio } = req.body;
        let updateData = {
            name,
            age: age ? Number(age) : undefined,
            bio
        };

        if (req.file) {
            updateData.profilePicture = getImageUrl(req.file);
        }

        await userModel.findByIdAndUpdate(req.user.userid, updateData);
        res.redirect("/profile?success=Profile updated successfully");
    } catch (err) {
        console.error("Profile update error:", err);
        res.redirect("/profile?error=" + encodeURIComponent(err.message || "Failed to update profile"));
    }
});

// 6. Create Post (Text + Optional Image)
app.post("/profile", isloggedin, upload.single("postImage"), async (req, res) => {
    console.log("BODY:", req.body);
    console.log("FILE:", req.file);
    try {
        let { content } = req.body;
        if ((!content || !content.trim()) && !req.file) {
            return res.redirect(req.get('Referrer') || "/profile?error=Post must contain text or an image");
        }

        let user = await userModel.findById(req.user.userid);
        let postData = {
            content: content ? content.trim() : "",
            users: req.user.userid
        };

        if (req.file) {
            postData.postImage = getImageUrl(req.file);
        }

        const post = await postModel.create(postData);

        user.posts.push(post._id);
        await user.save();

        const redirectUrl = req.get('Referrer') && req.get('Referrer').includes('/feed') ? '/feed' : '/profile';
        res.redirect(redirectUrl + "?success=Post published successfully!");
    } catch (err) {
        console.error("Create post error:", err);
        res.redirect("/profile?error=" + encodeURIComponent(err.message || "Failed to publish post"));
    }
});

// 7. Toggle Like on Post
app.post("/like/:id", isloggedin, async (req, res) => {
    try {
        const post = await postModel.findById(req.params.id);
        if (!post) {
            if (req.xhr || req.headers.accept.includes("json")) {
                return res.status(404).json({ error: "Post not found" });
            }
            return res.redirect("/feed?error=Post not found");
        }

        const userIdStr = req.user.userid.toString();
        const likedIndex = post.likes.findIndex(id => id.toString() === userIdStr);

        let isLiked = false;
        if (likedIndex === -1) {
            post.likes.push(req.user.userid);
            isLiked = true;
        } else {
            post.likes.splice(likedIndex, 1);
            isLiked = false;
        }

        await post.save();

        if (req.xhr || (req.headers.accept && req.headers.accept.includes("json"))) {
            return res.json({
                success: true,
                likesCount: post.likes.length,
                isLiked
            });
        }

        res.redirect(req.get('Referrer') || "/feed");
    } catch (err) {
        console.error("Like error:", err);
        if (req.xhr || (req.headers.accept && req.headers.accept.includes("json"))) {
            return res.status(500).json({ error: "Could not toggle like" });
        }
        res.redirect("/feed?error=Could not toggle like");
    }
});

// 8. Edit Post View
app.get("/edit/:id", isloggedin, async (req, res) => {
    try {
        let post = await postModel.findById(req.params.id);
        if (!post) {
            return res.redirect("/profile?error=Post not found");
        }
        
        // Ownership check
        if (post.users.toString() !== req.user.userid.toString()) {
            return res.redirect("/profile?error=Unauthorized to edit this post");
        }

        let user = await userModel.findById(req.user.userid);
        res.render("edit", { post, user });
    } catch (err) {
        console.error("Edit post fetch error:", err);
        res.redirect("/profile?error=Error fetching post");
    }
});

// 9. Update Post Handler
app.post("/update/:id", isloggedin, upload.single("postImage"), async (req, res) => {
    try {
        let { content } = req.body;
        let post = await postModel.findById(req.params.id);

        if (!post) {
            return res.redirect("/profile?error=Post not found");
        }

        if (post.users.toString() !== req.user.userid.toString()) {
            return res.redirect("/profile?error=Unauthorized action");
        }

        post.content = content ? content.trim() : "";
        if (req.file) {
            post.postImage = getImageUrl(req.file);
        }
        await post.save();

        res.redirect("/profile?success=Post updated successfully!");
    } catch (err) {
        console.error("Update post error:", err);
        res.redirect("/profile?error=" + encodeURIComponent(err.message || "Failed to update post"));
    }
});

// 10. Delete Post Handler
app.get("/delete/:id", isloggedin, async (req, res) => {
    try {
        let post = await postModel.findById(req.params.id);
        if (!post) {
            return res.redirect("/profile?error=Post not found");
        }

        if (post.users.toString() !== req.user.userid.toString()) {
            return res.redirect("/profile?error=Unauthorized action");
        }

        await postModel.findByIdAndDelete(req.params.id);
        await userModel.findByIdAndUpdate(req.user.userid, {
            $pull: { posts: req.params.id }
        });

        res.redirect(req.get('Referrer') || "/profile?success=Post deleted successfully");
    } catch (err) {
        console.error("Delete post error:", err);
        res.redirect("/profile?error=Failed to delete post");
    }
});

// 11. Password Reset Flow
app.get("/forgot-password", isLoggedOut, (req, res) => {
    res.render("forgotpassword");
});

app.post("/forgot-password", isLoggedOut, async (req, res) => {
    try {
        const { email } = req.body;
        if (!email) {
            return res.redirect("/forgot-password?error=Please enter your email address");
        }

        const user = await userModel.findOne({ email: email.toLowerCase() });
        if (!user) {
            return res.redirect("/forgot-password?success=If an account exists with that email, a password reset link has been sent.");
        }

        const token = crypto.randomBytes(32).toString("hex");
        user.resetToken = token;
        user.resetTokenExpiry = Date.now() + 10 * 60 * 1000; // 10 mins
        await user.save();

        await sendResetPasswordEmail(user.email, token);

        res.redirect("/forgot-password?success=Password reset link sent! Check your email inbox.");
    } catch (err) {
        console.error("Forgot password error:", err);
        res.redirect("/forgot-password?error=Could not send reset email. Please try again later.");
    }
});

app.get("/reset-password/:token", isLoggedOut, async (req, res) => {
    try {
        const user = await userModel.findOne({
            resetToken: req.params.token,
            resetTokenExpiry: { $gt: Date.now() }
        });

        if (!user) {
            return res.redirect("/forgot-password?error=Password reset token is invalid or has expired.");
        }

        res.render("resetpassword", { token: req.params.token });
    } catch (err) {
        console.error("Reset token error:", err);
        res.redirect("/forgot-password?error=An error occurred");
    }
});

app.post("/reset-password/:token", isLoggedOut, async (req, res) => {
    try {
        const { password, confirmPassword } = req.body;
        if (!password || password !== confirmPassword) {
            return res.render("resetpassword", {
                token: req.params.token,
                error: "Passwords do not match"
            });
        }

        const user = await userModel.findOne({
            resetToken: req.params.token,
            resetTokenExpiry: { $gt: Date.now() }
        });

        if (!user) {
            return res.redirect("/forgot-password?error=Password reset token is invalid or has expired.");
        }

        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(password, salt);
        user.resetToken = undefined;
        user.resetTokenExpiry = undefined;
        await user.save();

        res.redirect("/login?success=Password reset successfully! Please log in with your new password.");
    } catch (err) {
        console.error("Reset password error:", err);
        res.redirect("/forgot-password?error=Failed to reset password");
    }
});

// Global Error Handler for Multer / Express
app.use((err, req, res, next) => {
    if (err instanceof multer.MulterError) {
        return res.redirect(req.get('Referrer') || "/profile?error=" + encodeURIComponent(err.message));
    } else if (err) {
        return res.redirect(req.get('Referrer') || "/profile?error=" + encodeURIComponent(err.message));
    }
    next();
});

// Start Server
app.listen(PORT, () => {
    console.log(`🚀 Connectify server running on http://localhost:${PORT}`);
});