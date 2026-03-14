import { useState, useEffect } from "react";
import { roomsAPI } from "../../api";
import { useAuth } from "../../context/AuthContext";
import toast from "react-hot-toast";
import {
  HiOutlineOfficeBuilding,
  HiOutlinePlus,
  HiOutlinePencil,
  HiOutlineTrash,
  HiOutlineSearch,
  HiOutlineFilter,
  HiOutlineX,
} from "react-icons/hi";

const Rooms = () => {
  const { isAdmin } = useAuth();
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState({ resource_type: "", status: "" });
  const [showModal, setShowModal] = useState(false);
  const [editingRoom, setEditingRoom] = useState(null);
  const [formData, setFormData] = useState({
    room_name: "",
    capacity: "",
    building: "",
    resource_type: "classroom",
    status: "available",
    description: "",
  });

  useEffect(() => {
    fetchRooms();
  }, [search, filter]);

  const fetchRooms = async () => {
    try {
      const params = { limit: 100 };
      if (search) params.search = search;
      if (filter.resource_type) params.resource_type = filter.resource_type;
      if (filter.status) params.status = filter.status;

      const { data } = await roomsAPI.getAll(params);
      setRooms(data.rooms);
    } catch (error) {
      console.error("Error fetching rooms:", error);
      toast.error("Failed to fetch rooms");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingRoom) {
        await roomsAPI.update(editingRoom.id, formData);
        toast.success("Room updated successfully");
      } else {
        await roomsAPI.create(formData);
        toast.success("Room created successfully");
      }
      setShowModal(false);
      setEditingRoom(null);
      resetForm();
      fetchRooms();
    } catch (error) {
      toast.error(error.response?.data?.message || "Operation failed");
    }
  };

  const handleEdit = (room) => {
    setEditingRoom(room);
    setFormData({
      room_name: room.room_name,
      capacity: room.capacity,
      building: room.building,
      resource_type: room.resource_type,
      status: room.status,
      description: room.description || "",
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this room?")) return;
    try {
      await roomsAPI.delete(id);
      toast.success("Room deleted successfully");
      fetchRooms();
    } catch (error) {
      toast.error(error.response?.data?.message || "Delete failed");
    }
  };

  const resetForm = () => {
    setFormData({
      room_name: "",
      capacity: "",
      building: "",
      resource_type: "classroom",
      status: "available",
      description: "",
    });
  };

  const getStatusBadge = (status) => {
    const badges = {
      available: "badge-success",
      occupied: "badge-warning",
      maintenance: "badge-danger",
    };
    return badges[status] || "badge-gray";
  };

  const getTypeBadge = (type) => {
    const badges = {
      classroom: "badge-info",
      lab: "badge-warning",
      event_hall: "badge-success",
      conference_room: "badge-gray",
    };
    return badges[type] || "badge-gray";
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
          <h1 className="text-2xl font-bold text-gray-800">Rooms</h1>
          <p className="text-gray-500">
            Manage classrooms, labs, and event halls
          </p>
        </div>
        {isAdmin && (
          <button
            onClick={() => {
              resetForm();
              setEditingRoom(null);
              setShowModal(true);
            }}
            className="btn-primary flex items-center gap-2"
          >
            <HiOutlinePlus className="w-5 h-5" />
            Add Room
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="card p-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <HiOutlineSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search rooms..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input pl-10"
            />
          </div>
          <div className="flex gap-3">
            <select
              value={filter.resource_type}
              onChange={(e) =>
                setFilter({ ...filter, resource_type: e.target.value })
              }
              className="select"
            >
              <option value="">All Types</option>
              <option value="classroom">Classroom</option>
              <option value="lab">Lab</option>
              <option value="event_hall">Event Hall</option>
              <option value="conference_room">Conference Room</option>
            </select>
            <select
              value={filter.status}
              onChange={(e) => setFilter({ ...filter, status: e.target.value })}
              className="select"
            >
              <option value="">All Status</option>
              <option value="available">Available</option>
              <option value="occupied">Occupied</option>
              <option value="maintenance">Maintenance</option>
            </select>
          </div>
        </div>
      </div>

      {/* Rooms Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {rooms.map((room) => (
          <div
            key={room.id}
            className="card p-5 hover:shadow-md transition-shadow"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-primary-50 rounded-lg flex items-center justify-center">
                  <HiOutlineOfficeBuilding className="w-6 h-6 text-primary-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-800">
                    {room.room_name}
                  </h3>
                  <p className="text-sm text-gray-500">{room.building}</p>
                </div>
              </div>
              <span className={`badge ${getStatusBadge(room.status)}`}>
                {room.status}
              </span>
            </div>

            <div className="space-y-2 mb-4">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Capacity</span>
                <span className="text-gray-800 font-medium">
                  {room.capacity} seats
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Type</span>
                <span className={`badge ${getTypeBadge(room.resource_type)}`}>
                  {room.resource_type.replace("_", " ")}
                </span>
              </div>
            </div>

            {room.description && (
              <p className="text-sm text-gray-500 mb-4 line-clamp-2">
                {room.description}
              </p>
            )}

            {isAdmin && (
              <div className="flex gap-2 pt-4 border-t border-gray-100">
                <button
                  onClick={() => handleEdit(room)}
                  className="flex-1 btn-secondary text-sm flex items-center justify-center gap-1"
                >
                  <HiOutlinePencil className="w-4 h-4" />
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(room.id)}
                  className="btn-danger text-sm flex items-center justify-center gap-1 px-3"
                >
                  <HiOutlineTrash className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {rooms.length === 0 && (
        <div className="card p-12 text-center">
          <HiOutlineOfficeBuilding className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">No rooms found</p>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-4 border-b">
              <h3 className="text-lg font-semibold">
                {editingRoom ? "Edit Room" : "Add New Room"}
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <HiOutlineX className="w-6 h-6" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Room Name
                </label>
                <input
                  type="text"
                  value={formData.room_name}
                  onChange={(e) =>
                    setFormData({ ...formData, room_name: e.target.value })
                  }
                  className="input"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Capacity
                  </label>
                  <input
                    type="number"
                    value={formData.capacity}
                    onChange={(e) =>
                      setFormData({ ...formData, capacity: e.target.value })
                    }
                    className="input"
                    min="1"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Building
                  </label>
                  <input
                    type="text"
                    value={formData.building}
                    onChange={(e) =>
                      setFormData({ ...formData, building: e.target.value })
                    }
                    className="input"
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Type
                  </label>
                  <select
                    value={formData.resource_type}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        resource_type: e.target.value,
                      })
                    }
                    className="select"
                  >
                    <option value="classroom">Classroom</option>
                    <option value="lab">Lab</option>
                    <option value="event_hall">Event Hall</option>
                    <option value="conference_room">Conference Room</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Status
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) =>
                      setFormData({ ...formData, status: e.target.value })
                    }
                    className="select"
                  >
                    <option value="available">Available</option>
                    <option value="occupied">Occupied</option>
                    <option value="maintenance">Maintenance</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  className="input"
                  rows="3"
                />
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" className="flex-1 btn-primary">
                  {editingRoom ? "Update" : "Create"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Rooms;
