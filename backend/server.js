const express = require ("express");
const dotenv = require ("dotenv");
const cors = require("cors");
const helmet = require ("helmet");
const rateLimit = require("express-rate-limit");

const connectDB = require("./config/db.js");
const authRoutes = require("./routes/authRoutes");
const { serveUpload } = require("./Controllers/documentController");

dotenv.config();

const app = express();

connectDB();

app.use(helmet({ crossOriginResourcePolicy: false }));

const allowedOrigins = (process.env.FRONTEND_URI || "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

const isLocalhost = (origin) => /^https?:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin);

app.use(
    cors({
        origin: (origin, callback) => {
            if (!origin) return callback(null, true);

            if (allowedOrigins.includes(origin) || (process.env.NODE_ENV !== "production" && isLocalhost(origin))) {
                return callback(null, true);
            }

            return callback(new Error("Not allowed by CORS"));
        },
    })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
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
app.use("/api/investors", require("./routes/investorRoutes"));
app.use("/api/connections", require("./routes/connectionRoutes"));
app.use("/api/cohorts", require("./routes/cohortRoutes"));
app.use("/api/events", require("./routes/eventRoutes"));
app.use("/api/notifications", require("./routes/notificationRoutes"));
app.use("/api/inquiries", require("./routes/inquiryRoutes"));
app.use("/api/documents", require("./routes/documentRoutes"));
app.use("/api/investments", require("./routes/investmentRoutes"));
app.use("/api/opportunities", require("./routes/opportunityRoutes"));
app.get("/uploads/:filename", serveUpload);

app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Resource not found",
    });
});

app.use((error, req, res, next) => {
    console.error(error);

    res.status(error.status || 500).json({
        success: false,
        message: error.message || "Something went wrong",
    });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});