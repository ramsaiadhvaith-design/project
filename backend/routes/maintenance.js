const express = require("express");
const router = express.Router();
const maintenanceController = require("../controllers/maintenanceController");
const { authenticate, isAdmin } = require("../middleware/auth");

// All routes require authentication
router.use(authenticate);

// User routes
router.get("/my", maintenanceController.getMyMaintenanceRequests);
router.post("/", maintenanceController.createMaintenanceRequest);
router.get("/:id", maintenanceController.getMaintenanceRequestById);

// Admin routes
router.get("/", isAdmin, maintenanceController.getAllMaintenanceRequests);
router.get("/stats/all", isAdmin, maintenanceController.getMaintenanceStats);
router.put("/:id", isAdmin, maintenanceController.updateMaintenanceRequest);
router.delete("/:id", isAdmin, maintenanceController.deleteMaintenanceRequest);

module.exports = router;
