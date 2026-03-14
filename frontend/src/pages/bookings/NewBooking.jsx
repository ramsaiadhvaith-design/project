import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { bookingsAPI, roomsAPI, equipmentAPI } from "../../api";
import toast from "react-hot-toast";
import {
  HiOutlineOfficeBuilding,
  HiOutlineDesktopComputer,
  HiOutlineCalendar,
  HiOutlineClock,
} from "react-icons/hi";

const NewBooking = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [resourceType, setResourceType] = useState(
    searchParams.get("type") || "room",
  );
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    resource_id: searchParams.get("id") || "",
    booking_date: "",
    start_time: "",
    end_time: "",
    purpose: "",
  });

  useEffect(() => {
    fetchResources();
  }, [resourceType]);

  const fetchResources = async () => {
    try {
      setLoading(true);
      let data;
      if (resourceType === "room") {
        const response = await roomsAPI.getAll({
          status: "available",
          limit: 100,
        });
        data = response.data.rooms;
      } else {
        const response = await equipmentAPI.getAll({
          status: "available",
          limit: 100,
        });
        data = response.data.equipment;
      }
      setResources(data);
    } catch (error) {
      console.error("Error fetching resources:", error);
      toast.error("Failed to fetch resources");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !formData.resource_id ||
      !formData.booking_date ||
      !formData.start_time ||
      !formData.end_time
    ) {
      toast.error("Please fill all required fields");
      return;
    }

    if (formData.start_time >= formData.end_time) {
      toast.error("End time must be after start time");
      return;
    }

    try {
      setSubmitting(true);
      await bookingsAPI.create({
        resource_type: resourceType,
        resource_id: parseInt(formData.resource_id),
        booking_date: formData.booking_date,
        start_time: formData.start_time,
        end_time: formData.end_time,
        purpose: formData.purpose,
      });

      toast.success("Booking request submitted successfully");
      navigate("/bookings");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to create booking");
    } finally {
      setSubmitting(false);
    }
  };

  // Get minimum date (today)
  const today = new Date().toISOString().split("T")[0];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">New Booking</h1>
        <p className="text-gray-500">Book a room or equipment for your needs</p>
      </div>

      <div className="card p-6">
        {/* Resource Type Selection */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Resource Type
          </label>
          <div className="grid grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => {
                setResourceType("room");
                setFormData((prev) => ({ ...prev, resource_id: "" }));
              }}
              className={`p-4 rounded-lg border-2 transition-colors flex items-center gap-3 ${
                resourceType === "room"
                  ? "border-primary-600 bg-primary-50 text-primary-700"
                  : "border-gray-200 hover:border-gray-300"
              }`}
            >
              <HiOutlineOfficeBuilding className="w-6 h-6" />
              <span className="font-medium">Room</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setResourceType("equipment");
                setFormData((prev) => ({ ...prev, resource_id: "" }));
              }}
              className={`p-4 rounded-lg border-2 transition-colors flex items-center gap-3 ${
                resourceType === "equipment"
                  ? "border-primary-600 bg-primary-50 text-primary-700"
                  : "border-gray-200 hover:border-gray-300"
              }`}
            >
              <HiOutlineDesktopComputer className="w-6 h-6" />
              <span className="font-medium">Equipment</span>
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Resource Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Select {resourceType === "room" ? "Room" : "Equipment"} *
            </label>
            <select
              name="resource_id"
              value={formData.resource_id}
              onChange={handleChange}
              className="input"
              required
            >
              <option value="">Choose a {resourceType}</option>
              {resources.map((resource) => (
                <option key={resource.id} value={resource.id}>
                  {resource.room_name || resource.equipment_name}
                  {resource.capacity && ` (Capacity: ${resource.capacity})`}
                  {resource.available_quantity !== undefined &&
                    ` (Available: ${resource.available_quantity})`}
                </option>
              ))}
            </select>
          </div>

          {/* Date Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              <HiOutlineCalendar className="inline w-4 h-4 mr-1" />
              Booking Date *
            </label>
            <input
              type="date"
              name="booking_date"
              value={formData.booking_date}
              onChange={handleChange}
              min={today}
              className="input"
              required
            />
          </div>

          {/* Time Selection */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <HiOutlineClock className="inline w-4 h-4 mr-1" />
                Start Time *
              </label>
              <input
                type="time"
                name="start_time"
                value={formData.start_time}
                onChange={handleChange}
                className="input"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <HiOutlineClock className="inline w-4 h-4 mr-1" />
                End Time *
              </label>
              <input
                type="time"
                name="end_time"
                value={formData.end_time}
                onChange={handleChange}
                className="input"
                required
              />
            </div>
          </div>

          {/* Purpose */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Purpose
            </label>
            <textarea
              name="purpose"
              value={formData.purpose}
              onChange={handleChange}
              rows="3"
              className="input"
              placeholder="Describe the purpose of your booking..."
            />
          </div>

          {/* Submit Button */}
          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="btn-secondary flex-1"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="btn-primary flex-1"
            >
              {submitting ? "Submitting..." : "Submit Booking Request"}
            </button>
          </div>
        </form>
      </div>

      {/* Info Card */}
      <div className="card p-4 bg-blue-50 border-blue-200">
        <p className="text-sm text-blue-700">
          <strong>Note:</strong> Your booking request will be reviewed by an
          administrator. You will receive a notification once your request is
          approved or rejected.
        </p>
      </div>
    </div>
  );
};

export default NewBooking;
