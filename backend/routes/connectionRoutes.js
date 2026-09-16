const express = require("express");

const {
    authenticate,
} = require("../middleware/authMiddleware");

const {
    getConnections,
} = require("../Controllers/connectionController");

const router = express.Router();

router.get("/:id", authenticate, getConnections);

module.exports = router;