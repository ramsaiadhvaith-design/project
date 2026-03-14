const { DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  const Equipment = sequelize.define(
    "Equipment",
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      equipment_name: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },
      quantity: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 1,
        validate: {
          min: 0,
        },
      },
      available_quantity: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 1,
        validate: {
          min: 0,
        },
      },
      status: {
        type: DataTypes.STRING(20),
        defaultValue: "available",
      },
      category: {
        type: DataTypes.STRING(50),
      },
      location: {
        type: DataTypes.STRING(100),
      },
      description: {
        type: DataTypes.TEXT,
      },
    },
    {
      tableName: "equipment",
      timestamps: true,
      createdAt: "created_at",
      updatedAt: "updated_at",
    },
  );

  return Equipment;
};
