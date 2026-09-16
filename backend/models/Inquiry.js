const mongoose = require ("mongoose");

const inquirySchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },

        subject: {
            type: String,
            required: true,
        },

        category: {
            type: String,
            enum: [
                "ANGEL_X",
                "INVESTMENT",
                 "EVENT",
                "STARTUP",
                "INVESTOR",
                "TECHNICAL", 
                "OTHER"
            ],
        },

        message: 
        {
            type: String,
            required: true,
        },

        status: {
            type: String,
            enum: [
                "PENDING",
                "IN_PROGRESS",
                "RESPONDED",
                "CLOSED",
            ],
            default: "PENDING",
        },

        assigned_admin: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
        },

        attachment_url: String,
        attachment_name: String,

        responses: [{
            message: String,
            responded_by: {
                type: mongoose.Schema.Types.ObjectId,
                ref: "User",
            },
            responded_at: {
                type: Date,
                default: Date.now,
            },
        }],
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model("Inquiry", inquirySchema);