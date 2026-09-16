const mongoose = require("mongoose");
const Investor = require("../models/Investor");

const PRIVATE_FIELDS = ["official_email", "phone"];

const stripPrivateFields = (investor) => {
    const obj = investor.toObject ? investor.toObject() : investor;
    PRIVATE_FIELDS.forEach((field) => delete obj[field]);
    return obj;
};

const getInvestors = async (req, res) => {
    try {
        const investors = await Investor.find()
            .populate("user", "email account_status role")
            .populate("cohort", "cohort_name year")
            .sort({ createdAt: -1 });

        return res.json({ success: true, data: investors });
    } catch (error) {
        console.error("Failed to retrieve investors:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve investors",
        });
    }
};

const getInvestorDirectory = async (req, res) => {
    try {
        const { sector, investment_stage, cohort, search } = req.query;

        const filter = {};

        if (sector) filter.preferred_sectors = sector;
        if (investment_stage) filter.investment_stages = investment_stage;
        if (cohort) filter.cohort = cohort;
        if (search) filter.full_name = { $regex: search, $options: "i" };

        const investors = await Investor.find(filter)
            .populate({
                path: "user",
                match: { account_status: "APPROVED" },
                select: "email account_status role",
            })
            .populate("cohort", "cohort_name year")
            .sort({ createdAt: -1 });

        const approvedOnly = investors.filter((i) => i.user);
        const data = approvedOnly.map(stripPrivateFields);

        return res.json({ success: true, data });
    } catch (error) {
        console.error("Failed to retrieve investor directory:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve investor directory",
        });
    }
};

const getInvestorById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, message: "Invalid investor ID" });
        }

        const investor = await Investor.findById(id)
            .populate("user", "email account_status role")
            .populate("cohort", "cohort_name year");

        if (!investor) {
            return res.status(404).json({ success: false, message: "Investor not found" });
        }

        const isOwner = String(investor.user._id) === String(req.user.id);
        const isAdmin = req.user.role === "TRACE ADMIN";

        const data = isOwner || isAdmin ? investor.toObject() : stripPrivateFields(investor);

        return res.json({ success: true, data });
    } catch (error) {
        console.error("Failed to retrieve investor:", error);

        return res.status(500).json({ success: false, message: "Failed to retrieve investor" });
    }
};

const updateInvestorAdmin = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, message: "Invalid investor ID" });
        }

        const investor = await Investor.findByIdAndUpdate(id, req.body, {
            new: true,
            runValidators: true,
        });

        if (!investor) {
            return res.status(404).json({ success: false, message: "Investor not found" });
        }

        return res.json({ success: true, message: "Investor updated successfully", data: investor });
    } catch (error) {
        return res.status(400).json({
            success: false,
            message: "Investor update failed",
            error: error.message,
        });
    }
};

module.exports = {
    getInvestors,
    getInvestorDirectory,
    getInvestorById,
    updateInvestorAdmin,
};
