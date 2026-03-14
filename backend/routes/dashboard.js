const express = require("express");
const router = express.Router();
const dashboardController = require("../controllers/dashboardController");
const { authenticate } = require("../middleware/auth");

// All routes require authentication
router.use(authenticate);

router.get("/stats", dashboardController.getDashboardStats);
router.get("/booking-trends", dashboardController.getBookingTrends);
router.get("/resource-utilization", dashboardController.getResourceUtilization);
router.get("/recent-activities", dashboardController.getRecentActivities);
router.get("/upcoming-bookings", dashboardController.getUpcomingBookings);

module.exports = router;
