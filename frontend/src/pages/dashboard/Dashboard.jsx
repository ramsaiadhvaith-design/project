import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { dashboardAPI } from "../../api";
import { useAuth } from "../../context/AuthContext";
import {
  HiOutlineOfficeBuilding,
  HiOutlineDesktopComputer,
  HiOutlineCalendar,
  HiOutlineClock,
  HiOutlineUsers,
  HiOutlineCog,
} from "react-icons/hi";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from "chart.js";
import { Bar, Doughnut } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
);

const Dashboard = () => {
  const { user, isAdmin } = useAuth();
  const [stats, setStats] = useState(null);
  const [bookingTrends, setBookingTrends] = useState([]);
  const [upcomingBookings, setUpcomingBookings] = useState([]);
  const [recentActivities, setRecentActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [statsRes, trendsRes, upcomingRes, activitiesRes] =
        await Promise.all([
          dashboardAPI.getStats(),
          dashboardAPI.getBookingTrends(),
          dashboardAPI.getUpcomingBookings(),
          dashboardAPI.getRecentActivities(),
        ]);

      setStats(statsRes.data);
      setBookingTrends(trendsRes.data);
      setUpcomingBookings(upcomingRes.data);
      setRecentActivities(activitiesRes.data);
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  const statCards = stats
    ? [
        {
          title: "Total Rooms",
          value: stats.rooms.total,
          subtext: `${stats.rooms.available} available`,
          icon: HiOutlineOfficeBuilding,
          color: "bg-blue-500",
          lightColor: "bg-blue-50",
        },
        {
          title: "Equipment",
          value: stats.equipment.total,
          subtext: `${stats.equipment.available} available`,
          icon: HiOutlineDesktopComputer,
          color: "bg-purple-500",
          lightColor: "bg-purple-50",
        },
        {
          title: "Active Bookings",
          value: stats.bookings.active,
          subtext: `${stats.bookings.pending} pending`,
          icon: HiOutlineCalendar,
          color: "bg-green-500",
          lightColor: "bg-green-50",
        },
        {
          title: "Today's Bookings",
          value: stats.bookings.today,
          subtext: "Scheduled for today",
          icon: HiOutlineClock,
          color: "bg-orange-500",
          lightColor: "bg-orange-50",
        },
        ...(isAdmin
          ? [
              {
                title: "Total Users",
                value: stats.users.total,
                subtext: "Registered users",
                icon: HiOutlineUsers,
                color: "bg-indigo-500",
                lightColor: "bg-indigo-50",
              },
            ]
          : []),
        {
          title: "Maintenance",
          value: stats.maintenance.pending,
          subtext: "Pending requests",
          icon: HiOutlineCog,
          color: "bg-red-500",
          lightColor: "bg-red-50",
        },
      ]
    : [];

  const bookingChartData = {
    labels: bookingTrends.map((item) => item.day),
    datasets: [
      {
        label: "Bookings",
        data: bookingTrends.map((item) => item.bookings),
        backgroundColor: "rgba(59, 130, 246, 0.8)",
        borderRadius: 6,
      },
    ],
  };

  const bookingChartOptions = {
    responsive: true,
    plugins: {
      legend: { display: false },
      title: { display: false },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: { stepSize: 1 },
      },
    },
  };

  const resourceChartData = {
    labels: [
      "Rooms Available",
      "Rooms Occupied",
      "Equipment Available",
      "Equipment In Use",
    ],
    datasets: [
      {
        data: stats
          ? [
              stats.rooms.available,
              stats.rooms.total - stats.rooms.available,
              stats.equipment.available,
              stats.equipment.total - stats.equipment.available,
            ]
          : [],
        backgroundColor: [
          "rgba(34, 197, 94, 0.8)",
          "rgba(239, 68, 68, 0.8)",
          "rgba(59, 130, 246, 0.8)",
          "rgba(249, 115, 22, 0.8)",
        ],
      },
    ],
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Welcome Section */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Welcome back, {user?.name}!
          </h1>
          <p className="text-gray-500 mt-1">
            Here's what's happening with campus resources today.
          </p>
        </div>
        <Link
          to="/bookings/new"
          className="btn-primary mt-4 md:mt-0 inline-flex items-center gap-2"
        >
          <HiOutlineCalendar className="w-5 h-5" />
          New Booking
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {statCards.map((stat, index) => (
          <div key={index} className="card p-5">
            <div className="flex items-center gap-4">
              <div className={`${stat.lightColor} p-3 rounded-lg`}>
                <stat.icon
                  className={`w-6 h-6 ${stat.color.replace("bg-", "text-")}`}
                />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-800">{stat.value}</p>
                <p className="text-sm text-gray-500">{stat.title}</p>
              </div>
            </div>
            <p className="text-xs text-gray-400 mt-3">{stat.subtext}</p>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Booking Trends Chart */}
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">
            Booking Trends (Last 7 Days)
          </h3>
          <div className="h-64">
            <Bar data={bookingChartData} options={bookingChartOptions} />
          </div>
        </div>

        {/* Resource Utilization Chart */}
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">
            Resource Overview
          </h3>
          <div className="h-64 flex items-center justify-center">
            <Doughnut
              data={resourceChartData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: { position: "right" },
                },
              }}
            />
          </div>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upcoming Bookings */}
        <div className="card">
          <div className="p-4 border-b border-gray-100 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-800">
              Upcoming Bookings
            </h3>
            <Link
              to="/bookings"
              className="text-sm text-primary-600 hover:underline"
            >
              View all
            </Link>
          </div>
          <div className="p-4">
            {upcomingBookings.length === 0 ? (
              <p className="text-gray-500 text-center py-8">
                No upcoming bookings
              </p>
            ) : (
              <div className="space-y-3">
                {upcomingBookings.slice(0, 5).map((booking) => (
                  <div
                    key={booking.id}
                    className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg"
                  >
                    <div
                      className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                        booking.resource_type === "room"
                          ? "bg-blue-100"
                          : "bg-purple-100"
                      }`}
                    >
                      {booking.resource_type === "room" ? (
                        <HiOutlineOfficeBuilding className="w-5 h-5 text-blue-600" />
                      ) : (
                        <HiOutlineDesktopComputer className="w-5 h-5 text-purple-600" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-800 truncate">
                        {booking.resource?.room_name ||
                          booking.resource?.equipment_name}
                      </p>
                      <p className="text-xs text-gray-500">
                        {booking.booking_date} • {booking.start_time} -{" "}
                        {booking.end_time}
                      </p>
                    </div>
                    <span
                      className={`badge ${
                        booking.status === "approved"
                          ? "badge-success"
                          : "badge-warning"
                      }`}
                    >
                      {booking.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Recent Activities */}
        <div className="card">
          <div className="p-4 border-b border-gray-100">
            <h3 className="text-lg font-semibold text-gray-800">
              Recent Activities
            </h3>
          </div>
          <div className="p-4">
            {recentActivities.length === 0 ? (
              <p className="text-gray-500 text-center py-8">
                No recent activities
              </p>
            ) : (
              <div className="space-y-3">
                {recentActivities.slice(0, 5).map((activity, index) => (
                  <div
                    key={index}
                    className="flex items-start gap-3 p-3 hover:bg-gray-50 rounded-lg transition-colors"
                  >
                    <div
                      className={`w-2 h-2 rounded-full mt-2 ${
                        activity.type === "booking"
                          ? "bg-blue-500"
                          : "bg-orange-500"
                      }`}
                    />
                    <div>
                      <p className="text-sm text-gray-800">{activity.action}</p>
                      <p className="text-xs text-gray-500">
                        by {activity.user} •{" "}
                        {new Date(activity.timestamp).toLocaleDateString()}
                      </p>
                    </div>
                    <span
                      className={`ml-auto badge ${
                        activity.status === "approved"
                          ? "badge-success"
                          : activity.status === "pending"
                            ? "badge-warning"
                            : activity.status === "rejected"
                              ? "badge-danger"
                              : "badge-info"
                      }`}
                    >
                      {activity.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
