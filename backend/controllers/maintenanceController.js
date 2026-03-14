const {
  MaintenanceRequest,
  User,
  Room,
  Equipment,
  Notification,
} = require("../models");
const { Op } = require("sequelize");

// Get all maintenance requests
exports.getAllMaintenanceRequests = async (req, res) => {
  try {
    const { status, priority, resource_type, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    const where = {};
    if (status) where.status = status;
    if (priority) where.priority = priority;
    if (resource_type) where.resource_type = resource_type;

    const { count, rows: requests } = await MaintenanceRequest.findAndCountAll({
      where,
      include: [
        { model: User, as: "reporter", attributes: ["id", "name", "email"] },
        { model: User, as: "assignee", attributes: ["id", "name", "email"] },
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [
        ["priority", "DESC"],
        ["created_at", "DESC"],
      ],
    });

    // Enrich with resource details
    const enrichedRequests = await Promise.all(
      requests.map(async (request) => {
        const requestData = request.toJSON();
        if (request.resource_type === "room") {
          requestData.resource = await Room.findByPk(request.resource_id);
        } else {
          requestData.resource = await Equipment.findByPk(request.resource_id);
        }
        return requestData;
      }),
    );

    res.json({
      requests: enrichedRequests,
      pagination: {
        total: count,
        page: parseInt(page),
        pages: Math.ceil(count / limit),
      },
    });
  } catch (error) {
    console.error("Get maintenance requests error:", error);
    res
      .status(500)
      .json({
        message: "Error fetching maintenance requests",
        error: error.message,
      });
  }
};

// Get maintenance request by ID
exports.getMaintenanceRequestById = async (req, res) => {
  try {
    const request = await MaintenanceRequest.findByPk(req.params.id, {
      include: [
        { model: User, as: "reporter", attributes: ["id", "name", "email"] },
        { model: User, as: "assignee", attributes: ["id", "name", "email"] },
      ],
    });

    if (!request) {
      return res.status(404).json({ message: "Maintenance request not found" });
    }

    const requestData = request.toJSON();
    if (request.resource_type === "room") {
      requestData.resource = await Room.findByPk(request.resource_id);
    } else {
      requestData.resource = await Equipment.findByPk(request.resource_id);
    }

    res.json(requestData);
  } catch (error) {
    console.error("Get maintenance request error:", error);
    res
      .status(500)
      .json({
        message: "Error fetching maintenance request",
        error: error.message,
      });
  }
};

// Create new maintenance request
exports.createMaintenanceRequest = async (req, res) => {
  try {
    const { resource_type, resource_id, description, priority } = req.body;

    // Verify resource exists
    if (resource_type === "room") {
      const room = await Room.findByPk(resource_id);
      if (!room) {
        return res.status(404).json({ message: "Room not found" });
      }
    } else {
      const equipment = await Equipment.findByPk(resource_id);
      if (!equipment) {
        return res.status(404).json({ message: "Equipment not found" });
      }
    }

    const request = await MaintenanceRequest.create({
      resource_type,
      resource_id,
      description,
      priority: priority || "medium",
      reported_by: req.user.id,
      status: "pending",
    });

    // Notify admins
    const admins = await User.findAll({ where: { role: "admin" } });
    await Promise.all(
      admins.map((admin) =>
        Notification.create({
          user_id: admin.id,
          title: "New Maintenance Request",
          message: `New ${priority || "medium"} priority maintenance request reported by ${req.user.name}`,
          type:
            priority === "urgent" || priority === "high" ? "warning" : "info",
          link: `/maintenance/${request.id}`,
        }),
      ),
    );

    res
      .status(201)
      .json({ message: "Maintenance request submitted successfully", request });
  } catch (error) {
    console.error("Create maintenance request error:", error);
    res
      .status(500)
      .json({
        message: "Error creating maintenance request",
        error: error.message,
      });
  }
};

// Update maintenance request (admin only)
exports.updateMaintenanceRequest = async (req, res) => {
  try {
    const request = await MaintenanceRequest.findByPk(req.params.id);
    if (!request) {
      return res.status(404).json({ message: "Maintenance request not found" });
    }

    const { status, assigned_to, resolution_notes, priority } = req.body;
    const updateData = {};

    if (status) updateData.status = status;
    if (assigned_to) updateData.assigned_to = assigned_to;
    if (resolution_notes) updateData.resolution_notes = resolution_notes;
    if (priority) updateData.priority = priority;

    if (status === "resolved") {
      updateData.resolved_at = new Date();

      // Update resource status back to available
      if (request.resource_type === "room") {
        await Room.update(
          { status: "available" },
          { where: { id: request.resource_id } },
        );
      } else {
        await Equipment.update(
          { status: "available" },
          { where: { id: request.resource_id } },
        );
      }
    }

    await request.update(updateData);

    // Notify reporter of status change
    await Notification.create({
      user_id: request.reported_by,
      title: "Maintenance Update",
      message: `Your maintenance request status has been updated to: ${status}`,
      type: status === "resolved" ? "success" : "info",
      link: `/maintenance/${request.id}`,
    });

    res.json({ message: "Maintenance request updated successfully", request });
  } catch (error) {
    console.error("Update maintenance request error:", error);
    res
      .status(500)
      .json({
        message: "Error updating maintenance request",
        error: error.message,
      });
  }
};

// Delete maintenance request (admin only)
exports.deleteMaintenanceRequest = async (req, res) => {
  try {
    const request = await MaintenanceRequest.findByPk(req.params.id);
    if (!request) {
      return res.status(404).json({ message: "Maintenance request not found" });
    }

    await request.destroy();
    res.json({ message: "Maintenance request deleted successfully" });
  } catch (error) {
    console.error("Delete maintenance request error:", error);
    res
      .status(500)
      .json({
        message: "Error deleting maintenance request",
        error: error.message,
      });
  }
};

// Get maintenance statistics
exports.getMaintenanceStats = async (req, res) => {
  try {
    const totalRequests = await MaintenanceRequest.count();
    const pendingRequests = await MaintenanceRequest.count({
      where: { status: "pending" },
    });
    const inProgressRequests = await MaintenanceRequest.count({
      where: { status: "in_progress" },
    });
    const resolvedRequests = await MaintenanceRequest.count({
      where: { status: "resolved" },
    });

    const byPriority = await MaintenanceRequest.findAll({
      attributes: [
        "priority",
        [require("sequelize").fn("COUNT", "*"), "count"],
      ],
      where: { status: { [Op.ne]: "resolved" } },
      group: ["priority"],
    });

    res.json({
      total: totalRequests,
      pending: pendingRequests,
      inProgress: inProgressRequests,
      resolved: resolvedRequests,
      byPriority,
    });
  } catch (error) {
    console.error("Get maintenance stats error:", error);
    res
      .status(500)
      .json({
        message: "Error fetching maintenance statistics",
        error: error.message,
      });
  }
};

// Get user's maintenance requests
exports.getMyMaintenanceRequests = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    const where = { reported_by: req.user.id };
    if (status) where.status = status;

    const { count, rows: requests } = await MaintenanceRequest.findAndCountAll({
      where,
      include: [
        { model: User, as: "assignee", attributes: ["id", "name", "email"] },
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [["created_at", "DESC"]],
    });

    res.json({
      requests,
      pagination: {
        total: count,
        page: parseInt(page),
        pages: Math.ceil(count / limit),
      },
    });
  } catch (error) {
    console.error("Get my maintenance requests error:", error);
    res
      .status(500)
      .json({
        message: "Error fetching maintenance requests",
        error: error.message,
      });
  }
};
