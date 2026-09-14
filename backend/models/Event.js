const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema(
    {
        cohort: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Cohort",
        },

        event_name: {
            type: String,
            required: true,
        },

        event_type: {
            type: String,
            enum: [
                "KICKOFF",
                "CAPACITY_BUILDING",
                "MINI_PITCH",
                "INVESTOR_SESSION",
                "STARTUP_SESSION",
                "ANGELS_MEETUP",
                "CLOSED_DOOR_PITCH",
                "NEGOTIATION",
                "OTHER",
            ],
        },

        descrption: String,
        event_date: Date,
        start_time: String,
        end_time: String,
        venue: String,
        meeting_link: String,
        speaker:String,
        status: {
            type: String,
            enum: [
                "UPCOMING",
                "ONGOING",
                "COMPLETED"
            ],
            default: "UPCOMING",
        },
            created_by: {
                type: mongoose.Schema.Types.ObjectId,
                ref: "User",
                required: true,
        },  
    },
    
    {
        timestamps: true,
    }
);

module.exports = mongoose.model("Event", eventSchema);