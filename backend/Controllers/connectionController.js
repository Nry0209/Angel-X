const mongoose = require("mongoose");
const ConnectionRequest = require("../models/ConnectionRequest");
const InvestmentOpportunity = require("../models/InvestmentOpportunity");
const User = require("../models/User");
const Startup = require("../models/Startup");
const Investor = require("../models/Investor");
const { notifyUser, notifyUsers, logAdminActivity } = require("../services/notificationService");

const isApprovedIntroduction = (connection) =>
    connection.status === "ACCEPTED" &&
    connection.investor_consent === true &&
    connection.startup_consent === true;

const participantView = (user, canDisclose) => {
    if (!user) return null;
    return canDisclose
        ? { _id: user._id, email: user.email, role: user.role }
        : { role: user.role };
};

const memberView = (connection, userId) => {
    const disclose = isApprovedIntroduction(connection);
    const requesterIsViewer = String(connection.requester?._id || connection.requester) === String(userId);
    const targetIsViewer = String(connection.target?._id || connection.target) === String(userId);
    return {
        _id: connection._id,
        requester: participantView(connection.requester, disclose || requesterIsViewer),
        target: participantView(connection.target, disclose || targetIsViewer),
        reason: requesterIsViewer || disclose ? connection.reason : undefined,
        source: connection.source,
        status: connection.status,
        startup_consent: targetIsViewer ? connection.startup_consent : undefined,
        createdAt: connection.createdAt,
        updatedAt: connection.updatedAt,
    };
};

const getConnections = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, message: "Invalid user ID" });
        }
        if (req.user.role !== "TRACE ADMIN" && String(req.user.id) !== String(id)) {
            return res.status(404).json({ success: false, message: "Connection history not found" });
        }
        const connections = await ConnectionRequest.find({
            $or: [{ requester: id }, { target: id }],
        })
            .populate("requester", "email role")
            .populate("target", "email role")
            .sort({ createdAt: -1 });
        const data = req.user.role === "TRACE ADMIN"
            ? connections
            : connections.map((connection) => memberView(connection, req.user.id));
        return res.json({ success: true, data });
    } catch (error) {
        console.error("Failed to retrieve connections:", error);
        return res.status(500).json({ success: false, message: "Failed to retrieve connections" });
    }
};

const getMyConnections = async (req, res) => {
    req.params.id = req.user.id;
    return getConnections(req, res);
};

const createConnectionRequest = async (req, res) => {
    try {
        const { target, reason, source = "ANGEL_X", investor_consent } = req.body;
        if (!target || !mongoose.Types.ObjectId.isValid(target)) {
            return res.status(400).json({ success: false, message: "A valid startup is required" });
        }
        if (!["ANGEL_X", "TRACE_NETWORK"].includes(source)) {
            return res.status(400).json({ success: false, message: "Invalid interest source" });
        }
        if (investor_consent !== true) {
            return res.status(400).json({
                success: false,
                message: "Confirm that TRACE may share your identity if an introduction is approved",
            });
        }

        const startup = await Startup.findById(target);
        const targetUser = startup
            ? await User.findOne({ _id: startup.user, role: "STARTUP", account_status: "APPROVED" }).select("_id role")
            : null;
        if (!targetUser || !startup || !startup.investor_visibility_consent) {
            return res.status(404).json({ success: false, message: "Startup not found" });
        }

        const curated = ["ANGEL_X_CURATED", "BOTH"].includes(startup.investor_directory_visibility) &&
            startup.evaluation_status === "PITCHING_SELECTED";
        const network = ["TRACE_NETWORK", "BOTH"].includes(startup.investor_directory_visibility);
        if ((source === "ANGEL_X" && !curated) || (source === "TRACE_NETWORK" && !network)) {
            return res.status(404).json({ success: false, message: "Startup not found" });
        }

        const duplicate = await ConnectionRequest.findOne({
            requester: req.user.id,
            target: targetUser._id,
            status: { $nin: ["REJECTED", "CLOSED"] },
        });
        if (duplicate) {
            return res.status(409).json({ success: false, message: "An active interest request already exists" });
        }

        const connection = await ConnectionRequest.create({
            requester: req.user.id,
            target: targetUser._id,
            source,
            reason: String(reason || "Investor interest").trim().slice(0, 2000),
            status: "UNDER_REVIEW",
            investor_consent: true,
            investor_consented_at: new Date(),
        });

        const admins = await User.find({ role: "TRACE ADMIN", account_status: "APPROVED" }).select("_id");
        await Promise.all([
            notifyUsers(admins.map((admin) => admin._id), {
                title: "New Investor Interest",
                message: "A TRACE investor expressed interest in a startup. Review it in Connection Requests.",
                notification_type: "CONNECTION",
                related_id: connection._id,
            }),
            notifyUser({
                user: targetUser._id,
                title: "Investor Interest Received",
                message: "An investor expressed interest in your startup. TRACE will review the request before sharing identities.",
                notification_type: "CONNECTION",
                related_id: connection._id,
            }),
        ]);

        return res.status(201).json({
            success: true,
            message: "Your interest has been sent to TRACE for review",
            data: connection,
        });
    } catch (error) {
        console.error("Failed to create investor interest:", error);
        return res.status(500).json({ success: false, message: "Failed to create investor interest" });
    }
};

const getAllConnections = async (req, res) => {
    try {
        const { status, source } = req.query;
        const filter = {};
        if (status) filter.status = status;
        if (source) filter.source = source;
        const connections = await ConnectionRequest.find(filter)
            .populate("requester", "email role")
            .populate("target", "email role")
            .sort({ createdAt: -1 });
        return res.json({ success: true, data: connections });
    } catch (error) {
        console.error("Failed to retrieve connection requests:", error);
        return res.status(500).json({ success: false, message: "Failed to retrieve connection requests" });
    }
};

const reviewConnection = async (req, res, status) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ success: false, message: "Invalid connection ID" });
        }
        const connection = await ConnectionRequest.findById(req.params.id)
            .populate("requester", "email role")
            .populate("target", "email role");
        if (!connection) return res.status(404).json({ success: false, message: "Connection request not found" });
        if (!["UNDER_REVIEW", "PENDING", "INTEREST_EXPRESSED"].includes(connection.status)) {
            return res.status(409).json({ success: false, message: "This request has already been reviewed" });
        }

        connection.status = status === "ACCEPTED" ? "STARTUP_CONSENT_PENDING" : "REJECTED";
        connection.reviewed_by = req.user.id;
        connection.reviewed_at = new Date();
        if (req.body.admin_notes !== undefined) connection.admin_notes = String(req.body.admin_notes).slice(0, 2000);
        await connection.save();

        await notifyUser({
            user: connection.target._id,
            title: status === "ACCEPTED" ? "Startup Consent Requested" : "Investor Interest Reviewed",
            message: status === "ACCEPTED"
                ? "TRACE approved an investor interest for the next step. Review and consent to an introduction."
                : "TRACE reviewed an investor interest and will not proceed with an introduction.",
            notification_type: "CONNECTION",
            related_id: connection._id,
        });
        await notifyUser({
            user: connection.requester._id,
            title: status === "ACCEPTED" ? "Interest Under TRACE Review" : "Interest Request Update",
            message: status === "ACCEPTED"
                ? "TRACE has reviewed your interest and is seeking startup consent before deciding on an introduction."
                : "TRACE has reviewed your interest and will not proceed with an introduction.",
            notification_type: "CONNECTION",
            related_id: connection._id,
        });
        await logAdminActivity({
            admin: req.user.id,
            action: status === "ACCEPTED" ? "APPROVED_INVESTOR_INTEREST" : "REJECTED_INVESTOR_INTEREST",
            details: `Connection request ${connection._id}`,
            related_id: connection._id,
        });
        return res.json({ success: true, message: "Investor interest reviewed", data: connection });
    } catch (error) {
        console.error("Failed to review investor interest:", error);
        return res.status(500).json({ success: false, message: "Failed to review investor interest" });
    }
};

const recordStartupConsent = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ success: false, message: "Invalid connection ID" });
        }
        const connection = await ConnectionRequest.findOne({
            _id: req.params.id,
            target: req.user.id,
            status: "STARTUP_CONSENT_PENDING",
        });
        if (!connection) return res.status(404).json({ success: false, message: "Consent request not found" });
        if (req.body.consent !== true && req.body.consent !== false) {
            return res.status(400).json({ success: false, message: "A consent decision is required" });
        }

        let startup;
        let investor;
        if (req.body.consent) {
            [startup, investor] = await Promise.all([
                Startup.findOne({ user: connection.target }).select("_id"),
                Investor.findOne({ user: connection.requester }).select("_id"),
            ]);
            if (!startup || !investor) {
                return res.status(409).json({ success: false, message: "Participant profile is unavailable" });
            }
        }

        connection.startup_consent = req.body.consent;
        connection.startup_consented_at = new Date();
        connection.status = req.body.consent ? "ACCEPTED" : "REJECTED";
        await connection.save();

        if (req.body.consent) {
            await InvestmentOpportunity.updateOne(
                { connection: connection._id },
                {
                    $setOnInsert: {
                        startup: startup._id,
                        investor: investor._id,
                        connection: connection._id,
                        status: "INTRODUCTION_REQUESTED",
                    },
                },
                { upsert: true }
            );
        }

        await notifyUser({
            user: connection.requester,
            title: req.body.consent ? "Startup Consented to Introduction" : "Startup Declined Introduction",
            message: req.body.consent
                ? "The startup consented. TRACE will complete the introduction and share authorised contact details."
                : "The startup did not consent to an introduction. Contact details remain private.",
            notification_type: "CONNECTION",
            related_id: connection._id,
        });
        await notifyUser({
            user: connection.target,
            title: "Consent Decision Recorded",
            message: req.body.consent
                ? "Your consent was recorded. TRACE will coordinate the introduction."
                : "Your decision was recorded. No contact details will be shared.",
            notification_type: "CONNECTION",
            related_id: connection._id,
        });
        return res.json({ success: true, message: "Consent decision recorded", data: connection });
    } catch (error) {
        console.error("Failed to record startup consent:", error);
        return res.status(500).json({ success: false, message: "Failed to record consent" });
    }
};

const approveConnection = (req, res) => reviewConnection(req, res, "ACCEPTED");
const rejectConnection = (req, res) => reviewConnection(req, res, "REJECTED");

module.exports = {
    getConnections,
    getMyConnections,
    createConnectionRequest,
    getAllConnections,
    approveConnection,
    rejectConnection,
    recordStartupConsent,
};
