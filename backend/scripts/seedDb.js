require("dotenv").config();
const {
  sequelize,
  User,
  Room,
  Equipment,
  Booking,
  MaintenanceRequest,
  Notification,
} = require("../models");
const bcrypt = require("bcrypt");

const seedDatabase = async () => {
  try {
    console.log("Starting database seed...");

    // Sync database
    await sequelize.sync({ force: true });
    console.log("✓ Database synced");

    // Seed Users
    const users = await User.bulkCreate(
      [
        {
          name: "Admin User",
          email: "admin@college.edu",
          password: await bcrypt.hash("password123", 10),
          role: "admin",
        },
        {
          name: "Ranganath Reddy",
          email: "reddy@college.edu",
          password: await bcrypt.hash("password123", 10),
          role: "student",
        },
        {
          name: "Dr. Priya Sharma",
          email: "priya.sharma@college.edu",
          password: await bcrypt.hash("password123", 10),
          role: "faculty",
        },
        {
          name: "Amit Kumar",
          email: "amit.kumar@college.edu",
          password: await bcrypt.hash("password123", 10),
          role: "student",
        },
        {
          name: "Dr. Rajesh Verma",
          email: "rajesh.verma@college.edu",
          password: await bcrypt.hash("password123", 10),
          role: "faculty",
        },
        {
          name: "Sneha Patel",
          email: "sneha.patel@college.edu",
          password: await bcrypt.hash("password123", 10),
          role: "student",
        },
      ],
      { individualHooks: false },
    );
    console.log("✓ Users seeded");

    // Seed Rooms
    const rooms = await Room.bulkCreate([
      {
        room_name: "Lecture Hall A",
        capacity: 120,
        building: "Main Building",
        resource_type: "classroom",
        status: "available",
        description: "Large lecture hall with tiered seating",
        amenities: ["projector", "whiteboard", "ac", "mic_system"],
      },
      {
        room_name: "Computer Lab 1",
        capacity: 40,
        building: "IT Block",
        resource_type: "lab",
        status: "available",
        description: "Modern computer lab with high-speed internet",
        amenities: ["computers", "projector", "ac", "printer"],
      },
      {
        room_name: "Computer Lab 2",
        capacity: 35,
        building: "IT Block",
        resource_type: "lab",
        status: "available",
        description: "Software development lab",
        amenities: ["computers", "projector", "ac"],
      },
      {
        room_name: "Conference Room 101",
        capacity: 20,
        building: "Admin Block",
        resource_type: "conference_room",
        status: "available",
        description: "Executive conference room",
        amenities: ["projector", "video_conferencing", "ac", "whiteboard"],
      },
      {
        room_name: "Seminar Hall",
        capacity: 80,
        building: "Main Building",
        resource_type: "event_hall",
        status: "available",
        description: "Multi-purpose seminar hall",
        amenities: ["projector", "stage", "ac", "mic_system", "recording"],
      },
      {
        room_name: "Physics Lab",
        capacity: 30,
        building: "Science Block",
        resource_type: "lab",
        status: "available",
        description: "Well-equipped physics laboratory",
        amenities: ["lab_equipment", "projector", "ac"],
      },
      {
        room_name: "Chemistry Lab",
        capacity: 30,
        building: "Science Block",
        resource_type: "lab",
        status: "maintenance",
        description: "Chemistry laboratory with fume hoods",
        amenities: ["lab_equipment", "fume_hood", "ac", "safety_equipment"],
      },
      {
        room_name: "Classroom 201",
        capacity: 50,
        building: "Main Building",
        resource_type: "classroom",
        status: "available",
        description: "Standard classroom",
        amenities: ["projector", "whiteboard", "ac"],
      },
      {
        room_name: "Classroom 202",
        capacity: 50,
        building: "Main Building",
        resource_type: "classroom",
        status: "available",
        description: "Standard classroom",
        amenities: ["projector", "whiteboard", "ac"],
      },
      {
        room_name: "Auditorium",
        capacity: 500,
        building: "Cultural Block",
        resource_type: "event_hall",
        status: "available",
        description: "Main auditorium for large events",
        amenities: ["projector", "stage", "ac", "lighting", "sound_system"],
      },
    ]);
    console.log("✓ Rooms seeded");

    // Seed Equipment
    const equipment = await Equipment.bulkCreate([
      {
        equipment_name: "Projector - Epson EB-X51",
        quantity: 15,
        available_quantity: 12,
        status: "available",
        category: "AV Equipment",
        location: "IT Storage",
        description: "Full HD projector with HDMI",
      },
      {
        equipment_name: "Projector - BenQ MX535",
        quantity: 10,
        available_quantity: 8,
        status: "available",
        category: "AV Equipment",
        location: "IT Storage",
        description: "Portable projector",
      },
      {
        equipment_name: "Laptop - Dell Latitude",
        quantity: 20,
        available_quantity: 15,
        status: "available",
        category: "Computing",
        location: "IT Lab",
        description: "Dell Latitude 5520 laptops",
      },
      {
        equipment_name: "Laptop - HP ProBook",
        quantity: 15,
        available_quantity: 10,
        status: "available",
        category: "Computing",
        location: "IT Lab",
        description: "HP ProBook 450 G8",
      },
      {
        equipment_name: "Wireless Microphone Set",
        quantity: 8,
        available_quantity: 6,
        status: "available",
        category: "Audio Equipment",
        location: "AV Room",
        description: "Shure wireless microphone system",
      },
      {
        equipment_name: "PA System",
        quantity: 5,
        available_quantity: 4,
        status: "available",
        category: "Audio Equipment",
        location: "AV Room",
        description: "Portable PA system with speakers",
      },
      {
        equipment_name: "DSLR Camera - Canon",
        quantity: 5,
        available_quantity: 3,
        status: "available",
        category: "Photography",
        location: "Media Room",
        description: "Canon EOS 90D with lenses",
      },
      {
        equipment_name: "Video Camera - Sony",
        quantity: 3,
        available_quantity: 2,
        status: "available",
        category: "Photography",
        location: "Media Room",
        description: "Sony PXW-Z90V 4K camcorder",
      },
      {
        equipment_name: "Whiteboard - Portable",
        quantity: 20,
        available_quantity: 18,
        status: "available",
        category: "Presentation",
        location: "Supply Room",
        description: "Portable magnetic whiteboard",
      },
      {
        equipment_name: "Document Camera",
        quantity: 10,
        available_quantity: 8,
        status: "available",
        category: "AV Equipment",
        location: "IT Storage",
        description: "ELMO document camera",
      },
      {
        equipment_name: "3D Printer",
        quantity: 2,
        available_quantity: 1,
        status: "available",
        category: "Lab Equipment",
        location: "Fab Lab",
        description: "Creality Ender 3 V2",
      },
      {
        equipment_name: "Arduino Kit",
        quantity: 30,
        available_quantity: 25,
        status: "available",
        category: "Lab Equipment",
        location: "Electronics Lab",
        description: "Arduino Uno starter kit",
      },
      {
        equipment_name: "Raspberry Pi Kit",
        quantity: 25,
        available_quantity: 20,
        status: "available",
        category: "Lab Equipment",
        location: "Electronics Lab",
        description: "Raspberry Pi 4 with accessories",
      },
    ]);
    console.log("✓ Equipment seeded");

    // Get today's date
    const today = new Date().toISOString().split("T")[0];
    const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000)
      .toISOString()
      .split("T")[0];
    const dayAfter = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000)
      .toISOString()
      .split("T")[0];

    // Seed Bookings
    await Booking.bulkCreate([
      {
        user_id: 2,
        resource_type: "room",
        resource_id: 1,
        booking_date: today,
        start_time: "09:00:00",
        end_time: "11:00:00",
        purpose: "Data Structures lecture",
        status: "approved",
      },
      {
        user_id: 3,
        resource_type: "room",
        resource_id: 2,
        booking_date: today,
        start_time: "14:00:00",
        end_time: "16:00:00",
        purpose: "Programming Lab session",
        status: "approved",
      },
      {
        user_id: 4,
        resource_type: "equipment",
        resource_id: 1,
        booking_date: today,
        start_time: "10:00:00",
        end_time: "12:00:00",
        purpose: "Presentation for seminar",
        status: "pending",
      },
      {
        user_id: 5,
        resource_type: "room",
        resource_id: 4,
        booking_date: tomorrow,
        start_time: "11:00:00",
        end_time: "13:00:00",
        purpose: "Faculty meeting",
        status: "approved",
      },
      {
        user_id: 2,
        resource_type: "equipment",
        resource_id: 3,
        booking_date: dayAfter,
        start_time: "09:00:00",
        end_time: "17:00:00",
        purpose: "Project work",
        status: "pending",
      },
      {
        user_id: 6,
        resource_type: "room",
        resource_id: 5,
        booking_date: dayAfter,
        start_time: "15:00:00",
        end_time: "18:00:00",
        purpose: "Student seminar presentation",
        status: "pending",
      },
      {
        user_id: 3,
        resource_type: "equipment",
        resource_id: 7,
        booking_date: tomorrow,
        start_time: "09:00:00",
        end_time: "17:00:00",
        purpose: "Event photography",
        status: "approved",
      },
      {
        user_id: 4,
        resource_type: "room",
        resource_id: 8,
        booking_date: dayAfter,
        start_time: "08:00:00",
        end_time: "10:00:00",
        purpose: "Study group meeting",
        status: "rejected",
      },
    ]);
    console.log("✓ Bookings seeded");

    // Seed Maintenance Requests
    await MaintenanceRequest.bulkCreate([
      {
        resource_type: "room",
        resource_id: 7,
        description: "Fume hood ventilation not working properly",
        priority: "high",
        reported_by: 3,
        status: "in_progress",
      },
      {
        resource_type: "equipment",
        resource_id: 1,
        description: "Projector bulb needs replacement",
        priority: "medium",
        reported_by: 2,
        status: "pending",
      },
      {
        resource_type: "room",
        resource_id: 2,
        description: "AC not cooling properly",
        priority: "medium",
        reported_by: 5,
        status: "pending",
      },
      {
        resource_type: "equipment",
        resource_id: 5,
        description: "Microphone feedback issue",
        priority: "low",
        reported_by: 3,
        status: "resolved",
      },
      {
        resource_type: "room",
        resource_id: 10,
        description: "Stage lighting malfunction",
        priority: "high",
        reported_by: 1,
        status: "in_progress",
      },
    ]);
    console.log("✓ Maintenance requests seeded");

    // Seed Notifications
    await Notification.bulkCreate([
      {
        user_id: 2,
        title: "Booking Approved",
        message: "Your booking for Lecture Hall A has been approved.",
        type: "success",
        is_read: true,
      },
      {
        user_id: 4,
        title: "Booking Pending",
        message: "Your booking request for Projector is pending approval.",
        type: "info",
        is_read: false,
      },
      {
        user_id: 3,
        title: "Maintenance Update",
        message: "Maintenance request for Chemistry Lab is in progress.",
        type: "warning",
        is_read: false,
      },
      {
        user_id: 6,
        title: "New Resource Available",
        message: "New 3D Printer available for booking in Fab Lab.",
        type: "info",
        is_read: false,
      },
      {
        user_id: 2,
        title: "Booking Reminder",
        message: "Your booking for Computer Lab 1 is scheduled for tomorrow.",
        type: "info",
        is_read: false,
      },
      {
        user_id: 5,
        title: "Request Approved",
        message: "Your equipment request has been approved.",
        type: "success",
        is_read: true,
      },
    ]);
    console.log("✓ Notifications seeded");

    console.log("\n✓ Database seeded successfully!");
    console.log("\nTest Credentials:");
    console.log("  Admin: admin@college.edu / password123");
    console.log("  Faculty: priya.sharma@college.edu / password123");
    console.log("  Student: reddy@college.edu / password123");

    process.exit(0);
  } catch (error) {
    console.error("✗ Error seeding database:", error);
    process.exit(1);
  }
};

seedDatabase();
