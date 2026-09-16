const mongoose = require("mongoose");
const Document = require("../models/Document");
const { notifyUsers, logAdminActivity } = require("../services/notificationService");

const canAccessDocument = (doc, userId, role) => {
    if (role === "TRACE ADMIN") return true;
    if (String(doc.owner) === String(userId)) return true;
    if (String(doc.uploaded_by) === String(userId)) return true;
    return doc.visible_to.some((id) => String(id) === String(userId));
};

const uploadDocument = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ success: false, message: "A file is required" });
        }

        const { title, category, related_startup, related_investor, visible_to } = req.body;

        const visibleToList = Array.isArray(visible_to)
            ? visible_to
            : typeof visible_to === "string" && visible_to.length > 0
            ? visible_to.split(",")
            : [];

        const document = await Document.create({
            title: title || req.file.originalname,
            category,
            file_url: `/uploads/${req.file.filename}`,
            file_name: req.file.originalname,
            mime_type: req.file.mimetype,
            owner: req.user.id,
            uploaded_by: req.user.id,
            related_startup: related_startup || undefined,
            related_investor: related_investor || undefined,
            visible_to: visibleToList,
            status: category === "NDA" || category === "MOU" ? "PENDING_SIGNATURE" : "ACTIVE",
        });

        if (visibleToList.length > 0) {
            await notifyUsers(visibleToList, {
                title: "New Document Available",
                message: `A new ${category || "document"} "${document.title}" has been shared with you.`,
                notification_type: "DOCUMENT",
                related_id: document._id,
            });
        }

        return res.status(201).json({ success: true, message: "Document uploaded", data: document });
    } catch (error) {
        console.error("Failed to upload document:", error);

        return res.status(500).json({ success: false, message: "Failed to upload document" });
    }
};

const getMyDocuments = async (req, res) => {
    try {
        const { category } = req.query;

        const filter = {
            $or: [{ owner: req.user.id }, { uploaded_by: req.user.id }, { visible_to: req.user.id }],
        };

        if (category) filter.category = category;

        const documents = await Document.find(filter)
            .populate("owner", "email role")
            .populate("related_startup", "startup_name")
            .populate("related_investor", "full_name")
            .sort({ createdAt: -1 });

        return res.json({ success: true, data: documents });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Failed to retrieve documents" });
    }
};

const getAllDocuments = async (req, res) => {
    try {
        const { category } = req.query;
        const filter = category ? { category } : {};

        const documents = await Document.find(filter)
            .populate("owner", "email role")
            .populate("related_startup", "startup_name")
            .populate("related_investor", "full_name")
            .sort({ createdAt: -1 });

        return res.json({ success: true, data: documents });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Failed to retrieve documents" });
    }
};

const getDocument = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, message: "Invalid document ID" });
        }

        const document = await Document.findById(id)
            .populate("owner", "email role")
            .populate("related_startup", "startup_name")
            .populate("related_investor", "full_name");

        if (!document) {
            return res.status(404).json({ success: false, message: "Document not found" });
        }

        if (!canAccessDocument(document, req.user.id, req.user.role)) {
            return res.status(403).json({ success: false, message: "You do not have permission to view this document" });
        }

        return res.json({ success: true, data: document });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Failed to retrieve document" });
    }
};

const signDocument = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, message: "Invalid document ID" });
        }

        const document = await Document.findById(id);

        if (!document) {
            return res.status(404).json({ success: false, message: "Document not found" });
        }

        if (!canAccessDocument(document, req.user.id, req.user.role)) {
            return res.status(403).json({ success: false, message: "You do not have permission to sign this document" });
        }

        if (!document.signed_by.some((id) => String(id) === String(req.user.id))) {
            document.signed_by.push(req.user.id);
        }

        document.status = "SIGNED";
        await document.save();

        await logAdminActivity({
            admin: req.user.id,
            action: "SIGNED_DOCUMENT",
            details: document.title,
            related_id: document._id,
        });

        return res.json({ success: true, message: "Document signed", data: document });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Failed to sign document" });
    }
};

module.exports = {
    uploadDocument,
    getMyDocuments,
    getAllDocuments,
    getDocument,
    signDocument,
};
