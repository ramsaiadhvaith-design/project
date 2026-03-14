import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { bookingsAPI } from "../../api";
import toast from "react-hot-toast";
import {
  HiOutlineCalendar,
  HiOutlinePlus,
  HiOutlineOfficeBuilding,
  HiOutlineDesktopComputer,
  HiOutlineX,
} from "react-icons/hi";

const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("");

  useEffect(() => {
    fetchBookings();
  }, [filter]);

  const fetchBookings = async () => {
    try {
      const params = { limit: 100 };
      if (filter) params.status = filter;

      const { data } = await bookingsAPI.getMyBookings(params);
      setBookings(data.bookings);
    } catch (error) {
      console.error("Error fetching bookings:", error);
      toast.error("Failed to fetch bookings");
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (id) => {
    if (!confirm("Are you sure you want to cancel this booking?")) return;
    try {
      await bookingsAPI.cancel(id);
      toast.success("Booking cancelled successfully");
      fetchBookings();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to cancel booking");
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      pending: "badge-warning",
      approved: "badge-success",
      rejected: "badge-danger",
      cancelled: "badge-gray",
      completed: "badge-info",
    };
    return badges[status] || "badge-gray";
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
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">My Bookings</h1>
          <p className="text-gray-500">
            View and manage your resource bookings
          </p>
        </div>
        <Link
          to="/bookings/new"
          className="btn-primary flex items-center gap-2"
        >
          <HiOutlinePlus className="w-5 h-5" />
          New Booking
        </Link>
      </div>

      {/* Filter */}
      <div className="card p-4">
        <div className="flex gap-2 flex-wrap">
          {[
            "",
            "pending",
            "approved",
            "rejected",
            "cancelled",
            "completed",
          ].map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                filter === status
                  ? "bg-primary-600 text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {status || "All"}
            </button>
          ))}
        </div>
      </div>

      {/* Bookings List */}
      <div className="space-y-4">
        {bookings.map((booking) => (
          <div key={booking.id} className="card p-5">
            <div className="flex flex-col md:flex-row md:items-center gap-4">
              <div
                className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                  booking.resource_type === "room"
                    ? "bg-blue-50"
                    : "bg-purple-50"
                }`}
              >
                {booking.resource_type === "room" ? (
                  <HiOutlineOfficeBuilding className="w-6 h-6 text-blue-600" />
                ) : (
                  <HiOutlineDesktopComputer className="w-6 h-6 text-purple-600" />
                )}
              </div>

              <div className="flex-1">
                <h3 className="font-semibold text-gray-800">
                  {booking.resource?.room_name ||
                    booking.resource?.equipment_name ||
                    "Resource"}
                </h3>
                <p className="text-sm text-gray-500">
                  {booking.booking_date} • {booking.start_time} -{" "}
                  {booking.end_time}
                </p>
                {booking.purpose && (
                  <p className="text-sm text-gray-600 mt-1">
                    {booking.purpose}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-3">
                <span className={`badge ${getStatusBadge(booking.status)}`}>
                  {booking.status}
                </span>

                {(booking.status === "pending" ||
                  booking.status === "approved") && (
                  <button
                    onClick={() => handleCancel(booking.id)}
                    className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    title="Cancel Booking"
                  >
                    <HiOutlineX className="w-5 h-5" />
                  </button>
                )}
              </div>
            </div>

            {booking.admin_notes && (
              <div className="mt-4 pt-4 border-t border-gray-100">
                <p className="text-sm text-gray-500">
                  <span className="font-medium">Admin Notes:</span>{" "}
                  {booking.admin_notes}
                </p>
              </div>
            )}
          </div>
        ))}
      </div>

      {bookings.length === 0 && (
        <div className="card p-12 text-center">
          <HiOutlineCalendar className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 mb-4">No bookings found</p>
          <Link
            to="/bookings/new"
            className="btn-primary inline-flex items-center gap-2"
          >
            <HiOutlinePlus className="w-5 h-5" />
            Create your first booking
          </Link>
        </div>
      )}
    </div>
  );
};

export default MyBookings;
