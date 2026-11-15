const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const User = require("../model/user");
const Message = require("../model/message");
const Paper = require("../model/paper");
const wrapAsync = require("../util/wrapAsync");

// Helper middleware to protect internal admin subroutes
const ensureAdmin = (req, res, next) => {
    if (!req.session || !req.session.user || req.session.user.role !== "admin") {
        req.flash("error", "Admin authentication required to access this page.");
        return res.redirect("/admin");
    }
    next();
};

// GET /admin - If logged in as admin, show dashboard; else show dedicated Admin Login page
router.get("/", wrapAsync(async (req, res) => {
    if (!req.session || !req.session.user || req.session.user.role !== "admin") {
        return res.render("admin/login.ejs", { pageTitle: "Admin Portal Login" });
    }

    const totalUsers = await User.countDocuments();
    const totalAdmins = await User.countDocuments({ role: "admin" });
    const totalMessages = await Message.countDocuments();
    const unreadMessages = await Message.countDocuments({ isRead: false });
    const totalPapers = await Paper.countDocuments();

    const recentUsers = await User.find().sort({ createdAt: -1 }).limit(5);
    const recentMessages = await Message.find().sort({ createdAt: -1 }).limit(5);

    res.render("admin/dashboard.ejs", {
        stats: {
            totalUsers,
            totalAdmins,
            totalMessages,
            unreadMessages,
            totalPapers
        },
        recentUsers,
        recentMessages,
        pageTitle: "Admin Dashboard"
    });
}));

// POST /admin/login - Dedicated Admin Login Handler
router.post("/login", wrapAsync(async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        req.flash("error", "Please enter both admin email and password.");
        return res.redirect("/admin");
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user || user.role !== "admin") {
        req.flash("error", "Access Denied: Invalid admin credentials.");
        return res.redirect("/admin");
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
        req.flash("error", "Access Denied: Invalid admin credentials.");
        return res.redirect("/admin");
    }

    req.session.user = {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
    };

    req.flash("success", `Welcome to Admin Portal, ${user.name}!`);
    res.redirect("/admin");
}));

// GET /admin/logout - Admin Logout
router.get("/logout", (req, res) => {
    req.session.destroy((err) => {
        if (err) console.error("Admin logout error:", err);
        res.clearCookie("connect.sid");
        res.redirect("/admin");
    });
});

// Admin Users Management (Protected)
router.get("/users", ensureAdmin, wrapAsync(async (req, res) => {
    const users = await User.find().sort({ createdAt: -1 });
    res.render("admin/users.ejs", {
        users,
        pageTitle: "Manage Users"
    });
}));

// Toggle User Role (User <-> Admin)
router.post("/users/:id/role", ensureAdmin, wrapAsync(async (req, res) => {
    const { id } = req.params;

    if (req.session.user._id.toString() === id) {
        req.flash("error", "You cannot change your own admin role.");
        return res.redirect("/admin/users");
    }

    const targetUser = await User.findById(id);
    if (!targetUser) {
        req.flash("error", "User not found.");
        return res.redirect("/admin/users");
    }

    targetUser.role = targetUser.role === "admin" ? "user" : "admin";
    await targetUser.save();

    req.flash("success", `Role updated for ${targetUser.name} to ${targetUser.role.toUpperCase()}.`);
    res.redirect("/admin/users");
}));

// Delete User
router.post("/users/:id/delete", ensureAdmin, wrapAsync(async (req, res) => {
    const { id } = req.params;

    if (req.session.user._id.toString() === id) {
        req.flash("error", "You cannot delete your own account while logged in.");
        return res.redirect("/admin/users");
    }

    await User.findByIdAndDelete(id);
    req.flash("success", "User deleted successfully.");
    res.redirect("/admin/users");
}));

// Admin Contact Messages (Protected)
router.get("/messages", ensureAdmin, wrapAsync(async (req, res) => {
    const messages = await Message.find().sort({ createdAt: -1 });
    res.render("admin/messages.ejs", {
        messages,
        pageTitle: "Contact Messages"
    });
}));

// Toggle Message Read Status
router.post("/messages/:id/toggle-read", ensureAdmin, wrapAsync(async (req, res) => {
    const { id } = req.params;
    const msg = await Message.findById(id);
    if (msg) {
        msg.isRead = !msg.isRead;
        await msg.save();
        req.flash("success", `Message marked as ${msg.isRead ? "read" : "unread"}.`);
    }
    res.redirect("/admin/messages");
}));

// Delete Message
router.post("/messages/:id/delete", ensureAdmin, wrapAsync(async (req, res) => {
    const { id } = req.params;
    await Message.findByIdAndDelete(id);
    req.flash("success", "Message deleted successfully.");
    res.redirect("/admin/messages");
}));

// Admin PYQ Papers Management (Protected)
router.get("/papers", ensureAdmin, wrapAsync(async (req, res) => {
    const papers = await Paper.find().sort({ createdAt: -1 });
    res.render("admin/papers.ejs", {
        papers,
        pageTitle: "Manage PYQ Papers"
    });
}));

// Add New Paper
router.post("/papers/add", ensureAdmin, wrapAsync(async (req, res) => {
    const { title, category, year, downloadLink } = req.body;

    if (!title || !category) {
        req.flash("error", "Title and Category are required.");
        return res.redirect("/admin/papers");
    }

    const newPaper = new Paper({
        title: title.trim(),
        category: category.trim(),
        year: year ? year.trim() : "",
        downloadLink: downloadLink ? downloadLink.trim() : "",
        uploadedBy: req.session.user._id
    });

    await newPaper.save();
    req.flash("success", "New PYQ paper entry added successfully!");
    res.redirect("/admin/papers");
}));

// Delete Paper
router.post("/papers/:id/delete", ensureAdmin, wrapAsync(async (req, res) => {
    const { id } = req.params;
    await Paper.findByIdAndDelete(id);
    req.flash("success", "Paper removed successfully.");
    res.redirect("/admin/papers");
}));

module.exports = router;
