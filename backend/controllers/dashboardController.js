const {
  User,
  Room,
  Equipment,
  Booking,
  MaintenanceRequest,
  Notification,
} = require("../models");
const { Op, fn, col, literal } = require("sequelize");

// Get dashboard statistics
exports.getDashboardStats = async (req, res) => {
  try {
    // Core stats
    const totalUsers = await User.count();
    const totalRooms = await Room.count();
    const totalEquipment = await Equipment.count();
    const totalBookings = await Booking.count();

    // Availability stats
    const availableRooms = await Room.count({ where: { status: "available" } });
    const availableEquipment = await Equipment.count({
      where: {
        status: "available",
        available_quantity: { [Op.gt]: 0 },
      },
    });

    // Booking stats
    const pendingBookings = await Booking.count({
      where: { status: "pending" },
    });
    const activeBookings = await Booking.count({
      where: { status: "approved" },
    });

    // Maintenance stats
    const pendingMaintenance = await MaintenanceRequest.count({
      where: { status: { [Op.in]: ["pending", "in_progress"] } },
    });

    // Today's bookings
    const today = new Date().toISOString().split("T")[0];
    const todayBookings = await Booking.count({
      where: {
        booking_date: today,
        status: "approved",
      },
    });

    res.json({
      users: {
        total: totalUsers,
      },
      rooms: {
        total: totalRooms,
        available: availableRooms,
      },
      equipment: {
        total: totalEquipment,
        available: availableEquipment,
      },
      bookings: {
        total: totalBookings,
        pending: pendingBookings,
        active: activeBookings,
        today: todayBookings,
      },
      maintenance: {
        pending: pendingMaintenance,
      },
    });
  } catch (error) {
    console.error("Get dashboard stats error:", error);
    res
      .status(500)
      .json({
        message: "Error fetching dashboard statistics",
        error: error.message,
      });
  }
};

// Get booking trends (last 7 days)
exports.getBookingTrends = async (req, res) => {
  try {
    const trends = [];
    const today = new Date();

    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split("T")[0];

      const count = await Booking.count({
        where: {
          booking_date: dateStr,
        },
      });

      trends.push({
        date: dateStr,
        day: date.toLocaleDateString("en-US", { weekday: "short" }),
        bookings: count,
      });
    }

    res.json(trends);
  } catch (error) {
    console.error("Get booking trends error:", error);
    res
      .status(500)
      .json({ message: "Error fetching booking trends", error: error.message });
  }
};

// Get resource utilization
exports.getResourceUtilization = async (req, res) => {
  try {
    // Room utilization by type
    const roomsByType = await Room.findAll({
      attributes: [
        "resource_type",
        [fn("COUNT", "*"), "total"],
        [
          fn(
            "SUM",
            literal("CASE WHEN status = 'available' THEN 1 ELSE 0 END"),
          ),
          "available",
        ],
      ],
      group: ["resource_type"],
    });

    // Equipment utilization by category
    const equipmentByCategory = await Equipment.findAll({
      attributes: [
        "category",
        [fn("SUM", col("quantity")), "total"],
        [fn("SUM", col("available_quantity")), "available"],
      ],
      group: ["category"],
    });

    // Booking distribution by resource type
    const bookingsByType = await Booking.findAll({
      attributes: ["resource_type", [fn("COUNT", "*"), "count"]],
      where: {
        created_at: {
          [Op.gte]: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
        },
      },
      group: ["resource_type"],
    });

    res.json({
      rooms: roomsByType,
      equipment: equipmentByCategory,
      bookings: bookingsByType,
    });
  } catch (error) {
    console.error("Get resource utilization error:", error);
    res
      .status(500)
      .json({
        message: "Error fetching resource utilization",
        error: error.message,
      });
  }
};

// Get recent activities
exports.getRecentActivities = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;

    // Recent bookings
    const recentBookings = await Booking.findAll({
      include: [{ model: User, as: "user", attributes: ["id", "name"] }],
      order: [["created_at", "DESC"]],
      limit: 5,
    });

    // Recent maintenance requests
    const recentMaintenance = await MaintenanceRequest.findAll({
      include: [{ model: User, as: "reporter", attributes: ["id", "name"] }],
      order: [["created_at", "DESC"]],
      limit: 5,
    });

    // Combine and sort by date
    const activities = [
      ...recentBookings.map((b) => ({
        type: "booking",
        action: `New booking request`,
        user: b.user?.name,
        status: b.status,
        resource_type: b.resource_type,
        timestamp: b.created_at,
      })),
      ...recentMaintenance.map((m) => ({
        type: "maintenance",
        action: `Maintenance reported`,
        user: m.reporter?.name,
        status: m.status,
        priority: m.priority,
        timestamp: m.created_at,
      })),
    ]
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
      .slice(0, limit);

    res.json(activities);
  } catch (error) {
    console.error("Get recent activities error:", error);
    res
      .status(500)
      .json({
        message: "Error fetching recent activities",
        error: error.message,
      });
  }
};

// Get upcoming bookings
exports.getUpcomingBookings = async (req, res) => {
  try {
    const today = new Date().toISOString().split("T")[0];

    const bookings = await Booking.findAll({
      where: {
        booking_date: { [Op.gte]: today },
        status: "approved",
      },
      include: [
        { model: User, as: "user", attributes: ["id", "name", "email"] },
      ],
      order: [
        ["booking_date", "ASC"],
        ["start_time", "ASC"],
      ],
      limit: 10,
    });

    // Enrich with resource details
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

    res.json(enrichedBookings);
  } catch (error) {
    console.error("Get upcoming bookings error:", error);
    res
      .status(500)
      .json({
        message: "Error fetching upcoming bookings",
        error: error.message,
      });
  }
};
