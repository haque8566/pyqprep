const express = require("express");
const wrapAsync = require("../util/wrapAsync");
const Paper = require("../model/paper");
const router = express.Router();


// LEET HOME
router.get("/", wrapAsync(async (req, res) => {
    const papers = await Paper.find({ category: { $regex: /leet/i } }).sort({ createdAt: -1 });
    res.render("leet.ejs", { papers });
}));


// STATE LEVEL LEET ROUTES

router.get("/tezpur", (req, res) => {
    res.render("tezpur.ejs");
});
router.get("/ap-ecet",wrapAsync( (req, res) => {
    res.render("ap-ecet.ejs");
}));

router.get("/assam-jlee",wrapAsync( (req, res) => {
    res.render("assam-jlee.ejs");
}));

router.get("/bcece-le",wrapAsync( (req, res) => {
    res.render("bihar.ejs");
}));

router.get("/ddcet",wrapAsync( (req, res) => {
    res.render("ddcet.ejs");
}));

router.get("/jcece-le",wrapAsync( (req, res) => {
    res.render("jcece-le.ejs");
}));

router.get("/karnataka-dcet",wrapAsync( (req, res) => {
    res.render("karnataka-dcet.ejs");
}));

router.get("/kerala-blet", wrapAsync((req, res) => {
    res.render("kerala-blet.ejs");
}));

router.get("/ojee-le",wrapAsync( (req, res) => {
    res.render("ojee-le.ejs");
}));

router.get("/tg-ecet", wrapAsync((req, res) => {
    res.render("tg-ecet.ejs");
}));

router.get("/wb-jelet", wrapAsync((req, res) => {
    res.render("wb-jelet.ejs");
}));

router.get("/puleet", wrapAsync((req, res) => {
    res.render("puleet.ejs");
}));

router.get("/dtu", wrapAsync((req, res) => {
    res.render("dtu.ejs");
}));

router.get("/acpc-d2d", wrapAsync((req, res) => {
    res.render("acpc-d2d.ejs");
}));

router.get("/hstes",wrapAsync((req, res) => {
    res.render("hstes.ejs");
}));

router.get("/mizoram", (req, res) => {
    res.render("mizoram.ejs");
});

router.get("/cuh", (req, res) => {
    res.render("cuh.ejs");
});

router.get("/sliet", (req, res) => {
    res.render("sliet-set-iii.ejs");
});

router.get("/smvdu", (req, res) => {
    res.render("smvdu.ejs");
});

router.get("/ipu-cet", (req, res) => {
    res.render("ipu-cet.ejs");
});

router.get("/aktu", (req, res) => {
    res.render("aktu-uptac.ejs");
});

router.get("/mmmut", (req, res) => {
    res.render("mmmut.ejs");
});

router.get("/maharashtra-dse", (req, res) => {
    res.render("maharashtra-dse.ejs");
});

router.get("/tnea", (req, res) => {
    res.render("tnea-le.ejs");
});

router.get("/rajasthan-leep", (req, res) => {
    res.render("rajasthan-leep.ejs");
});

router.get("/centac", (req, res) => {
    res.render("centac.ejs");
});

router.get("/uptac", (req, res) => {
    res.render("uptac.ejs");
});

router.get("/mtu", (req, res) => {
    res.render("mtu.ejs");
});
router.get("/hnbgu", (req, res) => {
    res.render("hnbgu.ejs");
});

router.get("/lucknow-university", (req, res) => {
    res.render("lucknow-university.ejs");
});
router.get("/dsmnru", (req, res) => {
    res.render("dsmnru.ejs");
});
module.exports = router;