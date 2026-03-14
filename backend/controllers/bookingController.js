const { Booking, User, Room, Equipment, Notification } = require("../models");
const { Op } = require("sequelize");

// Get all bookings
exports.getAllBookings = async (req, res) => {
  try {
    const {
      status,
      resource_type,
      user_id,
      date,
      page = 1,
      limit = 10,
    } = req.query;
    const offset = (page - 1) * limit;

    const where = {};
    if (status) where.status = status;
    if (resource_type) where.resource_type = resource_type;
    if (user_id) where.user_id = user_id;
    if (date) where.booking_date = date;

    // Non-admin users can only see their own bookings
    if (req.user.role !== "admin") {
      where.user_id = req.user.id;
    }

    const { count, rows: bookings } = await Booking.findAndCountAll({
      where,
      include: [
        {
          model: User,
          as: "user",
          attributes: ["id", "name", "email", "role"],
        },
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [
        ["booking_date", "DESC"],
        ["start_time", "ASC"],
      ],
    });

    // Enrich bookings with resource details
    const enrichedBookings = await Promise.all(
      bookings.map(async (booking) => {
        const bookingData = booking.toJSON();
        if (booking.resource_type === "room") {
          const room = await Room.findByPk(booking.resource_id);
          bookingData.resource = room;
        } else {
          const equipment = await Equipment.findByPk(booking.resource_id);
          bookingData.resource = equipment;
        }
        return bookingData;
      }),
    );

    res.json({
      bookings: enrichedBookings,
      pagination: {
        total: count,
        page: parseInt(page),
        pages: Math.ceil(count / limit),
      },
    });
  } catch (error) {
    console.error("Get all bookings error:", error);
    res
      .status(500)
      .json({ message: "Error fetching bookings", error: error.message });
  }
};

// Get booking by ID
exports.getBookingById = async (req, res) => {
  try {
    const booking = await Booking.findByPk(req.params.id, {
      include: [
        {
          model: User,
          as: "user",
          attributes: ["id", "name", "email", "role"],
        },
      ],
    });

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    // Check authorization
    if (req.user.role !== "admin" && booking.user_id !== req.user.id) {
      return res
        .status(403)
        .json({ message: "Not authorized to view this booking" });
    }

    const bookingData = booking.toJSON();
    if (booking.resource_type === "room") {
      bookingData.resource = await Room.findByPk(booking.resource_id);
    } else {
      bookingData.resource = await Equipment.findByPk(booking.resource_id);
    }

    res.json(bookingData);
  } catch (error) {
    console.error("Get booking error:", error);
    res
      .status(500)
      .json({ message: "Error fetching booking", error: error.message });
  }
};

// Create new booking
exports.createBooking = async (req, res) => {
  try {
    const {
      resource_type,
      resource_id,
      booking_date,
      start_time,
      end_time,
      purpose,
    } = req.body;

    // Check for conflicting bookings
    const conflictingBooking = await Booking.findOne({
      where: {
        resource_type,
        resource_id,
        booking_date,
        status: { [Op.in]: ["pending", "approved"] },
        [Op.or]: [
          {
            start_time: { [Op.lt]: end_time },
            end_time: { [Op.gt]: start_time },
          },
        ],
      },
    });

    if (conflictingBooking) {
      return res
        .status(400)
        .json({
          message: "This resource is already booked for the selected time slot",
        });
    }

    const booking = await Booking.create({
      user_id: req.user.id,
      resource_type,
      resource_id,
      booking_date,
      start_time,
      end_time,
      purpose,
      status: "pending",
    });

    // Create notification for admins
    const admins = await User.findAll({ where: { role: "admin" } });
    await Promise.all(
      admins.map((admin) =>
        Notification.create({
          user_id: admin.id,
          title: "New Booking Request",
          message: `New booking request from ${req.user.name} for ${resource_type}`,
          type: "info",
          link: `/bookings/${booking.id}`,
        }),
      ),
    );

    res
      .status(201)
      .json({ message: "Booking request submitted successfully", booking });
  } catch (error) {
    console.error("Create booking error:", error);
    res
      .status(500)
      .json({ message: "Error creating booking", error: error.message });
  }
};

// Approve booking (admin only)
exports.approveBooking = async (req, res) => {
  try {
    const booking = await Booking.findByPk(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    if (booking.status !== "pending") {
      return res
        .status(400)
        .json({ message: "Only pending bookings can be approved" });
    }

    await booking.update({
      status: "approved",
      admin_notes: req.body.admin_notes,
    });

    // Create notification for user
    await Notification.create({
      user_id: booking.user_id,
      title: "Booking Approved",
      message: `Your booking for ${booking.booking_date} has been approved`,
      type: "success",
      link: `/bookings/${booking.id}`,
    });

    res.json({ message: "Booking approved successfully", booking });
  } catch (error) {
    console.error("Approve booking error:", error);
    res
      .status(500)
      .json({ message: "Error approving booking", error: error.message });
  }
};

// Reject booking (admin only)
exports.rejectBooking = async (req, res) => {
  try {
    const booking = await Booking.findByPk(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    if (booking.status !== "pending") {
      return res
        .status(400)
        .json({ message: "Only pending bookings can be rejected" });
    }

    await booking.update({
      status: "rejected",
      admin_notes: req.body.admin_notes,
    });

    // Create notification for user
    await Notification.create({
      user_id: booking.user_id,
      title: "Booking Rejected",
      message: `Your booking for ${booking.booking_date} has been rejected. Reason: ${req.body.admin_notes || "No reason provided"}`,
      type: "error",
      link: `/bookings/${booking.id}`,
    });

    res.json({ message: "Booking rejected", booking });
  } catch (error) {
    console.error("Reject booking error:", error);
    res
      .status(500)
      .json({ message: "Error rejecting booking", error: error.message });
  }
};

// Cancel booking (user can cancel their own booking)
exports.cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findByPk(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    if (req.user.role !== "admin" && booking.user_id !== req.user.id) {
      return res
        .status(403)
        .json({ message: "Not authorized to cancel this booking" });
    }

    if (booking.status === "completed" || booking.status === "cancelled") {
      return res.status(400).json({ message: "Cannot cancel this booking" });
    }

    await booking.update({ status: "cancelled" });
    res.json({ message: "Booking cancelled successfully", booking });
  } catch (error) {
    console.error("Cancel booking error:", error);
    res
      .status(500)
      .json({ message: "Error cancelling booking", error: error.message });
  }
};

// Get booking statistics
exports.getBookingStats = async (req, res) => {
  try {
    const totalBookings = await Booking.count();
    const pendingBookings = await Booking.count({
      where: { status: "pending" },
    });
    const approvedBookings = await Booking.count({
      where: { status: "approved" },
    });
    const rejectedBookings = await Booking.count({
      where: { status: "rejected" },
    });
    const completedBookings = await Booking.count({
      where: { status: "completed" },
    });

    // Bookings by type
    const byType = await Booking.findAll({
      attributes: [
        "resource_type",
        [require("sequelize").fn("COUNT", "*"), "count"],
      ],
      group: ["resource_type"],
    });

    // Recent bookings (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const recentBookings = await Booking.count({
      where: {
        created_at: { [Op.gte]: sevenDaysAgo },
      },
    });

    res.json({
      total: totalBookings,
      pending: pendingBookings,
      approved: approvedBookings,
      rejected: rejectedBookings,
      completed: completedBookings,
      recentBookings,
      byType,
    });
  } catch (error) {
    console.error("Get booking stats error:", error);
    res
      .status(500)
      .json({
        message: "Error fetching booking statistics",
        error: error.message,
      });
  }
};

// Get user's bookings
exports.getMyBookings = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    const where = { user_id: req.user.id };
    if (status) where.status = status;

    const { count, rows: bookings } = await Booking.findAndCountAll({
      where,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [
        ["booking_date", "DESC"],
        ["start_time", "ASC"],
      ],
    });

    // Enrich bookings with resource details
    const enrichedBookings = await Promise.all(
      bookings.map(async (booking) => {
        const bookingData = booking.toJSON();
        if (booking.resource_type === "room") {
          bookingData.resource = await Room.findByPk(booking.resource_id);
        } else {
          bookingData.resource = await Equipment.findByPk(booking.resource_id);
        }
        return bookingData;
      }),
    );

    res.json({
      bookings: enrichedBookings,
      pagination: {
        total: count,
        page: parseInt(page),
        pages: Math.ceil(count / limit),
      },
    });
  } catch (error) {
    console.error("Get my bookings error:", error);
    res
      .status(500)
      .json({ message: "Error fetching bookings", error: error.message });
  }
};
