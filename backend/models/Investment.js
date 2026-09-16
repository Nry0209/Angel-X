const mongoose = require("mongoose");

const investmentSchema = new mongoose.Schema(
    {
        startup: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Startup",
            required: true,
        },

        investor: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Investor",
            required: true,
        },

        cohort: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Cohort",
        },

        investment_stage: {
            type: String,
            enum: ["DISCUSSION", "NEGOTIATION", "AGREEMENT", "COMPLETED", "ACTIVE", "CLOSED"],
            default: "DISCUSSION",
        },

        amount: Number,
        investment_date: Date,
        notes: String,

        created_by: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model("Investment", investmentSchema);
