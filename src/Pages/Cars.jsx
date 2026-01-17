import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FaCar, FaPlus, FaSearch, FaFilter, FaEye, FaEdit, FaTrash, FaSpinner } from 'react-icons/fa';

const CarsPage = () => {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [perPage] = useState(10);

  // Fetch vehicles from API
  const fetchVehicles = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('authToken');
      
      if (!token) {
        window.location.href = '/login';
        return;
      }

      const params = new URLSearchParams({
        page: currentPage,
        per_page: perPage,
        ...(searchTerm && { search: searchTerm }),
        ...(statusFilter && { status: statusFilter })
      });

      const response = await fetch(`http://localhost:8000/api/vehicles?${params}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json',
        }
      });

      if (!response.ok) {
        throw new Error('Failed to load vehicles');
      }

      const data = await response.json();
      setVehicles(data.data);
      setTotalPages(data.last_page);
    } catch (error) {
      alert('Failed to load vehicles');
      console.error('Error fetching vehicles:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVehicles();
  }, [currentPage, statusFilter]);

  // Handle search
  const handleSearch = (e) => {
    e.preventDefault();
    setCurrentPage(1);
    fetchVehicles();
  };

  // Handle delete vehicle
  const handleDelete = async (vehicleId) => {
    if (!window.confirm('Are you sure you want to delete this vehicle?')) {
      return;
    }

    try {
      const token = localStorage.getItem('authToken');
      
      if (!token) {
        alert('Please login to perform this action');
        return;
      }

      const response = await fetch(`http://localhost:8000/api/vehicles/${vehicleId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json',
        }
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to delete vehicle');
      }

      alert('Vehicle deleted successfully');
      fetchVehicles();
    } catch (error) {
      alert(error.message || 'Failed to delete vehicle');
      console.error('Error deleting vehicle:', error);
    }
  };

  // Status badge color
  const getStatusColor = (status) => {
    switch (status) {
      case 'verified':
        return 'bg-green-500 text-white';
      case 'pending':
        return 'bg-yellow-500 text-white';
      case 'rejected':
        return 'bg-red-500 text-white';
      default:
        return 'bg-gray-500 text-white';
    }
  };

  return (
    <div className="p-6" style={{ backgroundColor: '#F5F5F5', minHeight: '100vh' }}>
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3" style={{ color: '#1F2937' }}>
            <FaCar style={{ color: '#FF5E7E' }} />
            Vehicle Management
          </h1>
          <p className="mt-1" style={{ color: '#6B7280' }}>Manage and track all vehicles in the system</p>
        </div>
        <Link
          to="/cars/add"
          className="text-white px-6 py-3 rounded-lg font-semibold flex items-center gap-2 transition-all duration-300 shadow-lg hover:opacity-90"
          style={{ backgroundColor: '#FF5E7E' }}
        >
          <FaPlus />
          Add New Vehicle
        </Link>
      </div>

      {/* Filters and Search */}
      <div className="bg-white rounded-lg shadow-md p-4 mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search */}
          <form onSubmit={handleSearch} className="flex-1">
            <div className="relative">
              <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2" style={{ color: '#9CA3AF' }} />
              <input
                type="text"
                placeholder="Search by plate number or VIN..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border-2 rounded-lg focus:outline-none"
                style={{ borderColor: '#E5E7EB' }}
              />
            </div>
          </form>

          {/* Status Filter */}
          <div className="flex items-center gap-2">
            <FaFilter style={{ color: '#9CA3AF' }} />
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="px-4 py-2 border-2 rounded-lg focus:outline-none"
              style={{ borderColor: '#E5E7EB' }}
            >
              <option value="">All Status</option>
              <option value="pending">Pending</option>
              <option value="verified">Verified</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>

          <button
            onClick={handleSearch}
            className="text-white px-6 py-2 rounded-lg font-semibold transition-all hover:opacity-90"
            style={{ backgroundColor: '#FF5E7E' }}
          >
            Search
          </button>
        </div>
      </div>

      {/* Vehicles Table */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        {loading ? (
          <div className="flex justify-center items-center py-20">
            <FaSpinner className="animate-spin text-4xl" style={{ color: '#FF5E7E' }} />
          </div>
        ) : vehicles.length === 0 ? (
          <div className="text-center py-20">
            <FaCar className="text-6xl mx-auto mb-4" style={{ color: '#D1D5DB' }} />
            <h3 className="text-xl font-semibold mb-2" style={{ color: '#6B7280' }}>No vehicles found</h3>
            <p style={{ color: '#9CA3AF' }}>Try adjusting your filters or add a new vehicle</p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead style={{ backgroundColor: '#F9FAFB', borderBottom: '2px solid #E5E7EB' }}>
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold" style={{ color: '#374151' }}>Plate Number</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold" style={{ color: '#374151' }}>VIN</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold" style={{ color: '#374151' }}>Brand</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold" style={{ color: '#374151' }}>Model</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold" style={{ color: '#374151' }}>Year</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold" style={{ color: '#374151' }}>Color</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold" style={{ color: '#374151' }}>Status</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold" style={{ color: '#374151' }}>Verifier</th>
                    <th className="px-6 py-4 text-center text-sm font-semibold" style={{ color: '#374151' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {vehicles.map((vehicle) => (
                    <tr key={vehicle.id} className="border-b hover:bg-gray-50 transition-colors" style={{ borderColor: '#E5E7EB' }}>
                      <td className="px-6 py-4">
                        <span className="font-semibold" style={{ color: '#1F2937' }}>{vehicle.plate_number}</span>
                      </td>
                      <td className="px-6 py-4 text-sm" style={{ color: '#6B7280' }}>
                        {vehicle.vin || 'N/A'}
                      </td>
                      <td className="px-6 py-4 font-medium" style={{ color: '#1F2937' }}>{vehicle.brand}</td>
                      <td className="px-6 py-4" style={{ color: '#6B7280' }}>{vehicle.model}</td>
                      <td className="px-6 py-4" style={{ color: '#6B7280' }}>{vehicle.year}</td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center gap-2">
                          {vehicle.color && (
                            <span
                              className="w-4 h-4 rounded-full border-2"
                              style={{ backgroundColor: vehicle.color.toLowerCase(), borderColor: '#D1D5DB' }}
                            ></span>
                          )}
                          <span style={{ color: '#6B7280' }}>{vehicle.color || 'N/A'}</span>
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(vehicle.status)}`}>
                          {vehicle.status?.toUpperCase() || 'PENDING'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm" style={{ color: '#6B7280' }}>
                        {vehicle.verifier?.name || 'Not assigned'}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex justify-center gap-2">
                          <Link
                            to={`/cars/${vehicle.id}`}
                            className="p-2 rounded-lg transition-colors hover:bg-blue-50"
                            style={{ color: '#3B82F6' }}
                            title="View Details"
                          >
                            <FaEye />
                          </Link>
                          <Link
                            to={`/cars/edit/${vehicle.id}`}
                            className="p-2 rounded-lg transition-colors hover:bg-yellow-50"
                            style={{ color: '#F59E0B' }}
                            title="Edit"
                          >
                            <FaEdit />
                          </Link>
                          <button
                            onClick={() => handleDelete(vehicle.id)}
                            className="p-2 rounded-lg transition-colors hover:bg-red-50"
                            style={{ color: '#EF4444' }}
                            title="Delete"
                          >
                            <FaTrash />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center gap-2 py-4 border-t" style={{ borderColor: '#E5E7EB' }}>
                <button
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                  className="px-4 py-2 border rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  style={{ borderColor: '#D1D5DB' }}
                >
                  Previous
                </button>
                
                <div className="flex gap-2">
                  {[...Array(totalPages)].map((_, index) => (
                    <button
                      key={index + 1}
                      onClick={() => setCurrentPage(index + 1)}
                      className={`px-4 py-2 rounded-lg transition-colors ${
                        currentPage === index + 1
                          ? 'text-white'
                          : 'border hover:bg-gray-50'
                      }`}
                      style={
                        currentPage === index + 1
                          ? { backgroundColor: '#FF5E7E' }
                          : { borderColor: '#D1D5DB' }
                      }
                    >
                      {index + 1}
                    </button>
                  ))}
                </div>

                <button
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  disabled={currentPage === totalPages}
                  className="px-4 py-2 border rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  style={{ borderColor: '#D1D5DB' }}
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default CarsPage;