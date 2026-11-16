require("dotenv").config();
const express = require("express");
const app = express();
const path = require("path");
const mongoose = require("mongoose");
const session = require("express-session");
const flash = require("connect-flash");
const ejsMate = require("ejs-mate");

const ExpressError = require("./util/ExpressError.js");
const wrapAsync = require("./util/wrapAsync.js");

// Models
const Message = require("./model/message.js");
const Paper = require("./model/paper.js");

// Routes
const leetRouter = require("./route/leet.js");
const authRouter = require("./route/auth.js");
const adminRouter = require("./route/admin.js");

// MongoDB Connection
const MONGO_URL = process.env.MONGO_URL || "mongodb://127.0.0.1:27017/pyqhub";

mongoose.connect(MONGO_URL)
    .then(() => console.log("Connected to MongoDB successfully"))
    .catch((err) => console.error("MongoDB connection error:", err));

// View engine setup
app.engine("ejs", ejsMate);
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views/pages"));

// Body parser & Static files
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// Session Configuration
app.use(session({
    secret: process.env.SESSION_SECRET || "pyqhubsecretkey123456",
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        maxAge: 1000 * 60 * 60 * 24 * 7 // 7 days
    }
}));

// Flash Messages
app.use(flash());

// Global template variables middleware
app.use((req, res, next) => {
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");
    res.locals.currentUser = (req.session && req.session.user) ? req.session.user : null;
    next();
});

// Home Route
app.get("/", (req, res) => {
    res.render("index.ejs");
});

// Authentication Routes (/signin, /signup, /logout)
app.use("/", authRouter);

// Admin Portal Routes (/admin, /admin/users, /admin/messages, /admin/papers)
app.use("/admin", adminRouter);

// Contact Routes
app.get("/contact", (req, res) => {
    res.render("contact.ejs");
});

app.post("/contact", wrapAsync(async (req, res) => {
    const { name, email, subject, message } = req.body;
    if (!name || !email || !subject || !message) {
        req.flash("error", "Please fill out all fields in the contact form.");
        return res.redirect("/contact");
    }

    const newMessage = new Message({
        name: name.trim(),
        email: email.trim(),
        subject: subject.trim(),
        message: message.trim()
    });

    await newMessage.save();
    req.flash("success", "Thank you! Your message has been sent successfully. We will get back to you soon.");
    res.redirect("/contact");
}));

// About Route
app.get("/about", wrapAsync((req, res) => {
    res.render("about.ejs");
}));

app.get("/India-letral-entry", wrapAsync(async (req, res) => {
   res.render("leet.ejs");
}));

// LEET Routes
app.use("/leet", leetRouter);

// JEE Main Route
app.get("/jee", wrapAsync(async (req, res) => {
    const papers = await Paper.find({ category: { $regex: /jee/i } }).sort({ createdAt: -1 });
    res.render("jee.ejs", { papers });
}));

// WBJEE Route
app.get("/wbjee", wrapAsync(async (req, res) => {
    const papers = await Paper.find({ category: { $regex: /wbjee/i } }).sort({ createdAt: -1 });
    res.render("wbjee.ejs", { papers });
}));

// Jamia Semester Papers
app.get("/jamia-semester", wrapAsync(async (req, res) => {
    const papers = await Paper.find({ category: { $regex: /sem/i } }).sort({ createdAt: -1 });
    res.render("jamia-sem.ejs", { papers });
}));

// Jamia Annual Papers
app.get("/jamia-annual", wrapAsync(async (req, res) => {
    const papers = await Paper.find({ category: { $regex: /annual/i } }).sort({ createdAt: -1 });
    res.render("jamia-annual.ejs", { papers });
}));

// Leet WBJEE Route alias
app.get("/leet/wbjee", wrapAsync(async (req, res) => {
    const papers = await Paper.find({ category: { $regex: /wbjee/i } }).sort({ createdAt: -1 });
    res.render("wbjee.ejs", { papers });
}));

// 404 Handler
app.all('/{*anything}', (req, res, next) => {
    next(new ExpressError(404, "Page Not Found"));
});

// Error Handler
app.use((err, req, res, next) => {
    console.error(err);
    let { statusCode = 500 } = err;
    let message;
    if (statusCode === 404) {
        message = "Sorry! The page you are looking for does not exist.";
    } else {
        message = "Oops! Something went wrong. Please try again later.";
    }

    res.status(statusCode).render("../error.ejs", { message });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Port ${PORT} is running`);
});
