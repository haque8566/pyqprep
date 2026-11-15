const isLoggedIn = (req, res, next) => {
    if (!req.session || !req.session.user) {
        req.session.returnTo = req.originalUrl;
        req.flash("error", "Please sign in first to continue.");
        return res.redirect("/signin");
    }
    next();
};

const isAdmin = (req, res, next) => {
    if (!req.session || !req.session.user) {
        req.session.returnTo = req.originalUrl;
        req.flash("error", "Admin login required.");
        return res.redirect("/signin");
    }
    if (req.session.user.role !== "admin") {
        req.flash("error", "Access denied! Only administrators can access this area.");
        return res.redirect("/");
    }
    next();
};

const isGuest = (req, res, next) => {
    if (req.session && req.session.user) {
        return res.redirect("/");
    }
    next();
};

module.exports = { isLoggedIn, isAdmin, isGuest };
