const mongoose = require("mongoose");
const ConnectionRequest = require("../models/ConnectionRequest");
const User = require("../models/User");
const { notifyUser, logAdminActivity } = require("../services/notificationService");
const { sendEmail } = require("../services/emailService");

const getConnections = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID",
            });
        }

        const connections = await ConnectionRequest.find({
            $or: [{ requester: id }, { target: id }],
        })
            .populate("requester", "email role")
            .populate("target", "email role")
            .sort({ createdAt: -1 });

        return res.json({
            success: true,
            data: connections,
        });
    } catch (error) {
        console.error("Failed to retrieve connections:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve connections",
        });
    }
};

const getMyConnections = async (req, res) => {
    req.params.id = req.user.id;
    return getConnections(req, res);
};

const createConnectionRequest = async (req, res) => {
    try {
        const { target, reason } = req.body;

        if (!target || !reason) {
            return res.status(400).json({
                success: false,
                message: "Target user and reason are required",
            });
        }

        if (!mongoose.Types.ObjectId.isValid(target)) {
            return res.status(400).json({ success: false, message: "Invalid target user" });
        }

        const targetUser = await User.findById(target);

        if (!targetUser || targetUser.account_status !== "APPROVED") {
            return res.status(404).json({ success: false, message: "Target user not found" });
        }

        const validPair =
            (req.user.role === "STARTUP" && targetUser.role === "INVESTOR") ||
            (req.user.role === "INVESTOR" && targetUser.role === "STARTUP");

        if (!validPair) {
            return res.status(400).json({
                success: false,
                message: "Connection requests can only be sent between startups and investors",
            });
        }

        const existing = await ConnectionRequest.findOne({
            requester: req.user.id,
            target,
            status: "PENDING",
        });

        if (existing) {
            return res.status(409).json({
                success: false,
                message: "You already have a pending request with this user",
            });
        }

        const connection = await ConnectionRequest.create({
            requester: req.user.id,
            target,
            reason,
        });

        return res.status(201).json({
            success: true,
            message: "Your request has been sent to TRACE for review",
            data: connection,
        });
    } catch (error) {
        console.error("Failed to create connection request:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to create connection request",
        });
    }
};

const getAllConnections = async (req, res) => {
    try {
        const { status } = req.query;
        const filter = status ? { status } : {};

        const connections = await ConnectionRequest.find(filter)
            .populate("requester", "email role")
            .populate("target", "email role")
            .sort({ createdAt: -1 });

        return res.json({ success: true, data: connections });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to retrieve connection requests",
        });
    }
};

const reviewConnection = async (req, res, status) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, message: "Invalid connection ID" });
        }

        const connection = await ConnectionRequest.findById(id)
            .populate("requester", "email role")
            .populate("target", "email role");

        if (!connection) {
            return res.status(404).json({ success: false, message: "Connection request not found" });
        }

        connection.status = status;
        connection.reviewed_by = req.user.id;
        connection.reviewed_at = new Date();
        await connection.save();

        const approved = status === "ACCEPTED";

        await notifyUser({
            user: connection.requester._id,
            title: approved ? "Introduction Request Approved" : "Introduction Request Declined",
            message: approved
                ? "TRACE has approved your introduction request. Contact details will be shared where appropriate."
                : "TRACE has reviewed your introduction request and it was not approved at this time.",
            notification_type: "CONNECTION",
            related_id: connection._id,
        });

        if (approved) {
            await notifyUser({
                user: connection.target._id,
                title: "New Introduction Approved",
                message: "TRACE has approved an introduction request involving your profile.",
                notification_type: "CONNECTION",
                related_id: connection._id,
            });
        }

        try {
            await sendEmail({
                to: connection.requester.email,
                subject: approved ? "TRACE Angel X - Introduction Approved" : "TRACE Angel X - Introduction Request Update",
                html: `<p>Your introduction request has been ${approved ? "approved" : "declined"} by TRACE Angel X.</p>`,
            });
        } catch (emailError) {
            console.error("Failed to send connection email:", emailError);
        }

        await logAdminActivity({
            admin: req.user.id,
            action: approved ? "APPROVED_CONNECTION" : "REJECTED_CONNECTION",
            details: `${connection.requester.email} -> ${connection.target.email}`,
            related_id: connection._id,
        });

        return res.json({
            success: true,
            message: `Connection request ${approved ? "approved" : "rejected"}`,
            data: connection,
        });
    } catch (error) {
        console.error("Failed to review connection request:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to review connection request",
        });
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
};
