require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const User = require("../models/User");

const createAdmin = async () => {
    try{
        await mongoose.connect(process.env.MONGO_URI);

        const passwordHash = await bcrypt.hash("AdminPassword123", 12);

        const admin = await User.create({
            email: "admin@trace.lk",
            password_hash: passwordHash,
            role: "TRACE ADMIN",
            account_status: "APPROVED",
        });

        console.log("Admin created: ", admin.email);

        process.exit();
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
};

createAdmin();