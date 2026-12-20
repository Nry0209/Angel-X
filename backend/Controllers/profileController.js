const Startup = require("../models/Startup");
const Investor = require("../models/Investor");

const getMyProfile = async (req, res) => {
    try{
        if (req.user.role === "STARTUP") {
            const startup = await Startup.findOne ({
                user: req.user.id,
            }).populate("user", "email account_status role");

            return res.json({
                success: true,
                data: startup,
            });
        }

        if (req.user.role === "INVESTOR") {
            const investor = await Investor.findOne ({
                user: req.user.id,
            }).populate("user", "email account_status role");

            return res.json({
                success: true,
                data: investor,
            });
        }

        return res.status(400).json({
            success: false,
            message: "Profile not available",
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to retrieve profile",
        });
    }
};

const createStartupProfile = async (req, res) => {
    try {
        const existing = await Startup.findOne({ user: req.user.id });

        if (existing) {
            return res.status(409).json({
                success: false,
                message: "Startup profile already exists",
            });
        }

         const startupData = {
            user: req.user.id,
            ...req.body,
        };

        const startup = await Startup.create(startupData);

        return res.status(201).json({
            success: true,
            message: "Startup profile created successfully",
            data: startup,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to create startup profile",
            error: error.message,
        });
    }
};

const updateStartupProfile = async (req, res) => {
    try{
        const startup = await Startup.findOne({
            user: req.user.id,
        });

        if (!startup) {
            return res.status(404).json({
                success: false,
                message: "Startup profile not found",
            });
        }

        const editableFields = [
            "startup_name", "founder_name", "co_founders", "company_registration_number",
            "official_email", "phone", "website", "linkedin_url", "logo_url", "location",
            "industry", "description", "problem", "solution", "product_service", "target_market",
            "business_model", "competitors", "current_achievements", "demo_url", "startup_stage",
            "investment_seeking", "investment_amount", "equity_percentage", "equity_negotiable",
            "previous_investment", "funding_stage", "revenue_ytd", "investment_use",
            "funding_requirements", "readiness_category", "investor_visibility_consent",
        ];
        for (const field of ["investment_amount", "equity_percentage", "previous_investment", "revenue_ytd"]) {
            if (!Object.prototype.hasOwnProperty.call(req.body, field)) continue;
            if (String(req.body[field]).trim() === "") {
                startup[field] = undefined;
                continue;
            }
            const value = Number(req.body[field]);
            if (!Number.isFinite(value) || value < 0 || (field === "equity_percentage" && value > 100)) {
                return res.status(400).json({ success: false, message: `Invalid value for ${field.replace(/_/g, " ")}` });
            }
            startup[field] = value;
        }
        for (const field of editableFields) {
            if (Object.prototype.hasOwnProperty.call(req.body, field) &&
                !["investment_amount", "equity_percentage", "previous_investment", "revenue_ytd"].includes(field)) {
                startup[field] = req.body[field];
            }
        }

        await startup.save();

        res.json({
            success: true,
            message: "Startup profile updated",
            data: startup,
        });
    } catch (error) {  
        res.status(500).json({
            success: false,
            message: "Failed to update startup profile",
            error: error.message,
        });
    }
};

 const createInvestorProfile = async (req, res) => {
        try {
            const existing = await Investor.findOne({ user: req.user.id });

            if (existing) {
                return res.status(409).json({
                    success: false,
                    message: "Investor profile already exists",
                });
            }

            const investorData = {
                user: req.user.id,
                ...req.body,
            };

            const investor = await Investor.create(investorData);

            return res.status(201).json({
                success: true,
                message: "Investor profile created successfully",
                data: investor,
            });
        } catch (error) {
            return res.status(500).json({
                success: false,
                message: "Failed to create investor profile",
                error: error.message,
            });
        }
    };

const updateInvestorProfile = async (req, res) => {
    try{
        if (req.body.linkedin_url !== undefined &&
            !/^https?:\/\/(www\.)?linkedin\.com\/in\/[A-Za-z0-9_%/-]+\/?$/i.test(String(req.body.linkedin_url).trim())) {
            return res.status(400).json({
                success: false,
                message: "A valid LinkedIn profile URL is required",
            });
        }
        if (req.body.investment_capacity !== undefined &&
            (!Number.isFinite(Number(req.body.investment_capacity)) || Number(req.body.investment_capacity) < 3000000)) {
            return res.status(400).json({
                success: false,
                message: "Investment capacity must meet the LKR 3,000,000 programme guideline",
            });
        }
        if (req.body.minimum_deal_amount !== undefined && req.body.investment_capacity !== undefined &&
            Number(req.body.minimum_deal_amount) > Number(req.body.investment_capacity)) {
            return res.status(400).json({
                success: false,
                message: "Minimum deal amount cannot exceed available investment capacity",
            });
        }
        const investor = await Investor.findOne({
            user: req.user.id,
        });

        if (!investor){
            return res.status(404).json({
                success: false,
                message: "Investor profile not found",
            });
        }
        const effectiveCapacity = req.body.investment_capacity === undefined
            ? Number(investor.investment_capacity)
            : Number(req.body.investment_capacity);
        const effectiveMinimumDeal = req.body.minimum_deal_amount === undefined
            ? Number(investor.minimum_deal_amount || 0)
            : Number(req.body.minimum_deal_amount);
        const effectiveLinkedIn = req.body.linkedin_url === undefined ? investor.linkedin_url : req.body.linkedin_url;
        if (!/^https?:\/\/(www\.)?linkedin\.com\/in\/[A-Za-z0-9_%/-]+\/?$/i.test(String(effectiveLinkedIn || "").trim())) {
            return res.status(400).json({ success: false, message: "A valid LinkedIn profile URL is required" });
        }
        if (!Number.isFinite(effectiveCapacity) || effectiveCapacity < 3000000) {
            return res.status(400).json({ success: false, message: "Investment capacity must meet the LKR 3,000,000 programme guideline" });
        }
        if (effectiveMinimumDeal > effectiveCapacity) {
            return res.status(400).json({
                success: false,
                message: "Minimum deal amount cannot exceed available investment capacity",
            });
        }

        const editableFields = [
            "full_name", "organization", "designation", "official_email", "phone",
            "linkedin_url", "location", "bio", "investment_experience", "preferred_sectors",
            "investment_stages", "investment_range_min", "investment_range_max",
            "investment_capacity", "minimum_deal_amount", "geographic_interests",
            "areas_of_expertise", "strategic_contributions",
        ];
        for (const field of ["investment_range_min", "investment_range_max", "investment_capacity", "minimum_deal_amount"]) {
            if (!Object.prototype.hasOwnProperty.call(req.body, field)) continue;
            const value = Number(req.body[field]);
            if (!Number.isFinite(value) || value < 0 || (field === "investment_capacity" && value < 3000000)) {
                return res.status(400).json({ success: false, message: `Invalid value for ${field.replace(/_/g, " ")}` });
            }
        }
        if (req.body.investment_range_min !== undefined && req.body.investment_range_max !== undefined &&
            Number(req.body.investment_range_min) > Number(req.body.investment_range_max)) {
            return res.status(400).json({ success: false, message: "Minimum investment range cannot exceed the maximum" });
        }
        for (const field of editableFields) {
            if (Object.prototype.hasOwnProperty.call(req.body, field)) {
                investor[field] = req.body[field];
            }
        }

        await investor.save();

        res.json({
            success: true,
            message: "Investor profile updated",
            data: investor,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to update investor profile",
            error: error.message,
        });
    }
};

module.exports = {
    getMyProfile,
    createStartupProfile,
    updateStartupProfile,
    createInvestorProfile,
    updateInvestorProfile,
};