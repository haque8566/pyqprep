const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const User = require("../model/user");
const wrapAsync = require("../util/wrapAsync");
const { isGuest } = require("../middleware/auth");

const ADMIN_SECRET = process.env.ADMIN_SECRET_KEY || "ADMIN123";

// GET Signup Page
router.get("/signup", isGuest, (req, res) => {
    res.render("signup.ejs");
});

// POST Signup
router.post("/signup", isGuest, wrapAsync(async (req, res) => {
    const { name, email, password, confirmPassword, adminCode } = req.body;

    if (!name || !email || !password || !confirmPassword) {
        req.flash("error", "All required fields must be filled.");
        return res.redirect("/signup");
    }

    if (password.length < 6) {
        req.flash("error", "Password must be at least 6 characters long.");
        return res.redirect("/signup");
    }

    if (password !== confirmPassword) {
        req.flash("error", "Passwords do not match.");
        return res.redirect("/signup");
    }

    const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
    if (existingUser) {
        req.flash("error", "An account with this email already exists. Please sign in.");
        return res.redirect("/signin");
    }

    // Role determination:
    // 1. If adminCode matches the secret key
    // 2. OR if this is the very first registered user in the database
    const totalUsers = await User.countDocuments();
    let role = "user";

    if (adminCode && adminCode.trim() === ADMIN_SECRET) {
        role = "admin";
    } else if (totalUsers === 0) {
        role = "admin"; // First user automatically becomes admin
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new User({
        name: name.trim(),
        email: email.toLowerCase().trim(),
        password: hashedPassword,
        role: role
    });

    await newUser.save();

    req.session.user = {
        _id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role
    };

    if (newUser.role === "admin") {
        req.flash("success", `Welcome Admin ${newUser.name}! Admin account created successfully.`);
        return res.redirect("/admin");
    } else {
        req.flash("success", `Welcome to PyqPrep, ${newUser.name}! Your account has been created.`);
        return res.redirect("/");
    }
}));

// GET Signin Page
router.get("/signin", isGuest, (req, res) => {
    res.render("signin.ejs");
});

// POST Signin
router.post("/signin", isGuest, wrapAsync(async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        req.flash("error", "Please provide both email and password.");
        return res.redirect("/signin");
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
        req.flash("error", "Invalid email or password.");
        return res.redirect("/signin");
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
        req.flash("error", "Invalid email or password.");
        return res.redirect("/signin");
    }

    req.session.user = {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
    };

    const redirectUrl = req.session.returnTo || (user.role === "admin" ? "/admin" : "/");
    delete req.session.returnTo;

    req.flash("success", `Welcome back, ${user.name}!`);
    res.redirect(redirectUrl);
}));

// GET / POST Logout
const logoutHandler = (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            console.error("Logout error:", err);
            return res.redirect("/");
        }
        res.clearCookie("connect.sid");
        res.redirect("/");
    });
};

router.get("/logout", logoutHandler);
router.post("/logout", logoutHandler);

module.exports = router;
