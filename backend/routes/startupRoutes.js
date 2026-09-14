const express = require("express");

const {
    authenticate,
    authorizeRole,
} = require("../middleware/authMiddleware");

const { getStartups } = require("../Controllers/startupController");

const router = express.Router();

router.get("/", authenticate, authorizeRole("TRACE ADMIN"), getStartups);

module.exports = router;