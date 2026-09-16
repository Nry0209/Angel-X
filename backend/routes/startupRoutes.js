const express = require("express");

const {
    authenticate,
    authorizeRole,
    requireApproved,
} = require("../middleware/authMiddleware");

const {
    getStartups,
    getStartupDirectory,
    getStartupById,
    updateStartupAdmin,
} = require("../Controllers/startupController");

const router = express.Router();

router.use(authenticate, requireApproved);

router.get("/", authorizeRole("TRACE ADMIN"), getStartups);
router.get("/directory", authorizeRole("INVESTOR", "TRACE ADMIN"), getStartupDirectory);
router.get("/:id", getStartupById);
router.put("/:id", authorizeRole("TRACE ADMIN"), updateStartupAdmin);

module.exports = router;
