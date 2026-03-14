import { useState, useEffect } from "react";
import { notificationsAPI } from "../../api";
import toast from "react-hot-toast";
import {
  HiOutlineBell,
  HiOutlineCheck,
  HiOutlineTrash,
  HiOutlineCalendar,
  HiOutlineCog,
  HiOutlineInformationCircle,
} from "react-icons/hi";

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("");

  useEffect(() => {
    fetchNotifications();
  }, [filter]);

  const fetchNotifications = async () => {
    try {
      const params = { limit: 100 };
      if (filter === "unread") params.is_read = false;
      if (filter === "read") params.is_read = true;

      const { data } = await notificationsAPI.getAll(params);
      setNotifications(data.notifications);
    } catch (error) {
      console.error("Error fetching notifications:", error);
      toast.error("Failed to fetch notifications");
    } finally {
      setLoading(false);
    }
  };

  const handleMarkRead = async (id) => {
    try {
      await notificationsAPI.markRead(id);
      fetchNotifications();
    } catch (error) {
      toast.error("Failed to mark as read");
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationsAPI.markAllRead();
      toast.success("All notifications marked as read");
      fetchNotifications();
    } catch (error) {
      toast.error("Failed to mark all as read");
    }
  };

  const handleDelete = async (id) => {
    try {
      await notificationsAPI.delete(id);
      toast.success("Notification deleted");
      fetchNotifications();
    } catch (error) {
      toast.error("Failed to delete notification");
    }
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case "booking_approved":
      case "booking_rejected":
      case "booking_cancelled":
        return <HiOutlineCalendar className="w-5 h-5" />;
      case "maintenance_update":
        return <HiOutlineCog className="w-5 h-5" />;
      default:
        return <HiOutlineInformationCircle className="w-5 h-5" />;
    }
  };

  const getTypeColor = (type) => {
    switch (type) {
      case "booking_approved":
        return "bg-green-50 text-green-600";
      case "booking_rejected":
        return "bg-red-50 text-red-600";
      case "booking_cancelled":
        return "bg-gray-50 text-gray-600";
      case "maintenance_update":
        return "bg-blue-50 text-blue-600";
      default:
        return "bg-primary-50 text-primary-600";
    }
  };

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Notifications</h1>
          <p className="text-gray-500">
            {unreadCount > 0
              ? `You have ${unreadCount} unread notifications`
              : "All caught up!"}
          </p>
        </div>
        {unreadCount > 0 && (
          <button
            onClick={handleMarkAllRead}
            className="btn-secondary flex items-center gap-2"
          >
            <HiOutlineCheck className="w-5 h-5" />
            Mark All as Read
          </button>
        )}
      </div>

      {/* Filter */}
      <div className="card p-4">
        <div className="flex gap-2 flex-wrap">
          {[
            { value: "", label: "All" },
            { value: "unread", label: "Unread" },
            { value: "read", label: "Read" },
          ].map((option) => (
            <button
              key={option.value}
              onClick={() => setFilter(option.value)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                filter === option.value
                  ? "bg-primary-600 text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {/* Notifications List */}
      <div className="space-y-3">
        {notifications.map((notification) => (
          <div
            key={notification.id}
            className={`card p-4 transition-colors ${
              !notification.is_read ? "bg-primary-50 border-primary-200" : ""
            }`}
          >
            <div className="flex items-start gap-4">
              <div
                className={`w-10 h-10 rounded-lg flex items-center justify-center ${getTypeColor(notification.type)}`}
              >
                {getTypeIcon(notification.type)}
              </div>

              <div className="flex-1">
                <h3
                  className={`font-medium ${!notification.is_read ? "text-gray-900" : "text-gray-700"}`}
                >
                  {notification.title}
                </h3>
                <p className="text-sm text-gray-600 mt-1">
                  {notification.message}
                </p>
                <p className="text-xs text-gray-400 mt-2">
                  {new Date(notification.created_at).toLocaleString()}
                </p>
              </div>

              <div className="flex items-center gap-2">
                {!notification.is_read && (
                  <button
                    onClick={() => handleMarkRead(notification.id)}
                    className="p-2 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                    title="Mark as read"
                  >
                    <HiOutlineCheck className="w-5 h-5" />
                  </button>
                )}
                <button
                  onClick={() => handleDelete(notification.id)}
                  className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  title="Delete"
                >
                  <HiOutlineTrash className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {notifications.length === 0 && (
        <div className="card p-12 text-center">
          <HiOutlineBell className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">
            {filter === "unread"
              ? "No unread notifications"
              : "No notifications yet"}
          </p>
        </div>
      )}
    </div>
  );
};

export default Notifications;
