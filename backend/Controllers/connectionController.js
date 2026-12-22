const mongoose = require("mongoose");
const ConnectionRequest = require("../models/ConnectionRequest");
const InvestmentOpportunity = require("../models/InvestmentOpportunity");
const User = require("../models/User");
const Startup = require("../models/Startup");
const Investor = require("../models/Investor");
const CohortApplication = require("../models/CohortApplication");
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

const investorProfileView = (investor) => {
    if (!investor) return undefined;
    return {
        full_name: investor.full_name,
        organization: investor.organization,
        designation: investor.designation,
        location: investor.location,
        country: investor.country,
        city: investor.city,
        bio: investor.bio,
        investment_experience: investor.investment_experience,
        has_prior_investment_experience: investor.has_prior_investment_experience,
        investment_domains: investor.investment_domains,
        investment_domain_other: investor.investment_domain_other,
        preferred_sectors: investor.preferred_sectors,
        preferred_sector_other: investor.preferred_sector_other,
        investment_stages: investor.investment_stages,
        investment_stage_other: investor.investment_stage_other,
        investment_ticket_size: investor.investment_ticket_size,
        investment_ticket_size_other: investor.investment_ticket_size_other,
        investment_range_min: investor.investment_range_min,
        investment_range_max: investor.investment_range_max,
        investment_capacity: investor.investment_capacity,
        geographic_interests: investor.geographic_interests,
        geographic_interest_other: investor.geographic_interest_other,
        areas_of_expertise: investor.areas_of_expertise,
        expertise_other: investor.expertise_other,
        strategic_contributions: investor.strategic_contributions,
        strategic_support_other: investor.strategic_support_other,
    };
};

const memberView = (connection, userId, investorProfile) => {
    const disclose = isApprovedIntroduction(connection);
    const requesterIsViewer = String(connection.requester?._id || connection.requester) === String(userId);
    const targetIsViewer = String(connection.target?._id || connection.target) === String(userId);
    const curatedStartupViewer = connection.source === "ANGEL_X" &&
        targetIsViewer &&
        connection.target?.role === "STARTUP";
    const canViewInvestorProfile = curatedStartupViewer &&
        connection.investor_consent === true &&
        ["STARTUP_CONSENT_PENDING", "ACCEPTED"].includes(connection.status);
    return {
        _id: connection._id,
        requester: participantView(connection.requester, (disclose && !curatedStartupViewer) || requesterIsViewer),
        target: participantView(connection.target, disclose || targetIsViewer),
        investor_profile: canViewInvestorProfile ? investorProfileView(investorProfile) : undefined,
        cohort_application: connection.cohort_application
            ? {
                _id: connection.cohort_application._id,
                business_name: connection.cohort_application.business_name,
                cohort_year: connection.cohort_application.cohort_year,
            }
            : undefined,
        reason: requesterIsViewer || disclose ? connection.reason : undefined,
        source: connection.source,
        status: connection.status,
        startup_consent: targetIsViewer ? connection.startup_consent : undefined,
        contact_requested_at: curatedStartupViewer && disclose ? connection.contact_requested_at : undefined,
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
            .populate("cohort_application", "business_name cohort_year")
            .sort({ createdAt: -1 });
        let data = connections;
        if (req.user.role !== "TRACE ADMIN") {
            const curatedConnections = connections.filter((connection) =>
                req.user.role === "STARTUP" &&
                connection.source === "ANGEL_X" &&
                String(connection.target?._id || connection.target) === String(req.user.id) &&
                connection.investor_consent === true &&
                ["STARTUP_CONSENT_PENDING", "ACCEPTED"].includes(connection.status)
            );
            const investorUserIds = curatedConnections.map((connection) => connection.requester?._id || connection.requester);
            const investors = investorUserIds.length
                ? await Investor.find({ user: { $in: investorUserIds } })
                    .select("user full_name organization designation location country city bio investment_experience has_prior_investment_experience investment_domains investment_domain_other preferred_sectors preferred_sector_other investment_stages investment_stage_other investment_ticket_size investment_ticket_size_other investment_range_min investment_range_max investment_capacity geographic_interests geographic_interest_other areas_of_expertise expertise_other strategic_contributions strategic_support_other")
                    .lean()
                : [];
            const investorsByUser = new Map(investors.map((investor) => [String(investor.user), investor]));
            data = connections.map((connection) => {
                const requesterId = String(connection.requester?._id || connection.requester);
                return memberView(connection, req.user.id, investorsByUser.get(requesterId));
            });
        }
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
        const {
            target,
            cohort_application: cohortApplicationId,
            reason,
            source = "ANGEL_X",
            investor_consent,
        } = req.body;
        const investor = await Investor.findOne({ user: req.user.id }).select("nda_status").lean();
        if (investor?.nda_status !== "SIGNED") {
            return res.status(403).json({ success: false, message: "Sign the TRACE NDA before requesting a startup introduction" });
        }
        const hasStartupTarget = Boolean(target);
        const hasCohortApplicationTarget = Boolean(cohortApplicationId);
        if (hasStartupTarget === hasCohortApplicationTarget) {
            return res.status(400).json({ success: false, message: "Provide exactly one startup to contact" });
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

        let startup;
        let targetUser;
        let cohortApplication;
        if (hasCohortApplicationTarget) {
            if (source !== "ANGEL_X" || !mongoose.Types.ObjectId.isValid(cohortApplicationId)) {
                return res.status(400).json({ success: false, message: "Invalid curated startup request" });
            }
            cohortApplication = await CohortApplication.findOne({
                _id: cohortApplicationId,
                selection_stages: "ANGEL_X_FINALIST",
            }).select("_id");
            if (!cohortApplication) {
                return res.status(404).json({ success: false, message: "Startup not found" });
            }
        } else {
            if (!mongoose.Types.ObjectId.isValid(target)) {
                return res.status(400).json({ success: false, message: "A valid startup is required" });
            }
            startup = await Startup.findById(target);
            targetUser = startup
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
        }

        const duplicateFilter = {
            requester: req.user.id,
            status: { $nin: ["REJECTED", "CLOSED"] },
        };
        if (cohortApplication) duplicateFilter.cohort_application = cohortApplication._id;
        else duplicateFilter.target = targetUser._id;
        const duplicate = await ConnectionRequest.findOne(duplicateFilter);
        if (duplicate) {
            return res.status(409).json({ success: false, message: "An active interest request already exists" });
        }

        const connectionData = {
            requester: req.user.id,
            source,
            reason: String(reason || "Investor interest").trim().slice(0, 2000),
            status: "UNDER_REVIEW",
            investor_consent: true,
            investor_consented_at: new Date(),
        };
        if (cohortApplication) connectionData.cohort_application = cohortApplication._id;
        else connectionData.target = targetUser._id;
        const connection = await ConnectionRequest.create(connectionData);

        const admins = await User.find({ role: "TRACE ADMIN", account_status: "APPROVED" }).select("_id");
        const notifications = [
            notifyUsers(admins.map((admin) => admin._id), {
                title: cohortApplication ? "New Startup Contact Request" : "New Angel Interest",
                message: cohortApplication
                    ? "An investor requested contact details for an Angel X finalist. Review it in Connection Requests."
                    : "A TRACE investor expressed interest in a startup. Review it in Connection Requests.",
                notification_type: "CONNECTION",
                related_id: connection._id,
            }),
        ];
        if (targetUser) {
            notifications.push(notifyUser({
                user: targetUser._id,
                title: "Angel Interest Received",
                message: "An Angel expressed interest in your startup. TRACE will review the request before sharing identities.",
                notification_type: "CONNECTION",
                related_id: connection._id,
            }));
        }
        await Promise.all(notifications);

        return res.status(201).json({
            success: true,
            message: cohortApplication
                ? "Your contact request has been sent to TRACE for review"
                : "Your interest has been sent to TRACE for review",
            data: connection,
        });
    } catch (error) {
        console.error("Failed to create investor interest:", error);
        return res.status(500).json({ success: false, message: "Failed to create Angel interest" });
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
            .populate("cohort_application", "business_name cohort_year contact_email submission_email phone")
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
            .populate("target", "email role")
            .populate("cohort_application", "business_name cohort_year");
        if (!connection) return res.status(404).json({ success: false, message: "Connection request not found" });
        if (!["UNDER_REVIEW", "PENDING", "INTEREST_EXPRESSED"].includes(connection.status)) {
            return res.status(409).json({ success: false, message: "This request has already been reviewed" });
        }

        const isCohortApplicationRequest = Boolean(connection.cohort_application);
        connection.status = status === "ACCEPTED"
            ? (isCohortApplicationRequest ? "ACCEPTED" : "STARTUP_CONSENT_PENDING")
            : "REJECTED";
        connection.reviewed_by = req.user.id;
        connection.reviewed_at = new Date();
        if (req.body.admin_notes !== undefined) connection.admin_notes = String(req.body.admin_notes).slice(0, 2000);
        await connection.save();

        if (!isCohortApplicationRequest) {
            await notifyUser({
                user: connection.target._id,
                title: status === "ACCEPTED" ? "Startup Consent Requested" : "Angel Interest Reviewed",
                message: status === "ACCEPTED"
                    ? "TRACE approved an investor interest for the next step. Review and consent to an introduction."
                    : "TRACE reviewed an investor interest and will not proceed with an introduction.",
                notification_type: "CONNECTION",
                related_id: connection._id,
            });
        }
        await notifyUser({
            user: connection.requester._id,
            title: status === "ACCEPTED" ? "Contact Request Approved" : "Interest Request Update",
            message: status === "ACCEPTED"
                ? (isCohortApplicationRequest
                    ? "TRACE approved your contact request. An admin will coordinate the contact details manually."
                    : "TRACE has reviewed your interest and is seeking startup consent before deciding on an introduction.")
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
        return res.json({ success: true, message: "Angel interest reviewed", data: connection });
    } catch (error) {
        console.error("Failed to review investor interest:", error);
        return res.status(500).json({ success: false, message: "Failed to review Angel interest" });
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

const requestInvestorContact = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ success: false, message: "Invalid connection ID" });
        }
        const connection = await ConnectionRequest.findOne({
            _id: req.params.id,
            target: req.user.id,
            source: "ANGEL_X",
            status: "ACCEPTED",
            investor_consent: true,
            startup_consent: true,
        });
        if (!connection) {
            return res.status(404).json({ success: false, message: "Approved curated introduction not found" });
        }
        if (connection.contact_requested_at) {
            return res.status(409).json({ success: false, message: "Contact details have already been requested from TRACE" });
        }
        const [startup, investor, admins] = await Promise.all([
            Startup.findOne({ user: req.user.id }).select("startup_name"),
            Investor.findOne({ user: connection.requester }).select("full_name"),
            User.find({ role: "TRACE ADMIN", account_status: "APPROVED" }).select("_id"),
        ]);
        if (!startup || !investor) {
            return res.status(409).json({ success: false, message: "Participant profile is unavailable" });
        }

        connection.contact_requested_at = new Date();
        await connection.save();
        await notifyUsers(admins.map((admin) => admin._id), {
            title: "Startup Requested Angel Contact",
            message: `${startup.startup_name} requested contact details for Angel ${investor.full_name}. Please coordinate the introduction manually.`,
            notification_type: "CONNECTION",
            related_id: connection._id,
        });
        return res.json({
            success: true,
            message: "TRACE has been notified to coordinate the contact manually",
            data: { contact_requested_at: connection.contact_requested_at },
        });
    } catch (error) {
        console.error("Failed to request investor contact:", error);
        return res.status(500).json({ success: false, message: "Failed to request Angel contact" });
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
    requestInvestorContact,
};
