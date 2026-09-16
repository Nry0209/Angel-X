const mongoose = require("mongoose");

const documentSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true,
        },

        category: {
            type: String,
            enum: ["NDA", "MOU", "PITCH_DECK", "BUSINESS_PLAN", "OTHER"],
            required: true,
        },

        file_url: {
            type: String,
            required: true,
        },

        file_name: String,
        mime_type: String,

        owner: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },

        related_startup: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Startup",
        },

        related_investor: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Investor",
        },

        visible_to: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
        }],

        status: {
            type: String,
            enum: ["PENDING_SIGNATURE", "SIGNED", "ACTIVE"],
            default: "ACTIVE",
        },

        signed_by: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
        }],

        uploaded_by: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model("Document", documentSchema);
