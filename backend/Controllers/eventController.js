const mongoose = require("mongoose");
const Event = require("../models/Event");
const EventParticipant = require("../models/EventsParticipant");
const Startup = require("../models/Startup");
const Investor = require("../models/Investor");
const { notifyUsers, logAdminActivity } = require("../services/notificationService");
const { sendEmail } = require("../services/emailService");

const createEvent = async (req, res) => {
    try {
        const { target_audience, cohort, ...rest } = req.body;

        const event = await Event.create({
            ...rest,
            cohort: cohort || undefined,
            target_audience,
            created_by: req.user.id,
        });

        await logAdminActivity({
            admin: req.user.id,
            action: "CREATED_EVENT",
            details: event.event_name,
            related_id: event._id,
        });

        return res.status(201).json({ success: true, message: "Event created successfully", data: event });
    } catch (error) {
        console.error("Failed to create event:", error);

        return res.status(400).json({ success: false, message: "Failed to create event", error: error.message });
    }
};

const updateEvent = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, message: "Invalid event ID" });
        }

        const event = await Event.findByIdAndUpdate(id, req.body, { new: true, runValidators: true });

        if (!event) {
            return res.status(404).json({ success: false, message: "Event not found" });
        }

        return res.json({ success: true, message: "Event updated successfully", data: event });
    } catch (error) {
        return res.status(400).json({ success: false, message: "Failed to update event", error: error.message });
    }
};

const setEventStatus = async (req, res, status) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, message: "Invalid event ID" });
        }

        const event = await Event.findByIdAndUpdate(id, { status }, { new: true });

        if (!event) {
            return res.status(404).json({ success: false, message: "Event not found" });
        }

        await logAdminActivity({
            admin: req.user.id,
            action: `EVENT_${status}`,
            details: event.event_name,
            related_id: event._id,
        });

        return res.json({ success: true, message: `Event marked as ${status.toLowerCase()}`, data: event });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Failed to update event status" });
    }
};

const cancelEvent = (req, res) => setEventStatus(req, res, "CANCELLED");
const completeEvent = (req, res) => setEventStatus(req, res, "COMPLETED");

const getPublicEvents = async (req, res) => {
    try {
        const events = await Event.find({ status: "UPCOMING" })
            .select("event_name event_type description event_date start_time end_time venue status")
            .sort({ event_date: 1 })
            .limit(6);

        return res.json({ success: true, data: events });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Failed to retrieve events" });
    }
};

const getEvents = async (req, res) => {
    try {
        const { status } = req.query;
        const filter = {};

        if (status) filter.status = status;

        if (req.user.role !== "TRACE ADMIN") {
            filter.target_audience = req.user.role;
        }

        const events = await Event.find(filter)
            .populate("cohort", "cohort_name year")
            .sort({ event_date: 1 });

        return res.json({ success: true, data: events });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Failed to retrieve events" });
    }
};

const getEvent = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, message: "Invalid event ID" });
        }

        const event = await Event.findById(id).populate("cohort", "cohort_name year");

        if (!event) {
            return res.status(404).json({ success: false, message: "Event not found" });
        }

        return res.json({ success: true, data: event });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Failed to retrieve event" });
    }
};

const getMyEvents = async (req, res) => {
    try {
        const participations = await EventParticipant.find({ user: req.user.id }).select("event attendece_status");
        const eventIds = participations.map((p) => p.event);

        const events = await Event.find({ _id: { $in: eventIds } })
            .populate("cohort", "cohort_name year")
            .sort({ event_date: 1 });

        const data = events.map((event) => {
            const participation = participations.find((p) => String(p.event) === String(event._id));
            return { ...event.toObject(), attendece_status: participation ? participation.attendece_status : undefined };
        });

        return res.json({ success: true, data });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Failed to retrieve your events" });
    }
};

const registerForEvent = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, message: "Invalid event ID" });
        }

        const event = await Event.findById(id);

        if (!event) {
            return res.status(404).json({ success: false, message: "Event not found" });
        }

        let participant = await EventParticipant.findOne({ event: id, user: req.user.id });

        if (participant) {
            participant.attendece_status = "REGISTERED";
            participant.registered_at = new Date();
            await participant.save();
        } else {
            participant = await EventParticipant.create({
                event: id,
                user: req.user.id,
                attendece_status: "REGISTERED",
                registered_at: new Date(),
            });
        }

        return res.json({ success: true, message: "You are registered for this event", data: participant });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Failed to register for event" });
    }
};

const addEventMaterials = async (req, res) => {
    try {
        const { id } = req.params;
        const { photos, materials } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, message: "Invalid event ID" });
        }

        const update = {};
        if (photos) update.$push = { ...(update.$push || {}), photos: { $each: photos } };
        if (materials) update.$push = { ...(update.$push || {}), materials: { $each: materials } };

        const event = await Event.findByIdAndUpdate(id, update, { new: true });

        if (!event) {
            return res.status(404).json({ success: false, message: "Event not found" });
        }

        return res.json({ success: true, message: "Event updated", data: event });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Failed to update event materials" });
    }
};

const notifyParticipants = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, message: "Invalid event ID" });
        }

        const event = await Event.findById(id);

        if (!event) {
            return res.status(404).json({ success: false, message: "Event not found" });
        }

        let userIds = [];

        if (event.target_audience && event.target_audience.length > 0) {
            const [startups, investors] = await Promise.all([
                event.target_audience.includes("STARTUP") ? Startup.find().select("user") : [],
                event.target_audience.includes("INVESTOR") ? Investor.find().select("user") : [],
            ]);
            userIds = [...startups.map((s) => s.user), ...investors.map((i) => i.user)];
        } else {
            const participants = await EventParticipant.find({ event: id }).select("user");
            userIds = participants.map((p) => p.user);
        }

        if (userIds.length === 0) {
            return res.status(404).json({ success: false, message: "No participants found to notify" });
        }

        await notifyUsers(userIds, {
            title: "New Event Scheduled",
            message: `${event.event_name} has been scheduled. Check the events page for details.`,
            notification_type: "EVENT",
            related_id: event._id,
        });

        await EventParticipant.updateMany({ event: id }, { notified: true });

        return res.json({ success: true, message: `Notified ${userIds.length} participant(s)` });
    } catch (error) {
        console.error("Failed to notify participants:", error);

        return res.status(500).json({ success: false, message: "Failed to notify participants" });
    }
};

module.exports = {
    createEvent,
    updateEvent,
    cancelEvent,
    completeEvent,
    getPublicEvents,
    getEvents,
    getEvent,
    getMyEvents,
    registerForEvent,
    addEventMaterials,
    notifyParticipants,
};
