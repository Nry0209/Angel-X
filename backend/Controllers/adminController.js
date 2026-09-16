const mongoose = require("mongoose");
const User = require("../models/User");
const Cohort = require("../models/Cohort");
const Startup = require("../models/Startup");
const Investor = require("../models/Investor");
const Notification = require("../models/Notification");
const { sendEmail } = require("../services/emailService");

const getCohorts = async (req, res) => {
    try {
        const cohorts = await Cohort.find()
            .populate("startups")
            .populate("investors");

        return res.json({ success: true, data: cohorts });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to retrieve cohorts",
        });
    }
};

const getCohort = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ success: false, message: "Invalid cohort ID" });
        }

        const cohort = await Cohort.findById(req.params.id)
            .populate("startups")
            .populate("investors");

        if (!cohort) {
            return res.status(404).json({ success: false, message: "Cohort not found" });
        }

        return res.json({ success: true, data: cohort });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Failed to retrieve cohort" });
    }
};

const updateCohort = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ success: false, message: "Invalid cohort ID" });
        }

        const cohort = await Cohort.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!cohort) {
            return res.status(404).json({ success: false, message: "Cohort not found" });
        }

        return res.json({ success: true, message: "Cohort updated successfully", data: cohort });
    } catch (error) {
        return res.status(400).json({
            success: false,
            message: "Cohort update failed",
            error: error.message,
        });
    }
};

const addStartupToCohort = async (req, res) => {
    return addProfileToCohort(req, res, Startup, "startups", "startup");
};

const addInvestorToCohort = async (req, res) => {
    return addProfileToCohort(req, res, Investor, "investors", "investor");
};

const addProfileToCohort = async (req, res, Model, field, label) => {
    try {
        const { id, [`${label}Id`]: profileId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id) || !mongoose.Types.ObjectId.isValid(profileId)) {
            return res.status(400).json({ success: false, message: "Invalid cohort or profile ID" });
        }

        const [cohort, profile] = await Promise.all([
            Cohort.findById(id),
            Model.findById(profileId),
        ]);

        if (!cohort) {
            return res.status(404).json({ success: false, message: "Cohort not found" });
        }

        if (!profile) {
            return res.status(404).json({ success: false, message: `${label} profile not found` });
        }

        if (!cohort[field].some((entry) => entry.equals(profile._id))) {
            cohort[field].push(profile._id);
            await cohort.save();
        }

        return res.json({
            success: true,
            message: `${label} added to cohort successfully`,
            data: cohort,
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: `Failed to add ${label} to cohort` });
    }
};

const createCohort = async (req, res) => {
    try {
        const cohort = await Cohort.create({
            cohort_name: req.body.cohort_name,
            year: req.body.year,
            description: req.body.description,
            start_date: req.body.start_date,
            end_date: req.body.end_date,
            status: req.body.status,
        });

        return res.status(201).json({
            success: true,
            message: "Cohort created successfully",
            data: cohort,
        });
    } catch (error) {
        console.error("Cohort creation error:", error);

        return res.status(400).json({
            success: false,
            message: "Cohort creation failed",
            error: error.message,
        });
    }
};

const getPendingApplications = async (req, res) => {
    try {
        const users = await User.find({
            account_status: "PENDING",
            role: {
                $in: ["STARTUP","INVESTOR"],
            },
        }).select ("-password_hash");

        res.json({
            success: true,
            data: users,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to retrieve applications",
        });
    }
};

const approveUser = async (req, res) => {
    try {
        const user =await User.findById(req.params.id);

        if (!user) {
            return res.status(400).json({
                success: false,
                message: "User not found",
            });
        }

        user.account_status = "APPROVED";

        await user.save();

        await Notification.create({
            user: user._id,
            title: "TRACE Angel X Account Approved",
            message: "Your TRACE Angel X account has been approved. You can now access the platform.",
            notification_type: "APPROVAL",
        });

        try {
            await sendEmail({
                to: user.email,
                subject: "TRACE Angel X Account Approved",
                html: `
                    <h2>Your TRACE Angel X account has been approved</h2>
                    <p>Your account is now active.</p>
                    <p>You can log in to the TRACE Angel X platform.</p>
                `,
            });
        } catch (emailError) {
            console.error("Failed to send approval email:", emailError);
        }

        res.json({
            success: true,
            message: "User approved successfully",
            data: {
                id: user._id,
                email: user.email,
                role: user.role,
                status: user.account_status,
            },
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Approval failed",
        });
    }
};

const rejectUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found",
            });
        }

        user.account_status = "REJECTED";

        await user.save();

        await Notification.create({
            user: user._id,
            title: "TRACE Angel X Account Status",
            message: "Your application for TRACE Angel X has been reviewed and rejected.",
            notification_type: "REJECTION",
        });

        res.json({
            success: true,
            message: "User rejected",
        });
    } catch (error) {
        res.status(500).json ({
            success: false,
            message: "Rejection failed",
        });
    }
};

module.exports = {
    createCohort,
    getCohorts,
    getCohort,
    updateCohort,
    addStartupToCohort,
    addInvestorToCohort,
    getPendingApplications,
    approveUser,
    rejectUser,
};