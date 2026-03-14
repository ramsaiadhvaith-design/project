const express = require("express");
const router = express.Router();
const notificationController = require("../controllers/notificationController");
const { authenticate, isAdmin } = require("../middleware/auth");

// All routes require authentication
router.use(authenticate);

// User routes
router.get("/", notificationController.getNotifications);
router.get("/unread-count", notificationController.getUnreadCount);
router.put("/:id/read", notificationController.markAsRead);
router.put("/read-all", notificationController.markAllAsRead);
router.delete("/:id", notificationController.deleteNotification);
router.delete("/read/all", notificationController.deleteAllRead);

// Admin routes
router.post("/", isAdmin, notificationController.createNotification);
router.post("/bulk", isAdmin, notificationController.createBulkNotifications);

module.exports = router;
