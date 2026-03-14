const { Equipment } = require("../models");
const { Op } = require("sequelize");

// Get all equipment
exports.getAllEquipment = async (req, res) => {
  try {
    const { category, status, search, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    const where = {};
    if (category) where.category = category;
    if (status) where.status = status;
    if (search) {
      where[Op.or] = [
        { equipment_name: { [Op.like]: `%${search}%` } },
        { category: { [Op.like]: `%${search}%` } },
      ];
    }

    const { count, rows: equipment } = await Equipment.findAndCountAll({
      where,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [["equipment_name", "ASC"]],
    });

    res.json({
      equipment,
      pagination: {
        total: count,
        page: parseInt(page),
        pages: Math.ceil(count / limit),
      },
    });
  } catch (error) {
    console.error("Get all equipment error:", error);
    res
      .status(500)
      .json({ message: "Error fetching equipment", error: error.message });
  }
};

// Get equipment by ID
exports.getEquipmentById = async (req, res) => {
  try {
    const equipment = await Equipment.findByPk(req.params.id);
    if (!equipment) {
      return res.status(404).json({ message: "Equipment not found" });
    }
    res.json(equipment);
  } catch (error) {
    console.error("Get equipment error:", error);
    res
      .status(500)
      .json({ message: "Error fetching equipment", error: error.message });
  }
};

// Create new equipment (admin only)
exports.createEquipment = async (req, res) => {
  try {
    const {
      equipment_name,
      quantity,
      available_quantity,
      status,
      category,
      location,
      description,
    } = req.body;

    const equipment = await Equipment.create({
      equipment_name,
      quantity,
      available_quantity: available_quantity || quantity,
      status,
      category,
      location,
      description,
    });

    res
      .status(201)
      .json({ message: "Equipment created successfully", equipment });
  } catch (error) {
    console.error("Create equipment error:", error);
    res
      .status(500)
      .json({ message: "Error creating equipment", error: error.message });
  }
};

// Update equipment (admin only)
exports.updateEquipment = async (req, res) => {
  try {
    const equipment = await Equipment.findByPk(req.params.id);
    if (!equipment) {
      return res.status(404).json({ message: "Equipment not found" });
    }

    await equipment.update(req.body);
    res.json({ message: "Equipment updated successfully", equipment });
  } catch (error) {
    console.error("Update equipment error:", error);
    res
      .status(500)
      .json({ message: "Error updating equipment", error: error.message });
  }
};

// Delete equipment (admin only)
exports.deleteEquipment = async (req, res) => {
  try {
    const equipment = await Equipment.findByPk(req.params.id);
    if (!equipment) {
      return res.status(404).json({ message: "Equipment not found" });
    }

    await equipment.destroy();
    res.json({ message: "Equipment deleted successfully" });
  } catch (error) {
    console.error("Delete equipment error:", error);
    res
      .status(500)
      .json({ message: "Error deleting equipment", error: error.message });
  }
};

// Get equipment statistics
exports.getEquipmentStats = async (req, res) => {
  try {
    const totalEquipment = await Equipment.count();
    const availableEquipment = await Equipment.count({
      where: { status: "available" },
    });
    const inUseEquipment = await Equipment.count({
      where: { status: "in_use" },
    });
    const maintenanceEquipment = await Equipment.count({
      where: { status: "maintenance" },
    });

    const byCategory = await Equipment.findAll({
      attributes: [
        "category",
        [require("sequelize").fn("COUNT", "*"), "count"],
      ],
      group: ["category"],
    });

    res.json({
      total: totalEquipment,
      available: availableEquipment,
      inUse: inUseEquipment,
      maintenance: maintenanceEquipment,
      byCategory,
    });
  } catch (error) {
    console.error("Get equipment stats error:", error);
    res
      .status(500)
      .json({
        message: "Error fetching equipment statistics",
        error: error.message,
      });
  }
};

// Get available equipment for booking
exports.getAvailableEquipment = async (req, res) => {
  try {
    const equipment = await Equipment.findAll({
      where: {
        status: "available",
        available_quantity: { [Op.gt]: 0 },
      },
      order: [["equipment_name", "ASC"]],
    });
    res.json(equipment);
  } catch (error) {
    console.error("Get available equipment error:", error);
    res
      .status(500)
      .json({
        message: "Error fetching available equipment",
        error: error.message,
      });
  }
};
