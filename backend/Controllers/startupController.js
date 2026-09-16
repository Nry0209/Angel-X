const mongoose = require("mongoose");
const Startup = require("../models/Startup");

const PRIVATE_FIELDS = ["official_email", "phone"];

const stripPrivateFields = (startup) => {
    const obj = startup.toObject ? startup.toObject() : startup;
    PRIVATE_FIELDS.forEach((field) => delete obj[field]);
    return obj;
};

const getStartups = async (req, res) => {
    try {
        const startups = await Startup.find()
            .populate("user", "email account_status role")
            .populate("cohort", "cohort_name year")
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

const getStartupDirectory = async (req, res) => {
    try {
        const { industry, startup_stage, cohort, investment_seeking, search } = req.query;

        const filter = {};

        if (industry) filter.industry = industry;
        if (startup_stage) filter.startup_stage = startup_stage;
        if (cohort) filter.cohort = cohort;
        if (investment_seeking !== undefined) filter.investment_seeking = investment_seeking === "true";
        if (search) filter.startup_name = { $regex: search, $options: "i" };

        const startups = await Startup.find(filter)
            .populate({
                path: "user",
                match: { account_status: "APPROVED" },
                select: "email account_status role",
            })
            .populate("cohort", "cohort_name year")
            .sort({ createdAt: -1 });

        const approvedOnly = startups.filter((s) => s.user);
        const data = approvedOnly.map(stripPrivateFields);

        return res.json({ success: true, data });
    } catch (error) {
        console.error("Failed to retrieve startup directory:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve startup directory",
        });
    }
};

const getStartupById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, message: "Invalid startup ID" });
        }

        const startup = await Startup.findById(id)
            .populate("user", "email account_status role")
            .populate("cohort", "cohort_name year");

        if (!startup) {
            return res.status(404).json({ success: false, message: "Startup not found" });
        }

        const isOwner = String(startup.user._id) === String(req.user.id);
        const isAdmin = req.user.role === "TRACE ADMIN";

        const data = isOwner || isAdmin ? startup.toObject() : stripPrivateFields(startup);

        return res.json({ success: true, data });
    } catch (error) {
        console.error("Failed to retrieve startup:", error);

        return res.status(500).json({ success: false, message: "Failed to retrieve startup" });
    }
};

const updateStartupAdmin = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, message: "Invalid startup ID" });
        }

        const startup = await Startup.findByIdAndUpdate(id, req.body, {
            new: true,
            runValidators: true,
        });

        if (!startup) {
            return res.status(404).json({ success: false, message: "Startup not found" });
        }

        return res.json({ success: true, message: "Startup updated successfully", data: startup });
    } catch (error) {
        return res.status(400).json({
            success: false,
            message: "Startup update failed",
            error: error.message,
        });
    }
};

module.exports = {
    getStartups,
    getStartupDirectory,
    getStartupById,
    updateStartupAdmin,
};
