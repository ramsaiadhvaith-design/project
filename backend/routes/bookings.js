const express = require("express");
const router = express.Router();
const bookingController = require("../controllers/bookingController");
const { authenticate, isAdmin } = require("../middleware/auth");

// All routes require authentication
router.use(authenticate);

// User routes
router.get("/my", bookingController.getMyBookings);
router.post("/", bookingController.createBooking);
router.get("/:id", bookingController.getBookingById);
router.put("/:id/cancel", bookingController.cancelBooking);

// Admin routes
router.get("/", isAdmin, bookingController.getAllBookings);
router.get("/stats/all", isAdmin, bookingController.getBookingStats);
router.put("/:id/approve", isAdmin, bookingController.approveBooking);
router.put("/:id/reject", isAdmin, bookingController.rejectBooking);

module.exports = router;
