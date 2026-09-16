const mongoose = require("mongoose");
const Cohort = require("../models/Cohort");
const Startup = require("../models/Startup");
const Investor = require("../models/Investor");

const getMyCohorts = async (req, res) => {
    try {
        let filter = {};

        if (req.user.role === "STARTUP") {
            const startup = await Startup.findOne({ user: req.user.id });
            filter = startup ? { startups: startup._id } : { _id: null };
        } else if (req.user.role === "INVESTOR") {
            const investor = await Investor.findOne({ user: req.user.id });
            filter = investor ? { investors: investor._id } : { _id: null };
        }

        const cohorts = await Cohort.find(filter).sort({ year: -1 });

        return res.json({ success: true, data: cohorts });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Failed to retrieve cohorts" });
    }
};

const getMyCohortById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, message: "Invalid cohort ID" });
        }

        const cohort = await Cohort.findById(id)
            .populate({
                path: "startups",
                populate: { path: "user", select: "account_status" },
            })
            .populate({
                path: "investors",
                populate: { path: "user", select: "account_status" },
            });

        if (!cohort) {
            return res.status(404).json({ success: false, message: "Cohort not found" });
        }

        if (req.user.role === "TRACE ADMIN") {
            return res.json({ success: true, data: cohort });
        }

        let isMember = false;

        if (req.user.role === "STARTUP") {
            const startup = await Startup.findOne({ user: req.user.id });
            isMember = startup && cohort.startups.some((s) => String(s._id) === String(startup._id));
        } else if (req.user.role === "INVESTOR") {
            const investor = await Investor.findOne({ user: req.user.id });
            isMember = investor && cohort.investors.some((i) => String(i._id) === String(investor._id));
        }

        if (!isMember) {
            return res.status(403).json({ success: false, message: "You do not have access to this cohort" });
        }

        return res.json({ success: true, data: cohort });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Failed to retrieve cohort" });
    }
};

module.exports = {
    getMyCohorts,
    getMyCohortById,
};
