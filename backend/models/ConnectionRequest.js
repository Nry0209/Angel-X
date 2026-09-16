const mongoose = require("mongoose");

const connectionRequestSchema = new mongoose.Schema(
    {
requester: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
},

target: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
},

reason: {
    type: String,
    required: true,
},

status: {
    type: String,
    enum: ["PENDING", "ACCEPTED", "REJECTED"],
    default: "PENDING",
},

reviewed_by: Date,
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model("ConnectionRequest", connectionRequestSchema);