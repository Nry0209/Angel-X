const crypto = require("crypto");
const User = require("../models/User");
const Startup = require("../models/Startup");
const Investor = require("../models/Investor");
const Document = require("../models/Document");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { validationResult } = require("express-validator");
const { sendEmail } = require("../services/emailService");

const DOCUMENT_FIELD_CATEGORY = {
    pitch_deck: "PITCH_DECK",
    business_plan: "BUSINESS_PLAN",
    other_documents: "OTHER",
};

const generateToken = (user) => {
    return jwt.sign(
        {
            id: user._id,
            role: user.role,
        },
        process.env.JWT_SECRET,
        {
            expiresIn: process.env.JWT_EXPIRES_IN || "1d",
        }
    );
};

const register = async (req, res) => {
    try{
        const errors = validationResult(req);

        if(!errors.isEmpty()){
            const firstError = errors.array()[0]?.msg || "Invalid input";
            return res.status(400).json({
                success: false,
                message: firstError,
                errors: errors.array(),
            });
        }

        const { email, password, role, ...profileData } = req.body;

        if(!["STARTUP","INVESTOR"].includes(role)){
            return res.status(400).json({
                success: false,
                message: "Only Startup and Investor registration is allowed",
            });
        }

        if (role === "STARTUP" && !profileData.startup_name) {
            return res.status(400).json({
                success: false,
                message: "Startup name is required",
            });
        }

        if (role === "INVESTOR" && !profileData.full_name) {
            return res.status(400).json({
                success: false,
                message: "Full name is required",
            });
        }

        // Clean numeric and enum fields to avoid Mongoose CastError on empty strings
        if (profileData.investment_amount !== undefined) {
            const cleaned = String(profileData.investment_amount).replace(/[^0-9.]/g, "");
            profileData.investment_amount = cleaned ? Number(cleaned) : undefined;
            if (profileData.investment_amount === undefined) delete profileData.investment_amount;
        }

        if (profileData.previous_investment !== undefined) {
            const cleaned = String(profileData.previous_investment).replace(/[^0-9.]/g, "");
            profileData.previous_investment = cleaned ? Number(cleaned) : undefined;
            if (profileData.previous_investment === undefined) delete profileData.previous_investment;
        }

        if (profileData.investment_range_min !== undefined) {
            const cleaned = String(profileData.investment_range_min).replace(/[^0-9.]/g, "");
            profileData.investment_range_min = cleaned ? Number(cleaned) : undefined;
            if (profileData.investment_range_min === undefined) delete profileData.investment_range_min;
        }

        if (profileData.investment_range_max !== undefined) {
            const cleaned = String(profileData.investment_range_max).replace(/[^0-9.]/g, "");
            profileData.investment_range_max = cleaned ? Number(cleaned) : undefined;
            if (profileData.investment_range_max === undefined) delete profileData.investment_range_max;
        }

        if (!profileData.startup_stage || profileData.startup_stage === "" || profileData.startup_stage === "undefined") {
            delete profileData.startup_stage;
        }

        if (profileData.investment_seeking !== undefined) {
            profileData.investment_seeking = profileData.investment_seeking === true || profileData.investment_seeking === "true" || profileData.investment_seeking === "yes";
        }

        const exitingUser = await User.findOne({ email });

        if(exitingUser){
            return res.status(409).json({
                success: false,
                message: "An account with this email already exists",
            });
        }
    const passwordHash = await bcrypt.hash(password, 12);

    const user = await User.create({
        email: email.toLowerCase(),
        password_hash: passwordHash,
        role,
        account_status: "PENDING",
    });

    try {
        let startup;

        if (role === "STARTUP") {
            startup = await Startup.create({
                user: user._id,
                ...profileData,
            });
        }

        if (role === "INVESTOR") {
            await Investor.create({
                user: user._id,
                ...profileData,
            });
        }

        if (req.files) {
            const uploads = [];

            Object.entries(req.files).forEach(([field, files]) => {
                const category = DOCUMENT_FIELD_CATEGORY[field] || "OTHER";

                files.forEach((file) => {
                    uploads.push({
                        title: file.originalname,
                        category,
                        file_url: `/uploads/${file.filename}`,
                        file_name: file.originalname,
                        mime_type: file.mimetype,
                        owner: user._id,
                        uploaded_by: user._id,
                        related_startup: startup ? startup._id : undefined,
                        status: "ACTIVE",
                    });
                });
            });

            if (uploads.length > 0) {
                await Document.insertMany(uploads);
            }
        }
    } catch (profileError) {
        await User.findByIdAndDelete(user._id);

        return res.status(400).json({
            success: false,
            message: profileError.message || "Registration failed",
            error: profileError.message,
        });
    }

    res.status(201).json({
        success: true,
        message: "Registration submitted successfully. Your account is awaiting TRACE Approval",
        data: {
            user_id: user._id,
            email: user.email,
            role: user.role,
            account_status: user.account_status,
        },
    });
} catch (error) {
        console.error("Registration error:", error);

        res.status(500).json({
            success: false,
            message: error.message || "Registration failed. Please try again.",
        });
    }
};

const registerStartup = async (req, res) => {
    req.body.role = "STARTUP";
    return register(req, res);
};

const registerInvestor = async (req,res) => {
    req.body.role = "INVESTOR";
    return register(req,res);
};

const login = async (req,res) => {
    try {
        const errors = validationResult(req);

        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array(),
            });
        }

    const {email,password } = req.body;
    const user = await User.findOne({ email });

    if (!user) {
        return res.status(401).json({
            success: false,
            message: "Invalid email or password",
        });
    }

    const passwordMatch = await bcrypt.compare(
        password,
        user.password_hash
    );

    if (!passwordMatch){
        return res.status(401).json({
            success: false,
            message: "Invalid email or password",
        });
    }

    user.last_login = new Date();
    await user.save();

    const token = generateToken(user);

    res.json({
        success: true,
        message: "Login Successful",
        token,
        data: {
            user_id: user._id,
            email: user.email,
            role: user.role,
            account_status:user.account_status,
        },
    });
 } catch (error) {
    console.error(error);

    res.status(500).json({
        success: false,
        message: "Login Failed",
    });
}
};

const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;
        const user = await User.findOne({ email });

        if (user) {
            const token = crypto.randomBytes(32).toString("hex");

            user.reset_token = crypto.createHash("sha256").update(token).digest("hex");
            user.reset_token_expires = Date.now() + 60 * 60 * 1000;
            await user.save();

            const resetUrl = `${process.env.FRONTEND_URI || "http://localhost:5173"}/reset-password/${token}`;

            try {
                await sendEmail({
                    to: user.email,
                    subject: "TRACE Angel X - Reset Your Password",
                    html: `
                        <h2>Reset your password</h2>
                        <p>Click the link below to reset your TRACE Angel X password. This link expires in 1 hour.</p>
                        <p><a href="${resetUrl}">${resetUrl}</a></p>
                    `,
                });
            } catch (emailError) {
                console.error("Failed to send reset email:", emailError);
            }
        }

        res.json({
            success: true,
            message: "If an account with that email exists, a reset link has been sent.",
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Failed to process password reset request",
        });
    }
};

const resetPassword = async (req, res) => {
    try {
        const { token, password } = req.body;

        if (!token || !password || password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "A valid token and a password of at least 8 characters are required",
            });
        }

        const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

        const user = await User.findOne({
            reset_token: hashedToken,
            reset_token_expires: { $gt: Date.now() },
        });

        if (!user) {
            return res.status(400).json({
                success: false,
                message: "This reset link is invalid or has expired",
            });
        }

        user.password_hash = await bcrypt.hash(password, 12);
        user.reset_token = undefined;
        user.reset_token_expires = undefined;
        await user.save();

        res.json({
            success: true,
            message: "Your password has been reset. You can now sign in.",
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Failed to reset password",
        });
    }
};

const changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword || newPassword.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Current password and a new password of at least 8 characters are required",
            });
        }

        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        const matches = await bcrypt.compare(currentPassword, user.password_hash);

        if (!matches) {
            return res.status(401).json({ success: false, message: "Current password is incorrect" });
        }

        user.password_hash = await bcrypt.hash(newPassword, 12);
        await user.save();

        res.json({ success: true, message: "Password updated successfully" });
    } catch (error) {
        console.error(error);

        res.status(500).json({ success: false, message: "Failed to update password" });
    }
};

module.exports = {
    registerStartup,
    registerInvestor,
    login,
    forgotPassword,
    resetPassword,
    changePassword,
};
