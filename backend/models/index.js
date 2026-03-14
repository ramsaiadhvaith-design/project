const { Sequelize } = require("sequelize");
const config = require("../config/database");

const env = process.env.NODE_ENV || "development";
const dbConfig = config[env];

const sequelize = new Sequelize({
  dialect: dbConfig.dialect,
  storage: dbConfig.storage,
  logging: dbConfig.logging,
});

// Import models
const User = require("./User")(sequelize);
const Room = require("./Room")(sequelize);
const Equipment = require("./Equipment")(sequelize);
const Booking = require("./Booking")(sequelize);
const MaintenanceRequest = require("./MaintenanceRequest")(sequelize);
const Notification = require("./Notification")(sequelize);

// Define associations
User.hasMany(Booking, { foreignKey: "user_id", as: "bookings" });
Booking.belongsTo(User, { foreignKey: "user_id", as: "user" });

User.hasMany(MaintenanceRequest, {
  foreignKey: "reported_by",
  as: "reportedMaintenance",
});
MaintenanceRequest.belongsTo(User, {
  foreignKey: "reported_by",
  as: "reporter",
});

User.hasMany(MaintenanceRequest, {
  foreignKey: "assigned_to",
  as: "assignedMaintenance",
});
MaintenanceRequest.belongsTo(User, {
  foreignKey: "assigned_to",
  as: "assignee",
});

User.hasMany(Notification, { foreignKey: "user_id", as: "notifications" });
Notification.belongsTo(User, { foreignKey: "user_id", as: "user" });

module.exports = {
  sequelize,
  Sequelize,
  User,
  Room,
  Equipment,
  Booking,
  MaintenanceRequest,
  Notification,
};
