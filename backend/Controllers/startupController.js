const Startup = require("../models/Startup");

const getStartups = async (req, res) => {
    try {
        const startups = await Startup.find()
            .populate("user", "email account_status role")
            .sort({ createdAt: -1 });

        return res.json({
            success: true,
            data: startups,
        });
    } catch (error) {
        console.error("Failed to retrieve startups:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve startups",
        });
    }
};


module.exports = {
    getStartups,
};