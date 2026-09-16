const mongoose = require("mongoose");
const Inquiry = require("../models/Inquiry");
const { notifyUser, logAdminActivity } = require("../services/notificationService");
const { sendEmail } = require("../services/emailService");

const createInquiry = async (req, res) => {
    try {
        const { category, subject, message } = req.body;

        if (!subject || !message) {
            return res.status(400).json({
                success: false,
                message: "Subject and message are required",
            });
        }

        const inquiry = await Inquiry.create({
            user: req.user.id,
            category,
            subject,
            message,
            attachment_url: req.file ? `/uploads/${req.file.filename}` : undefined,
            attachment_name: req.file ? req.file.originalname : undefined,
        });

        return res.status(201).json({
            success: true,
            message: "Your inquiry has been submitted",
            data: inquiry,
        });
    } catch (error) {
        console.error("Failed to create inquiry:", error);

        return res.status(500).json({ success: false, message: "Failed to submit inquiry" });
    }
};

const getMyInquiries = async (req, res) => {
    try {
        const inquiries = await Inquiry.find({ user: req.user.id }).sort({ createdAt: -1 });

        return res.json({ success: true, data: inquiries });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Failed to retrieve inquiries" });
    }
};

const getAllInquiries = async (req, res) => {
    try {
        const { status } = req.query;
        const filter = status ? { status } : {};

        const inquiries = await Inquiry.find(filter)
            .populate("user", "email role")
            .sort({ createdAt: -1 });

        return res.json({ success: true, data: inquiries });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Failed to retrieve inquiries" });
    }
};

const getInquiry = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, message: "Invalid inquiry ID" });
        }

        const inquiry = await Inquiry.findById(id).populate("user", "email role");

        if (!inquiry) {
            return res.status(404).json({ success: false, message: "Inquiry not found" });
        }

        const isOwner = String(inquiry.user._id) === String(req.user.id);
        const isAdmin = req.user.role === "TRACE ADMIN";

        if (!isOwner && !isAdmin) {
            return res.status(403).json({ success: false, message: "You do not have permission to view this inquiry" });
        }

        return res.json({ success: true, data: inquiry });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Failed to retrieve inquiry" });
    }
};

const respondToInquiry = async (req, res) => {
    try {
        const { id } = req.params;
        const { message, status } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, message: "Invalid inquiry ID" });
        }

        if (!message) {
            return res.status(400).json({ success: false, message: "Response message is required" });
        }

        const inquiry = await Inquiry.findById(id).populate("user", "email role");

        if (!inquiry) {
            return res.status(404).json({ success: false, message: "Inquiry not found" });
        }

        inquiry.responses.push({
            message,
            responded_by: req.user.id,
        });
        inquiry.status = status || "RESPONDED";
        inquiry.assigned_admin = req.user.id;
        await inquiry.save();

        await notifyUser({
            user: inquiry.user._id,
            title: "TRACE Responded to Your Inquiry",
            message: `Your inquiry "${inquiry.subject}" has received a response.`,
            notification_type: "INQUIRY",
            related_id: inquiry._id,
        });

        try {
            await sendEmail({
                to: inquiry.user.email,
                subject: `TRACE Angel X - Re: ${inquiry.subject}`,
                html: `<p>${message}</p>`,
            });
        } catch (emailError) {
            console.error("Failed to send inquiry response email:", emailError);
        }

        await logAdminActivity({
            admin: req.user.id,
            action: "RESPONDED_TO_INQUIRY",
            details: inquiry.subject,
            related_id: inquiry._id,
        });

        return res.json({ success: true, message: "Response sent", data: inquiry });
    } catch (error) {
        console.error("Failed to respond to inquiry:", error);

        return res.status(500).json({ success: false, message: "Failed to respond to inquiry" });
    }
};

const updateInquiryStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, message: "Invalid inquiry ID" });
        }

        const inquiry = await Inquiry.findByIdAndUpdate(id, { status }, { new: true });

        if (!inquiry) {
            return res.status(404).json({ success: false, message: "Inquiry not found" });
        }

        return res.json({ success: true, message: "Inquiry status updated", data: inquiry });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Failed to update inquiry status" });
    }
};

module.exports = {
    createInquiry,
    getMyInquiries,
    getAllInquiries,
    getInquiry,
    respondToInquiry,
    updateInquiryStatus,
};
