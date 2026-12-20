const mongoose = require("mongoose");

const investorSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            unique: true,
        },

        full_name: {
            type: String,
            required: true,
        },
        
        organization: String,
        designation: String,
        official_email: String,
        phone: String,
        linkedin_url: String,
        location: String,
        bio: String,
        investment_experience: String,
        preferred_sectors: [String],
        investment_stages: [String],
        investment_range_min: Number,
        investment_range_max: Number,
        investment_capacity: Number,
        minimum_deal_amount: Number,
        geographic_interests: [String],
        areas_of_expertise: [String],
        strategic_contributions: [String],
        visibility: {
            type: String,
            enum: ["PRIVATE", "INTRODUCTION", "PROGRAMME"],
            default: "PRIVATE",
        },
        cohort: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Cohort",
        },
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model("Investor", investorSchema);
