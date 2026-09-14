const mongoose = require("mongoose");

const startupSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            unique: true,
        },

        startup_name: {
            type: String,
            required: true,
            trim: true,
        },

        founder_name: String,
        official_email: String,
        phone: String,
        website: String,
        linkedin_url: String,
        location: String,
        industry: String,
        description: String,
        problem: String,
        solution: String,
        target_market: String,
        business_model: String,
        Startup_stage: {
            type: String,
            enum: [
                "IDEA",
                "POC_READY",
                "MVP_READY",
                "MARKET_READY",
                "UP_AND_RUNNING",
                "SCALING",
            ],
        },

        investment_seeking: {
            type: Boolean,
            default: false,
        },

        investment_amount: Number,
        previous_investment: Number,
        funding_stage: String,
    },
    {
       timestamps: true,
    }
);

module.exports = mongoose.model("Startup", startupSchema);
