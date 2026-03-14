const { Room } = require("../models");
const { Op } = require("sequelize");

// Get all rooms
exports.getAllRooms = async (req, res) => {
  try {
    const {
      resource_type,
      status,
      building,
      search,
      page = 1,
      limit = 10,
    } = req.query;
    const offset = (page - 1) * limit;

    const where = {};
    if (resource_type) where.resource_type = resource_type;
    if (status) where.status = status;
    if (building) where.building = building;
    if (search) {
      where[Op.or] = [
        { room_name: { [Op.like]: `%${search}%` } },
        { building: { [Op.like]: `%${search}%` } },
      ];
    }

    const { count, rows: rooms } = await Room.findAndCountAll({
      where,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [["room_name", "ASC"]],
    });

    res.json({
      rooms,
      pagination: {
        total: count,
        page: parseInt(page),
        pages: Math.ceil(count / limit),
      },
    });
  } catch (error) {
    console.error("Get all rooms error:", error);
    res
      .status(500)
      .json({ message: "Error fetching rooms", error: error.message });
  }
};

// Get room by ID
exports.getRoomById = async (req, res) => {
  try {
    const room = await Room.findByPk(req.params.id);
    if (!room) {
      return res.status(404).json({ message: "Room not found" });
    }
    res.json(room);
  } catch (error) {
    console.error("Get room error:", error);
    res
      .status(500)
      .json({ message: "Error fetching room", error: error.message });
  }
};

// Create new room (admin only)
exports.createRoom = async (req, res) => {
  try {
    const {
      room_name,
      capacity,
      building,
      resource_type,
      status,
      description,
      amenities,
    } = req.body;

    const room = await Room.create({
      room_name,
      capacity,
      building,
      resource_type,
      status,
      description,
      amenities,
    });

    res.status(201).json({ message: "Room created successfully", room });
  } catch (error) {
    console.error("Create room error:", error);
    res
      .status(500)
      .json({ message: "Error creating room", error: error.message });
  }
};

// Update room (admin only)
exports.updateRoom = async (req, res) => {
  try {
    const room = await Room.findByPk(req.params.id);
    if (!room) {
      return res.status(404).json({ message: "Room not found" });
    }

    await room.update(req.body);
    res.json({ message: "Room updated successfully", room });
  } catch (error) {
    console.error("Update room error:", error);
    res
      .status(500)
      .json({ message: "Error updating room", error: error.message });
  }
};

// Delete room (admin only)
exports.deleteRoom = async (req, res) => {
  try {
    const room = await Room.findByPk(req.params.id);
    if (!room) {
      return res.status(404).json({ message: "Room not found" });
    }

    await room.destroy();
    res.json({ message: "Room deleted successfully" });
  } catch (error) {
    console.error("Delete room error:", error);
    res
      .status(500)
      .json({ message: "Error deleting room", error: error.message });
  }
};

// Get room statistics
exports.getRoomStats = async (req, res) => {
  try {
    const totalRooms = await Room.count();
    const availableRooms = await Room.count({ where: { status: "available" } });
    const occupiedRooms = await Room.count({ where: { status: "occupied" } });
    const maintenanceRooms = await Room.count({
      where: { status: "maintenance" },
    });

    const byType = await Room.findAll({
      attributes: [
        "resource_type",
        [require("sequelize").fn("COUNT", "*"), "count"],
      ],
      group: ["resource_type"],
    });

    res.json({
      total: totalRooms,
      available: availableRooms,
      occupied: occupiedRooms,
      maintenance: maintenanceRooms,
      byType,
    });
  } catch (error) {
    console.error("Get room stats error:", error);
    res
      .status(500)
      .json({
        message: "Error fetching room statistics",
        error: error.message,
      });
  }
};

// Get available rooms for booking
exports.getAvailableRooms = async (req, res) => {
  try {
    const rooms = await Room.findAll({
      where: { status: "available" },
      order: [["room_name", "ASC"]],
    });
    res.json(rooms);
  } catch (error) {
    console.error("Get available rooms error:", error);
    res
      .status(500)
      .json({
        message: "Error fetching available rooms",
        error: error.message,
      });
  }
};
