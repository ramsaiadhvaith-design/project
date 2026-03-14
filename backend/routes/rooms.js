const express = require("express");
const router = express.Router();
const roomController = require("../controllers/roomController");
const { authenticate, isAdmin } = require("../middleware/auth");

// Public routes (authenticated)
router.get("/", authenticate, roomController.getAllRooms);
router.get("/available", authenticate, roomController.getAvailableRooms);
router.get("/stats", authenticate, roomController.getRoomStats);
router.get("/:id", authenticate, roomController.getRoomById);

// Admin only routes
router.post("/", authenticate, isAdmin, roomController.createRoom);
router.put("/:id", authenticate, isAdmin, roomController.updateRoom);
router.delete("/:id", authenticate, isAdmin, roomController.deleteRoom);

module.exports = router;
