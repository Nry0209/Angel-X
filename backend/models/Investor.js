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
        destination: String,
        official_email: String,
        phone: String,
        linkedin_url: String,
        location: String,
        bio: String,
        investment_experience: String,
        preferred_sectors: [String],
        investment_stages: [String],
        investment_range_min: Number,
        areas_of_expertise: [String], 
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model("Investor", investorSchema);
