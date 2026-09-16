const User = require("../models/User");
const Startup = require("../models/Startup");
const Investor = require("../models/Investor");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { validationResult } = require("express-validator");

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

const register = async (req, res, role) => {
    try{
        const errors = validationResult(req);

        if(!errors.isEmpty()){
            return res.status(400).json({
                success: false,
                errors: errors.array(),
            });
        }

        const {email,password,role } = req.body;

        if(!["STARTUP","INVESTOR"].includes(role)){
            return res.status(400).json({
                success: false,
                message: "Only Startup and Investor registraion is allowed",
            });
        }
        
        const exitingUser = await User.findOne({ email });

        if(exitingUser){
            return res.status(409).json({
                sucess: false,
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
    if (role === "STARTUP") {

        await Startup.create({
            user: user._id,
        });

    }

    if (role === "INVESTOR") {
        await Investor.create({
            user: user._id,
        });
    }

    res.status(201).json({
        success: true,
        message: "Registartion submitted Successfully. Your account is awaiting TRACE Approval",
        data: {
            user_id: user._id,
            email: user.email,
            role: user.role,
            account_status: user.account_status,
        },
    });
} catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Registration failed",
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

    if (user.account_status === "PENDING") {
        return res.status(403).json({
            success: false,
            message: "Your account is still awaiting TRACE approval",
        });
    }

    if (user.account_status === "REJECTED") {
        return res.status(403).json({
            success: false,
            message: "Your application has been rejected",
        });
    }

    if (user.account_status === "SUSPENDED") {
        return res.status(403).json({
            success:false,
            message: "Your account has been suspended",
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

module.exports = {
    registerStartup,
    registerInvestor,
    login,
};
