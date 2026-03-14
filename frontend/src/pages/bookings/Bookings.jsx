import { useState, useEffect } from "react";
import { bookingsAPI } from "../../api";
import { useAuth } from "../../context/AuthContext";
import toast from "react-hot-toast";
import {
  HiOutlineCalendar,
  HiOutlineCheck,
  HiOutlineX,
  HiOutlineOfficeBuilding,
  HiOutlineDesktopComputer,
  HiOutlineUser,
} from "react-icons/hi";

const Bookings = () => {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("pending");
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [adminNotes, setAdminNotes] = useState("");
  const [processing, setProcessing] = useState(false);

  const isAdmin = user?.role === "admin";

  useEffect(() => {
    fetchBookings();
  }, [filter]);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const params = { limit: 100 };
      if (filter) params.status = filter;

      const { data } = await bookingsAPI.getAll(params);
      setBookings(data.bookings);
    } catch (error) {
      console.error("Error fetching bookings:", error);
      toast.error("Failed to fetch bookings");
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id) => {
    try {
      setProcessing(true);
      await bookingsAPI.approve(id, adminNotes);
      toast.success("Booking approved successfully");
      setSelectedBooking(null);
      setAdminNotes("");
      fetchBookings();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to approve booking");
    } finally {
      setProcessing(false);
    }
  };

  const handleReject = async (id) => {
    try {
      setProcessing(true);
      await bookingsAPI.reject(id, adminNotes);
      toast.success("Booking rejected");
      setSelectedBooking(null);
      setAdminNotes("");
      fetchBookings();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to reject booking");
    } finally {
      setProcessing(false);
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
      <div>
        <h1 className="text-2xl font-bold text-gray-800">All Bookings</h1>
        <p className="text-gray-500">Manage all resource booking requests</p>
      </div>

      {/* Filter Tabs */}
      <div className="card p-4">
        <div className="flex gap-2 flex-wrap">
          {[
            "pending",
            "approved",
            "rejected",
            "cancelled",
            "completed",
            "",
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

      {/* Bookings Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Resource
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  User
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Date & Time
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Purpose
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Status
                </th>
                {isAdmin && (
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Actions
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {bookings.map((booking) => (
                <tr key={booking.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                          booking.resource_type === "room"
                            ? "bg-blue-50"
                            : "bg-purple-50"
                        }`}
                      >
                        {booking.resource_type === "room" ? (
                          <HiOutlineOfficeBuilding className="w-5 h-5 text-blue-600" />
                        ) : (
                          <HiOutlineDesktopComputer className="w-5 h-5 text-purple-600" />
                        )}
                      </div>
                      <div>
                        <p className="font-medium text-gray-800">
                          {booking.resource?.room_name ||
                            booking.resource?.equipment_name ||
                            "N/A"}
                        </p>
                        <p className="text-xs text-gray-500 capitalize">
                          {booking.resource_type}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <HiOutlineUser className="w-4 h-4 text-gray-400" />
                      <div>
                        <p className="text-sm font-medium text-gray-800">
                          {booking.user?.name || "N/A"}
                        </p>
                        <p className="text-xs text-gray-500">
                          {booking.user?.email}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <p className="text-sm text-gray-800">
                      {booking.booking_date}
                    </p>
                    <p className="text-xs text-gray-500">
                      {booking.start_time} - {booking.end_time}
                    </p>
                  </td>
                  <td className="px-6 py-4">
                    <p
                      className="text-sm text-gray-600 max-w-xs truncate"
                      title={booking.purpose}
                    >
                      {booking.purpose || "-"}
                    </p>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`badge ${getStatusBadge(booking.status)}`}>
                      {booking.status}
                    </span>
                  </td>
                  {isAdmin && (
                    <td className="px-6 py-4 whitespace-nowrap">
                      {booking.status === "pending" && (
                        <div className="flex gap-2">
                          <button
                            onClick={() => setSelectedBooking(booking)}
                            className="btn-primary text-xs py-1.5 px-3"
                          >
                            Review
                          </button>
                        </div>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {bookings.length === 0 && (
          <div className="p-12 text-center">
            <HiOutlineCalendar className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">No bookings found</p>
          </div>
        )}
      </div>

      {/* Review Modal */}
      {selectedBooking && (
        <div
          className="modal-backdrop"
          onClick={() => setSelectedBooking(null)}
        >
          <div
            className="modal-content max-w-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6">
              <h3 className="text-xl font-semibold mb-4">
                Review Booking Request
              </h3>

              <div className="space-y-4 mb-6">
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-500">Resource:</span>
                      <p className="font-medium">
                        {selectedBooking.resource?.room_name ||
                          selectedBooking.resource?.equipment_name}
                      </p>
                    </div>
                    <div>
                      <span className="text-gray-500">Type:</span>
                      <p className="font-medium capitalize">
                        {selectedBooking.resource_type}
                      </p>
                    </div>
                    <div>
                      <span className="text-gray-500">Requested by:</span>
                      <p className="font-medium">
                        {selectedBooking.user?.name}
                      </p>
                    </div>
                    <div>
                      <span className="text-gray-500">Email:</span>
                      <p className="font-medium">
                        {selectedBooking.user?.email}
                      </p>
                    </div>
                    <div>
                      <span className="text-gray-500">Date:</span>
                      <p className="font-medium">
                        {selectedBooking.booking_date}
                      </p>
                    </div>
                    <div>
                      <span className="text-gray-500">Time:</span>
                      <p className="font-medium">
                        {selectedBooking.start_time} -{" "}
                        {selectedBooking.end_time}
                      </p>
                    </div>
                  </div>
                  {selectedBooking.purpose && (
                    <div className="mt-4 pt-4 border-t border-gray-200">
                      <span className="text-gray-500 text-sm">Purpose:</span>
                      <p className="text-sm mt-1">{selectedBooking.purpose}</p>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Admin Notes (optional)
                  </label>
                  <textarea
                    value={adminNotes}
                    onChange={(e) => setAdminNotes(e.target.value)}
                    rows="3"
                    className="input"
                    placeholder="Add any notes for the user..."
                  />
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setSelectedBooking(null);
                    setAdminNotes("");
                  }}
                  className="btn-secondary flex-1"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleReject(selectedBooking.id)}
                  disabled={processing}
                  className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center justify-center gap-2"
                >
                  <HiOutlineX className="w-5 h-5" />
                  Reject
                </button>
                <button
                  onClick={() => handleApprove(selectedBooking.id)}
                  disabled={processing}
                  className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center gap-2"
                >
                  <HiOutlineCheck className="w-5 h-5" />
                  Approve
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Bookings;
