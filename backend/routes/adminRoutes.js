const express = require ("express");

const {
    authenticate,
    authorizeRole,
} = require("../middleware/authMiddleware");

const {
    createCohort,
    getCohorts,
    getCohort,
    updateCohort,
    addStartupToCohort,
    addInvestorToCohort,
    getPendingApplications,
    approveUser,
    rejectUser,
    setUserStatus,
    getAdmins,
    createAdminAccount,
    getDashboardStats,
    getReports,
    getAdminActivity,
} = require("../Controllers/adminController");

const router = express.Router();

router.use(authenticate);
router.use(authorizeRole("TRACE ADMIN"));

router.get("/admins", getAdmins);
router.post("/admins", createAdminAccount);
router.get("/dashboard", getDashboardStats);
router.get("/reports", getReports);
router.get("/activity", getAdminActivity);
router.post("/cohorts", createCohort);
router.get("/cohorts", getCohorts);
router.get("/cohorts/:id", getCohort);
router.put("/cohorts/:id", updateCohort);
router.post("/cohorts/:id/startups/:startupId", addStartupToCohort);
router.post("/cohorts/:id/investors/:investorId", addInvestorToCohort);
router.get("/applications",getPendingApplications);
router.put("/applications/:id/approve",approveUser);
router.put("/applications/:id/reject",rejectUser);
router.put("/users/:id/status", setUserStatus);

module.exports = router;

