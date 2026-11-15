const mongoose = require("mongoose");

const paperSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true
    },
    category: {
        type: String,
        required: true,
        trim: true
    },
    year: {
        type: String,
        trim: true
    },
    downloadLink: {
        type: String,
        trim: true
    },
    uploadedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

const Paper = mongoose.model("Paper", paperSchema);
module.exports = Paper;
