import { useState, useEffect } from "react";
import { maintenanceAPI, roomsAPI, equipmentAPI } from "../../api";
import { useAuth } from "../../context/AuthContext";
import toast from "react-hot-toast";
import {
  HiOutlineCog,
  HiOutlinePlus,
  HiOutlineOfficeBuilding,
  HiOutlineDesktopComputer,
  HiOutlineX,
  HiOutlineExclamationCircle,
} from "react-icons/hi";

const Maintenance = () => {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [resources, setResources] = useState({ rooms: [], equipment: [] });
  const [submitting, setSubmitting] = useState(false);

  const isAdmin = user?.role === "admin";

  const [formData, setFormData] = useState({
    resource_type: "room",
    resource_id: "",
    description: "",
    priority: "medium",
  });

  useEffect(() => {
    fetchRequests();
    fetchResources();
  }, [filter]);

  const fetchRequests = async () => {
    try {
      const params = { limit: 100 };
      if (filter) params.status = filter;

      const { data } = isAdmin
        ? await maintenanceAPI.getAll(params)
        : await maintenanceAPI.getMyRequests(params);
      setRequests(data.requests || []);
    } catch (error) {
      console.error("Error fetching maintenance requests:", error);
      toast.error("Failed to fetch maintenance requests");
    } finally {
      setLoading(false);
    }
  };

  const fetchResources = async () => {
    try {
      const [roomsRes, equipmentRes] = await Promise.all([
        roomsAPI.getAll({ limit: 100 }),
        equipmentAPI.getAll({ limit: 100 }),
      ]);
      setResources({
        rooms: roomsRes.data.rooms,
        equipment: equipmentRes.data.equipment,
      });
    } catch (error) {
      console.error("Error fetching resources:", error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      await maintenanceAPI.create({
        ...formData,
        resource_id: parseInt(formData.resource_id),
      });
      toast.success("Maintenance request submitted successfully");
      setShowModal(false);
      resetForm();
      fetchRequests();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to submit request");
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateStatus = async (id, status) => {
    try {
      await maintenanceAPI.updateStatus(id, status);
      toast.success(`Request marked as ${status}`);
      fetchRequests();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update status");
    }
  };

  const resetForm = () => {
    setFormData({
      resource_type: "room",
      resource_id: "",
      description: "",
      priority: "medium",
    });
  };

  const getStatusBadge = (status) => {
    const badges = {
      pending: "badge-warning",
      in_progress: "badge-info",
      resolved: "badge-success",
      cancelled: "badge-gray",
    };
    return badges[status] || "badge-gray";
  };

  const getPriorityBadge = (priority) => {
    const badges = {
      low: "bg-gray-100 text-gray-700",
      medium: "bg-yellow-100 text-yellow-700",
      high: "bg-red-100 text-red-700",
    };
    return badges[priority] || "bg-gray-100 text-gray-700";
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
          <h1 className="text-2xl font-bold text-gray-800">
            Maintenance Requests
          </h1>
          <p className="text-gray-500">Report and track maintenance issues</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="btn-primary flex items-center gap-2"
        >
          <HiOutlinePlus className="w-5 h-5" />
          Report Issue
        </button>
      </div>

      {/* Filter */}
      <div className="card p-4">
        <div className="flex gap-2 flex-wrap">
          {["", "pending", "in_progress", "resolved", "cancelled"].map(
            (status) => (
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
            ),
          )}
        </div>
      </div>

      {/* Requests List */}
      <div className="space-y-4">
        {requests.map((request) => (
          <div key={request.id} className="card p-5">
            <div className="flex flex-col md:flex-row gap-4">
              <div
                className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                  request.resource_type === "room"
                    ? "bg-blue-50"
                    : "bg-purple-50"
                }`}
              >
                {request.resource_type === "room" ? (
                  <HiOutlineOfficeBuilding className="w-6 h-6 text-blue-600" />
                ) : (
                  <HiOutlineDesktopComputer className="w-6 h-6 text-purple-600" />
                )}
              </div>

              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-semibold text-gray-800">
                    {request.resource?.room_name ||
                      request.resource?.equipment_name ||
                      "Resource"}
                  </h3>
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full ${getPriorityBadge(request.priority)}`}
                  >
                    {request.priority}
                  </span>
                </div>
                <p className="text-gray-600 mb-2">{request.description}</p>
                <div className="flex items-center gap-4 text-sm text-gray-500">
                  <span>
                    Reported:{" "}
                    {new Date(request.created_at).toLocaleDateString()}
                  </span>
                  {request.user && <span>By: {request.user.name}</span>}
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className={`badge ${getStatusBadge(request.status)}`}>
                  {request.status}
                </span>

                {isAdmin && request.status === "pending" && (
                  <div className="flex gap-2">
                    <button
                      onClick={() =>
                        handleUpdateStatus(request.id, "in_progress")
                      }
                      className="text-xs bg-blue-50 text-blue-600 px-3 py-1.5 rounded-lg hover:bg-blue-100"
                    >
                      Start
                    </button>
                    <button
                      onClick={() =>
                        handleUpdateStatus(request.id, "cancelled")
                      }
                      className="text-xs bg-gray-50 text-gray-600 px-3 py-1.5 rounded-lg hover:bg-gray-100"
                    >
                      Cancel
                    </button>
                  </div>
                )}
                {isAdmin && request.status === "in_progress" && (
                  <button
                    onClick={() => handleUpdateStatus(request.id, "resolved")}
                    className="text-xs bg-green-50 text-green-600 px-3 py-1.5 rounded-lg hover:bg-green-100"
                  >
                    Mark Resolved
                  </button>
                )}
              </div>
            </div>

            {request.resolution_notes && (
              <div className="mt-4 pt-4 border-t border-gray-100">
                <p className="text-sm text-gray-500">
                  <span className="font-medium">Resolution Notes:</span>{" "}
                  {request.resolution_notes}
                </p>
              </div>
            )}
          </div>
        ))}
      </div>

      {requests.length === 0 && (
        <div className="card p-12 text-center">
          <HiOutlineCog className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 mb-4">No maintenance requests found</p>
          <button
            onClick={() => setShowModal(true)}
            className="btn-primary inline-flex items-center gap-2"
          >
            <HiOutlinePlus className="w-5 h-5" />
            Report an issue
          </button>
        </div>
      )}

      {/* Create Modal */}
      {showModal && (
        <div className="modal-backdrop" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-semibold">
                  Report Maintenance Issue
                </h3>
                <button
                  onClick={() => setShowModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <HiOutlineX className="w-6 h-6" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Resource Type */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Resource Type
                  </label>
                  <div className="grid grid-cols-2 gap-4">
                    <button
                      type="button"
                      onClick={() =>
                        setFormData((prev) => ({
                          ...prev,
                          resource_type: "room",
                          resource_id: "",
                        }))
                      }
                      className={`p-3 rounded-lg border-2 transition-colors flex items-center gap-2 ${
                        formData.resource_type === "room"
                          ? "border-primary-600 bg-primary-50 text-primary-700"
                          : "border-gray-200 hover:border-gray-300"
                      }`}
                    >
                      <HiOutlineOfficeBuilding className="w-5 h-5" />
                      Room
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setFormData((prev) => ({
                          ...prev,
                          resource_type: "equipment",
                          resource_id: "",
                        }))
                      }
                      className={`p-3 rounded-lg border-2 transition-colors flex items-center gap-2 ${
                        formData.resource_type === "equipment"
                          ? "border-primary-600 bg-primary-50 text-primary-700"
                          : "border-gray-200 hover:border-gray-300"
                      }`}
                    >
                      <HiOutlineDesktopComputer className="w-5 h-5" />
                      Equipment
                    </button>
                  </div>
                </div>

                {/* Resource Selection */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Select{" "}
                    {formData.resource_type === "room" ? "Room" : "Equipment"} *
                  </label>
                  <select
                    value={formData.resource_id}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        resource_id: e.target.value,
                      }))
                    }
                    className="input"
                    required
                  >
                    <option value="">Choose a {formData.resource_type}</option>
                    {(formData.resource_type === "room"
                      ? resources.rooms
                      : resources.equipment
                    ).map((resource) => (
                      <option key={resource.id} value={resource.id}>
                        {resource.room_name || resource.equipment_name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Priority */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Priority
                  </label>
                  <select
                    value={formData.priority}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        priority: e.target.value,
                      }))
                    }
                    className="input"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>

                {/* Issue Description */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Issue Description *
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        description: e.target.value,
                      }))
                    }
                    rows="4"
                    className="input"
                    placeholder="Describe the issue in detail..."
                    required
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="btn-secondary flex-1"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-primary flex-1"
                  >
                    {submitting ? "Submitting..." : "Submit Request"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Maintenance;
