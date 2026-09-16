const mongoose = require("mongoose");
const Investment = require("../models/Investment");
const Startup = require("../models/Startup");
const Investor = require("../models/Investor");
const { notifyUser, logAdminActivity } = require("../services/notificationService");

const createInvestment = async (req, res) => {
    try {
        const { startup, investor, cohort, investment_stage, amount, investment_date, notes } = req.body;

        if (!startup || !investor) {
            return res.status(400).json({ success: false, message: "Startup and investor are required" });
        }

        const investment = await Investment.create({
            startup,
            investor,
            cohort,
            investment_stage,
            amount,
            investment_date,
            notes,
            created_by: req.user.id,
        });

        const [startupDoc, investorDoc] = await Promise.all([
            Startup.findById(startup),
            Investor.findById(investor),
        ]);

        if (startupDoc) {
            await notifyUser({
                user: startupDoc.user,
                title: "Investment Update",
                message: "A new investment record has been added to your profile by TRACE.",
                notification_type: "INVESTMENT",
                related_id: investment._id,
            });
        }

        if (investorDoc) {
            await notifyUser({
                user: investorDoc.user,
                title: "Investment Update",
                message: "A new investment record has been added to your portfolio by TRACE.",
                notification_type: "INVESTMENT",
                related_id: investment._id,
            });
        }

        await logAdminActivity({
            admin: req.user.id,
            action: "CREATED_INVESTMENT",
            related_id: investment._id,
        });

        return res.status(201).json({ success: true, message: "Investment recorded", data: investment });
    } catch (error) {
        console.error("Failed to create investment:", error);

        return res.status(500).json({ success: false, message: "Failed to create investment" });
    }
};

const updateInvestment = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, message: "Invalid investment ID" });
        }

        const investment = await Investment.findByIdAndUpdate(id, req.body, {
            new: true,
            runValidators: true,
        });

        if (!investment) {
            return res.status(404).json({ success: false, message: "Investment not found" });
        }

        await logAdminActivity({
            admin: req.user.id,
            action: "UPDATED_INVESTMENT",
            related_id: investment._id,
        });

        return res.json({ success: true, message: "Investment updated", data: investment });
    } catch (error) {
        return res.status(400).json({ success: false, message: "Failed to update investment", error: error.message });
    }
};

const getAllInvestments = async (req, res) => {
    try {
        const { status, cohort } = req.query;
        const filter = {};

        if (status) filter.investment_stage = status;
        if (cohort) filter.cohort = cohort;

        const investments = await Investment.find(filter)
            .populate("startup", "startup_name industry")
            .populate("investor", "full_name organization")
            .populate("cohort", "cohort_name year")
            .sort({ createdAt: -1 });

        return res.json({ success: true, data: investments });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Failed to retrieve investments" });
    }
};

const getMyInvestments = async (req, res) => {
    try {
        let filter = {};

        if (req.user.role === "STARTUP") {
            const startup = await Startup.findOne({ user: req.user.id });
            if (!startup) return res.json({ success: true, data: [] });
            filter = { startup: startup._id };
        } else if (req.user.role === "INVESTOR") {
            const investor = await Investor.findOne({ user: req.user.id });
            if (!investor) return res.json({ success: true, data: [] });
            filter = { investor: investor._id };
        } else {
            return res.status(400).json({ success: false, message: "Not applicable for this role" });
        }

        const investments = await Investment.find(filter)
            .populate("startup", "startup_name industry")
            .populate("investor", "full_name organization")
            .populate("cohort", "cohort_name year")
            .sort({ createdAt: -1 });

        return res.json({ success: true, data: investments });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Failed to retrieve investments" });
    }
};

module.exports = {
    createInvestment,
    updateInvestment,
    getAllInvestments,
    getMyInvestments,
};
