const Startup = require("../models/Startup");
const Investor = require("../models/Investor");

const getMyProfile = async (req, res) => {
    try{
        if (req.user.role === "STARTUP") {
            const startup = await Startup.findOne ({
                user: req.user.id,
            }).populate("user", "email account_status role:");

            return res.jason({
                success: true,
                data: startup,
            });
        }

        if (req.user.role === "INVESTOR") {
            const investor = await Investor.findOne ({
                user: req.user.id,
            }).populate("user", "email account_status role:");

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

        Object.assign(startup, req.body);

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
        });
    }
};

const updateInvestorProfile = async (req, res) => {
    try{
        const investor = await Investor.findOne({
            user: req.user.id,
        });

        if (!investor){
            return res.status(404).json({
                success: false,
                message: "Investor profile not found",
            });
        }

        Object.assign(invetsor, req.body);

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
        });
    }
};

module.exports = {
    getMyProfile,
    updateStartupProfile,
    updateInvestorProfile,
};