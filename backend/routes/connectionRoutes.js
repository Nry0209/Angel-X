const express = require("express");

const {
    authenticate,
    authorizeRole,
    requireApproved,
} = require("../middleware/authMiddleware");

const {
    getConnections,
    getMyConnections,
    createConnectionRequest,
    getAllConnections,
    approveConnection,
    rejectConnection,
} = require("../Controllers/connectionController");

const router = express.Router();

router.use(authenticate, requireApproved);

router.get("/mine", getMyConnections);
router.get("/all", authorizeRole("TRACE ADMIN"), getAllConnections);
router.post("/", authorizeRole("STARTUP", "INVESTOR"), createConnectionRequest);
router.put("/:id/approve", authorizeRole("TRACE ADMIN"), approveConnection);
router.put("/:id/reject", authorizeRole("TRACE ADMIN"), rejectConnection);
router.get("/:id", getConnections);

module.exports = router;
