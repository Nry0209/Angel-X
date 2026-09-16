const express = require("express");

const {
    authenticate,
    authorizeRole,
} = require("../middleware/authMiddleware");

const {
    getMyProfile,
    createStartupProfile,
    createInvestorProfile,
    updateStartupProfile,
    updateInvestorProfile,
} = require("../Controllers/profileController");

const router = express.Router();

router.get("/me", authenticate, getMyProfile);

router.post(
    "/startup",
    authenticate,
    authorizeRole("STARTUP"), createStartupProfile
);

router.put(
    "/startup", 
    authenticate,
     authorizeRole("STARTUP"), updateStartupProfile
    );

    router.post(
    "/investor",
    authenticate,
    authorizeRole("INVESTOR"), createInvestorProfile
);

router.put(
    "/investor", 
    authenticate,
     authorizeRole("INVESTOR"), updateInvestorProfile
    );

module.exports = router;