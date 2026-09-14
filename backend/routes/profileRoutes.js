const express = require("express");

const {
    authenticate,
    authorizeRole,
} = require("../middleware/authMiddleware");

const {
    getMyProfile,
    updateStartupProfile,
    updateInvestorProfile,
} = require("../Controllers/profileController");

const router = express.Router();

router.get("/me", authenticate, getMyProfile);

router.put(
    "/startup", 
    authenticate,
     authorizeRole("STARTUP"), updateStartupProfile
    );

router.put(
    "/investor", 
    authenticate,
     authorizeRole("INVESTOR"), updateInvestorProfile
    );

module.exports = router;