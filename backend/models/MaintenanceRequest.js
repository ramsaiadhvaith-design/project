const { DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  const MaintenanceRequest = sequelize.define(
    "MaintenanceRequest",
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      resource_type: {
        type: DataTypes.STRING(20),
        allowNull: false,
      },
      resource_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      priority: {
        type: DataTypes.STRING(20),
        defaultValue: "medium",
      },
      reported_by: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: "users",
          key: "id",
        },
      },
      assigned_to: {
        type: DataTypes.INTEGER,
        references: {
          model: "users",
          key: "id",
        },
      },
      status: {
        type: DataTypes.STRING(20),
        defaultValue: "pending",
      },
      resolution_notes: {
        type: DataTypes.TEXT,
      },
      resolved_at: {
        type: DataTypes.DATE,
      },
    },
    {
      tableName: "maintenance_requests",
      timestamps: true,
      createdAt: "created_at",
      updatedAt: "updated_at",
    },
  );

  return MaintenanceRequest;
};
