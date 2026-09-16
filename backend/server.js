const express = require ("express");
const dotenv = require ("dotenv");
const cors = require("cors");
const helmet = require ("helmet");
const rateLimit = require("express-rate-limit");

const connectDB = require("./config/db.js");
const authRoutes = require("./routes/authRoutes");

dotenv.config();

const app = express();

connectDB();

app.use(helmet());

app.use(
    cors({
        origin: process.env.FRONTEND_URI || "*",
    })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 20,
    message: {
        success: false,
        message: "Too many authentication attempts. Please try again later.",
    },
});

app.use("/api/auth",authLimiter, authRoutes);

app.get("/",(req,res)=> {
    res.json({ 
        success: true, message: "TRACE Angel X Backend API is running." 
    });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});

const {
    authenticate,
} = require("./middleware/authMiddleware");

app.get("/api/me", authenticate, (req, res) => {
    res.json({
        success: true,
        data: req.user,
    });
});

app.use("/api/profile", require("./routes/profileRoutes"));

app.use("/api/admin", require("./routes/adminRoutes"));

app.use("/api/startups", require("./routes/startupRoutes"));

app.use("/api/connections", require("./routes/connectionRoutes"));