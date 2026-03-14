const { DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  const Room = sequelize.define(
    "Room",
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      room_name: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },
      capacity: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
          min: 1,
        },
      },
      building: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },
      resource_type: {
        type: DataTypes.STRING(30),
        defaultValue: "classroom",
      },
      status: {
        type: DataTypes.STRING(20),
        defaultValue: "available",
      },
      description: {
        type: DataTypes.TEXT,
      },
      amenities: {
        type: DataTypes.JSON,
        defaultValue: [],
      },
    },
    {
      tableName: "rooms",
      timestamps: true,
      createdAt: "created_at",
      updatedAt: "updated_at",
    },
  );

  return Room;
};
