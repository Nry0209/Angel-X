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
                "iNVESTMENT",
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
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model("Inquiry", inquirySchema);