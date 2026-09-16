const mongoose = require("mongoose");
const ConnectionRequest = require("../models/ConnectionRequest");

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

module.exports = {
    getConnections,
};