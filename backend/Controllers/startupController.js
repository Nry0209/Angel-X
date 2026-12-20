const mongoose = require("mongoose");
const Startup = require("../models/Startup");
const CohortApplication = require("../models/CohortApplication");
const User = require("../models/User");
const ConnectionRequest = require("../models/ConnectionRequest");

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const normalizeStartupName = (value) => String(value || "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
const safeExternalUrl = (value) => /^https?:\/\/\S+$/i.test(String(value || "").trim())
    ? String(value).trim()
    : undefined;

const publicStartup = (startup, category, connectionStatus) => {
    const data = {
        _id: startup._id,
        record_type: "STARTUP_PROFILE",
        startup_name: startup.startup_name,
        logo_url: startup.logo_url,
        industry: startup.industry,
        location: startup.location,
        description: startup.description,
        problem: startup.problem,
        solution: startup.solution,
        product_service: startup.product_service,
        target_market: startup.target_market,
        business_model: startup.business_model,
        competitors: startup.competitors,
        current_achievements: startup.current_achievements,
        demo_url: startup.demo_url,
        startup_stage: startup.startup_stage,
        readiness_category: startup.readiness_category,
        investment_seeking: startup.investment_seeking,
        funding_stage: startup.funding_stage,
        programme_sources: startup.programme_sources,
        cohort_year: startup.cohort?.year,
        directory_category: category,
        evaluation_status: category === "ANGEL_X_CURATED" ? startup.evaluation_status : undefined,
        contact_access_status: connectionStatus || null,
    };

    if (startup.equity_visibility_approved) {
        data.equity_percentage = startup.equity_percentage;
    }
    if (startup.investment_amount_visibility_approved) {
        data.investment_amount = startup.investment_amount;
    }
    if (category === "ANGEL_X_CURATED" && startup.pitch_visibility_approved) {
        data.approved_pitch_deck = startup.approved_pitch_deck;
    }
    if (connectionStatus === "ACCEPTED") {
        data.official_email = startup.official_email;
        data.phone = startup.phone;
    }

    return data;
};

const publicCohortApplication = (application) => ({
    _id: application._id,
    record_type: "COHORT_APPLICATION",
    startup_name: application.business_name,
    description: application.elevator_pitch,
    website_or_social: safeExternalUrl(application.website_or_social),
    demo_video_url: safeExternalUrl(application.demo_video_url),
    investment_sought_lkr: application.investment_sought_lkr,
    equity_offered_percent: application.equity_offered_percent,
    gross_sales_revenue_ytd_a: application.gross_sales_revenue_ytd_a,
    gross_sales_revenue_ytd_b: application.gross_sales_revenue_ytd_b,
    use_of_funds_and_vision: application.use_of_funds_and_vision,
    investment_seeking: Boolean(application.investment_sought_lkr),
    cohort_year: application.cohort_year,
    directory_category: "ANGEL_X_CURATED",
    evaluation_status: "PITCHING_SELECTED",
    contact_access_status: null,
});

const visibleFilter = (category) => {
    if (category === "ANGEL_X_CURATED") {
        return {
            investor_directory_visibility: { $in: ["ANGEL_X_CURATED", "BOTH"] },
            investor_visibility_consent: true,
            evaluation_status: "PITCHING_SELECTED",
        };
    }
    return {
        investor_directory_visibility: { $in: ["TRACE_NETWORK", "BOTH"] },
        investor_visibility_consent: true,
    };
};

const isEligible = async (startup, category) => {
    if (
        !startup ||
        !startup.investor_visibility_consent ||
        !startup.startup_name?.trim() ||
        !startup.industry?.trim() ||
        !startup.description?.trim() ||
        !startup.product_service?.trim() ||
        !startup.startup_stage ||
        !["OPERATING_GROWTH_READY", "PRODUCT_LAUNCH_READY"].includes(startup.readiness_category)
    ) return false;
    if (category === "ANGEL_X_CURATED") {
        return (
            ["ANGEL_X_CURATED", "BOTH"].includes(startup.investor_directory_visibility) &&
            startup.evaluation_status === "PITCHING_SELECTED"
        );
    }
    return ["TRACE_NETWORK", "BOTH"].includes(startup.investor_directory_visibility);
};

const getStartups = async (req, res) => {
    try {
        const startups = await Startup.find()
            .populate("user", "email account_status role")
            .populate("cohort", "cohort_name year")
            .sort({ createdAt: -1 });
        return res.json({ success: true, data: startups });
    } catch (error) {
        console.error("Failed to retrieve startups:", error);
        return res.status(500).json({ success: false, message: "Failed to retrieve startups" });
    }
};

const getStartupDirectory = async (req, res) => {
    try {
        const category = req.query.category === "ANGEL_X_CURATED" ? "ANGEL_X_CURATED" : "TRACE_NETWORK";
        const { industry, startup_stage, source, location, readiness_category, search } = req.query;
        const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
        const limit = Math.min(50, Math.max(1, Number.parseInt(req.query.limit, 10) || 12));
        const approvedUsers = await User.find({ role: "STARTUP", account_status: "APPROVED" }).distinct("_id");
        const filter = {
            user: { $in: approvedUsers },
            ...visibleFilter(category),
            startup_name: { $exists: true, $ne: "" },
            industry: { $exists: true, $ne: "" },
            description: { $exists: true, $ne: "" },
            product_service: { $exists: true, $ne: "" },
            startup_stage: { $exists: true, $ne: "" },
            readiness_category: { $in: ["OPERATING_GROWTH_READY", "PRODUCT_LAUNCH_READY"] },
        };

        if (industry) filter.industry = industry;
        if (startup_stage) filter.startup_stage = startup_stage;
        if (source) filter.programme_sources = source;
        if (location) filter.location = new RegExp(escapeRegex(location), "i");
        if (readiness_category) filter.readiness_category = readiness_category;
        if (search) {
            const searchPattern = new RegExp(escapeRegex(search), "i");
            filter.$or = [
                { startup_name: searchPattern },
                { industry: searchPattern },
                { product_service: searchPattern },
            ];
        }

        if (category === "ANGEL_X_CURATED") {
            const canIncludeCohortApplications = !industry &&
                !startup_stage &&
                !location &&
                !readiness_category &&
                (!source || source === "ANGEL_X");
            const applicationFilter = { selection_stages: "ANGEL_X_FINALIST" };
            if (search) {
                const searchPattern = new RegExp(escapeRegex(search), "i");
                applicationFilter.$or = [
                    { business_name: searchPattern },
                    { elevator_pitch: searchPattern },
                ];
            }
            const [startupProfiles, cohortApplications] = await Promise.all([
                Startup.find(filter).populate("cohort", "cohort_name year").sort({ startup_name: 1 }).lean(),
                canIncludeCohortApplications
                    ? CohortApplication.find(applicationFilter)
                        .select("business_name elevator_pitch website_or_social demo_video_url investment_sought_lkr equity_offered_percent gross_sales_revenue_ytd_a gross_sales_revenue_ytd_b use_of_funds_and_vision cohort_year")
                        .sort({ business_name: 1 })
                        .lean()
                    : [],
            ]);
            const applicationDetails = [
                "elevator_pitch",
                "website_or_social",
                "demo_video_url",
                "investment_sought_lkr",
                "equity_offered_percent",
                "gross_sales_revenue_ytd_a",
                "gross_sales_revenue_ytd_b",
                "use_of_funds_and_vision",
            ];
            const applicationCompleteness = (application) => applicationDetails
                .filter((field) => String(application[field] || "").trim()).length;
            const applicationsByStartup = new Map();
            for (const application of cohortApplications) {
                const key = `${application.cohort_year}:${normalizeStartupName(application.business_name)}`;
                const current = applicationsByStartup.get(key);
                if (!current || applicationCompleteness(application) > applicationCompleteness(current)) {
                    applicationsByStartup.set(key, application);
                }
            }
            const profileKeys = new Set(startupProfiles.map((startup) =>
                `${startup.cohort?.year || ""}:${normalizeStartupName(startup.startup_name)}`
            ));
            const curatedEntries = [
                ...startupProfiles.map((startup) => publicStartup(startup, category)),
                ...Array.from(applicationsByStartup.values())
                    .filter((application) => !profileKeys.has(
                        `${application.cohort_year}:${normalizeStartupName(application.business_name)}`
                    ))
                    .map(publicCohortApplication),
            ].sort((a, b) => {
                const cohortDifference = Number(b.cohort_year || 0) - Number(a.cohort_year || 0);
                return cohortDifference || a.startup_name.localeCompare(b.startup_name);
            });
            const total = curatedEntries.length;
            const startups = curatedEntries.slice((page - 1) * limit, page * limit);
            return res.json({
                success: true,
                data: startups,
                pagination: { page, limit, total, pages: Math.ceil(total / limit) },
            });
        }

        const [total, startups] = await Promise.all([
            Startup.countDocuments(filter),
            Startup.find(filter)
                .populate("cohort", "cohort_name year")
                .sort({ startup_name: 1 })
                .skip((page - 1) * limit)
                .limit(limit),
        ]);
        return res.json({
            success: true,
            data: startups.map((startup) => publicStartup(startup, category)),
            pagination: { page, limit, total, pages: Math.ceil(total / limit) },
        });
    } catch (error) {
        console.error("Failed to retrieve startup directory:", error);
        return res.status(500).json({ success: false, message: "Failed to retrieve startup directory" });
    }
};

const getStartupById = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, message: "Invalid startup ID" });
        }
        const category = req.query.category === "ANGEL_X_CURATED" ? "ANGEL_X_CURATED" : "TRACE_NETWORK";
        const startup = await Startup.findById(id).populate("user", "account_status role").populate("cohort", "cohort_name year");
        if (!startup) {
            if (req.user.role === "INVESTOR" && category === "ANGEL_X_CURATED") {
                const application = await CohortApplication.findOne({
                    _id: id,
                    selection_stages: "ANGEL_X_FINALIST",
                })
                    .select("business_name elevator_pitch website_or_social demo_video_url investment_sought_lkr equity_offered_percent gross_sales_revenue_ytd_a gross_sales_revenue_ytd_b use_of_funds_and_vision cohort_year")
                    .lean();
                if (application) {
                    return res.json({ success: true, data: publicCohortApplication(application) });
                }
            }
            return res.status(404).json({ success: false, message: "Startup not found" });
        }

        const isAdmin = req.user.role === "TRACE ADMIN";
        const isOwner = String(startup.user?._id) === String(req.user.id);
        if (isAdmin) return res.json({ success: true, data: startup });
        if (isOwner) return res.json({ success: true, data: startup });

        if (req.user.role !== "INVESTOR" || startup.user?.account_status !== "APPROVED") {
            return res.status(404).json({ success: false, message: "Startup not found" });
        }

        if (!(await isEligible(startup, category))) {
            return res.status(404).json({ success: false, message: "Startup not found" });
        }

        const request = await ConnectionRequest.findOne({
            requester: req.user.id,
            target: startup.user._id,
        }).sort({ createdAt: -1 }).select("status investor_consent startup_consent");
        const approved = request?.status === "ACCEPTED" &&
            request.investor_consent === true &&
            request.startup_consent === true;

        return res.json({
            success: true,
            data: publicStartup(startup, category, approved ? "ACCEPTED" : request?.status),
        });
    } catch (error) {
        console.error("Failed to retrieve startup:", error);
        return res.status(500).json({ success: false, message: "Failed to retrieve startup" });
    }
};

const updateStartupAdmin = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, message: "Invalid startup ID" });
        }

        const allowed = [
            "startup_name", "founder_name", "co_founders", "company_registration_number",
            "official_email", "phone", "website", "linkedin_url", "logo_url", "location",
            "industry", "description", "problem", "solution", "product_service", "target_market",
            "business_model", "competitors", "current_achievements", "demo_url", "startup_stage",
            "investment_seeking", "investment_amount", "equity_percentage", "equity_negotiable",
            "previous_investment", "funding_stage", "revenue_ytd", "investment_use",
            "funding_requirements", "readiness_category", "programme_sources",
            "investor_directory_visibility",
            "equity_visibility_approved", "investment_amount_visibility_approved",
            "pitch_visibility_approved", "evaluation_status", "pitch_status",
        ];
        const updates = Object.fromEntries(Object.entries(req.body).filter(([key]) => allowed.includes(key)));
        const visibility = updates.investor_directory_visibility;
        const existingStartup = visibility && visibility !== "HIDDEN"
            ? await Startup.findById(id).select("investor_visibility_consent")
            : null;
        if (visibility && visibility !== "HIDDEN" && !existingStartup?.investor_visibility_consent) {
            return res.status(400).json({
                success: false,
                message: "Explicit startup consent is required before investor-directory visibility is enabled",
            });
        }
        const startup = await Startup.findByIdAndUpdate(id, updates, { new: true, runValidators: true });
        if (!startup) return res.status(404).json({ success: false, message: "Startup not found" });
        return res.json({ success: true, message: "Startup updated successfully", data: startup });
    } catch (error) {
        return res.status(400).json({ success: false, message: "Startup update failed", error: error.message });
    }
};

module.exports = { getStartups, getStartupDirectory, getStartupById, updateStartupAdmin };
