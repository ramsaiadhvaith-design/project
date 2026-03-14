const express = require("express");
const router = express.Router();
const equipmentController = require("../controllers/equipmentController");
const { authenticate, isAdmin } = require("../middleware/auth");

// Public routes (authenticated)
router.get("/", authenticate, equipmentController.getAllEquipment);
router.get(
  "/available",
  authenticate,
  equipmentController.getAvailableEquipment,
);
router.get("/stats", authenticate, equipmentController.getEquipmentStats);
router.get("/:id", authenticate, equipmentController.getEquipmentById);

// Admin only routes
router.post("/", authenticate, isAdmin, equipmentController.createEquipment);
router.put("/:id", authenticate, isAdmin, equipmentController.updateEquipment);
router.delete(
  "/:id",
  authenticate,
  isAdmin,
  equipmentController.deleteEquipment,
);

module.exports = router;
