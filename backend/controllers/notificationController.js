const { Notification } = require("../models");
const { Op } = require("sequelize");

// Get all notifications for current user
exports.getNotifications = async (req, res) => {
  try {
    const { is_read, page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    const where = { user_id: req.user.id };
    if (is_read !== undefined) {
      where.is_read = is_read === "true";
    }

    const { count, rows: notifications } = await Notification.findAndCountAll({
      where,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [["created_at", "DESC"]],
    });

    res.json({
      notifications,
      pagination: {
        total: count,
        page: parseInt(page),
        pages: Math.ceil(count / limit),
      },
    });
  } catch (error) {
    console.error("Get notifications error:", error);
    res
      .status(500)
      .json({ message: "Error fetching notifications", error: error.message });
  }
};

// Get unread notification count
exports.getUnreadCount = async (req, res) => {
  try {
    const count = await Notification.count({
      where: {
        user_id: req.user.id,
        is_read: false,
      },
    });

    res.json({ unreadCount: count });
  } catch (error) {
    console.error("Get unread count error:", error);
    res
      .status(500)
      .json({ message: "Error fetching unread count", error: error.message });
  }
};

// Mark notification as read
exports.markAsRead = async (req, res) => {
  try {
    const notification = await Notification.findOne({
      where: {
        id: req.params.id,
        user_id: req.user.id,
      },
    });

    if (!notification) {
      return res.status(404).json({ message: "Notification not found" });
    }

    await notification.update({ is_read: true });
    res.json({ message: "Notification marked as read", notification });
  } catch (error) {
    console.error("Mark as read error:", error);
    res
      .status(500)
      .json({
        message: "Error marking notification as read",
        error: error.message,
      });
  }
};

// Mark all notifications as read
exports.markAllAsRead = async (req, res) => {
  try {
    await Notification.update(
      { is_read: true },
      { where: { user_id: req.user.id, is_read: false } },
    );

    res.json({ message: "All notifications marked as read" });
  } catch (error) {
    console.error("Mark all as read error:", error);
    res
      .status(500)
      .json({
        message: "Error marking notifications as read",
        error: error.message,
      });
  }
};

// Delete notification
exports.deleteNotification = async (req, res) => {
  try {
    const notification = await Notification.findOne({
      where: {
        id: req.params.id,
        user_id: req.user.id,
      },
    });

    if (!notification) {
      return res.status(404).json({ message: "Notification not found" });
    }

    await notification.destroy();
    res.json({ message: "Notification deleted successfully" });
  } catch (error) {
    console.error("Delete notification error:", error);
    res
      .status(500)
      .json({ message: "Error deleting notification", error: error.message });
  }
};

// Delete all read notifications
exports.deleteAllRead = async (req, res) => {
  try {
    await Notification.destroy({
      where: {
        user_id: req.user.id,
        is_read: true,
      },
    });

    res.json({ message: "All read notifications deleted" });
  } catch (error) {
    console.error("Delete all read error:", error);
    res
      .status(500)
      .json({ message: "Error deleting notifications", error: error.message });
  }
};

// Create notification (admin only or system)
exports.createNotification = async (req, res) => {
  try {
    const { user_id, title, message, type, link } = req.body;

    const notification = await Notification.create({
      user_id,
      title,
      message,
      type: type || "info",
      link,
    });

    res
      .status(201)
      .json({ message: "Notification created successfully", notification });
  } catch (error) {
    console.error("Create notification error:", error);
    res
      .status(500)
      .json({ message: "Error creating notification", error: error.message });
  }
};

// Create bulk notifications (admin only)
exports.createBulkNotifications = async (req, res) => {
  try {
    const { user_ids, title, message, type, link } = req.body;

    const notifications = await Notification.bulkCreate(
      user_ids.map((user_id) => ({
        user_id,
        title,
        message,
        type: type || "info",
        link,
      })),
    );

    res
      .status(201)
      .json({
        message: "Notifications created successfully",
        count: notifications.length,
      });
  } catch (error) {
    console.error("Create bulk notifications error:", error);
    res
      .status(500)
      .json({ message: "Error creating notifications", error: error.message });
  }
};
