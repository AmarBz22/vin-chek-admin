import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { BiCar, BiArrowBack, BiCheck } from 'react-icons/bi';
import { FaSpinner } from 'react-icons/fa';

export default function EditCarPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    plate_number: '',
    vin: '',
    brand: '',
    model: '',
    year: '',
    color: '',
    status: 'pending',
  });

  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    fetchVehicleData();
  }, [id]);

  const fetchVehicleData = async () => {
    try {
      const token = localStorage.getItem('authToken');
      
      if (!token) {
        navigate('/login');
        return;
      }

      const response = await fetch(`http://localhost:8000/api/vehicles/${id}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch vehicle details');
      }

      const data = await response.json();
      const vehicle = data.data || data;
      
      setFormData({
        plate_number: vehicle.plate_number || '',
        vin: vehicle.vin || '',
        brand: vehicle.brand || '',
        model: vehicle.model || '',
        year: vehicle.year || '',
        color: vehicle.color || '',
        status: vehicle.status || 'pending',
      });
    } catch (err) {
      setError(err.message || 'Failed to load vehicle details');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async () => {
    if (!formData.plate_number || !formData.brand || !formData.model || !formData.year) {
      setError('Please fill in all required fields');
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      const token = localStorage.getItem('authToken');
      
      if (!token) {
        throw new Error('Authentication required. Please login.');
      }

      const response = await fetch(`http://localhost:8000/api/vehicles/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      let responseData;
      try {
        responseData = await response.json();
      } catch (parseError) {
        throw new Error('Server returned invalid response');
      }

      if (!response.ok) {
        throw new Error(responseData.message || responseData.error || 'Failed to update vehicle');
      }

      setSuccess(true);
      
      setTimeout(() => {
        navigate(`/cars/${id}`);
      }, 1500);

    } catch (err) {
      setError(err.message || 'An error occurred');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#F5F5F5' }}>
        <div className="text-center">
          <FaSpinner className="animate-spin text-5xl mx-auto mb-4" style={{ color: '#FF5E7E' }} />
          <p className="text-xl font-semibold" style={{ color: '#1F2937' }}>Loading vehicle data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-6" style={{ backgroundColor: '#F5F5F5' }}>
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-6 flex items-center">
          <button
            onClick={() => navigate(`/cars/${id}`)}
            className="mr-4 p-2 rounded-lg hover:bg-gray-200 transition"
          >
            <BiArrowBack className="text-2xl" style={{ color: '#1F2937' }} />
          </button>
          <div className="flex items-center">
            <BiCar className="text-3xl mr-2" style={{ color: '#FF5E7E' }} />
            <h1 className="text-3xl font-bold" style={{ color: '#1F2937' }}>
              Edit Vehicle
            </h1>
          </div>
        </div>

        {/* Success Message */}
        {success && (
          <div className="mb-6 p-4 rounded-lg bg-green-50 border-2 border-green-500 flex items-center">
            <BiCheck className="text-2xl text-green-600 mr-2" />
            <span className="text-green-800 font-semibold">
              Vehicle updated successfully!
            </span>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 rounded-lg bg-red-50 border-2 border-red-500">
            <span className="text-red-800 font-semibold">{error}</span>
          </div>
        )}

        {/* Form */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <div className="mb-6">
            <h2 className="text-xl font-bold mb-4" style={{ color: '#1F2937' }}>
              Vehicle Information
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Plate Number */}
              <div>
                <label className="block font-semibold mb-2" style={{ color: '#1F2937' }}>
                  Plate Number *
                </label>
                <input
                  type="text"
                  name="plate_number"
                  value={formData.plate_number}
                  onChange={handleInputChange}
                  placeholder="e.g., ABC1234"
                  className="w-full p-3 border-2 border-gray-300 rounded-lg focus:outline-none transition"
                  style={{ borderColor: '#E2E8F0' }}
                />
              </div>

              {/* VIN */}
              <div>
                <label className="block font-semibold mb-2" style={{ color: '#1F2937' }}>
                  VIN
                </label>
                <input
                  type="text"
                  name="vin"
                  value={formData.vin}
                  onChange={handleInputChange}
                  placeholder="Vehicle Identification Number"
                  className="w-full p-3 border-2 border-gray-300 rounded-lg focus:outline-none transition"
                  style={{ borderColor: '#E2E8F0' }}
                />
              </div>

              {/* Brand */}
              <div>
                <label className="block font-semibold mb-2" style={{ color: '#1F2937' }}>
                  Brand *
                </label>
                <input
                  type="text"
                  name="brand"
                  value={formData.brand}
                  onChange={handleInputChange}
                  placeholder="e.g., Toyota"
                  className="w-full p-3 border-2 border-gray-300 rounded-lg focus:outline-none transition"
                  style={{ borderColor: '#E2E8F0' }}
                />
              </div>

              {/* Model */}
              <div>
                <label className="block font-semibold mb-2" style={{ color: '#1F2937' }}>
                  Model *
                </label>
                <input
                  type="text"
                  name="model"
                  value={formData.model}
                  onChange={handleInputChange}
                  placeholder="e.g., Camry"
                  className="w-full p-3 border-2 border-gray-300 rounded-lg focus:outline-none transition"
                  style={{ borderColor: '#E2E8F0' }}
                />
              </div>

              {/* Year */}
              <div>
                <label className="block font-semibold mb-2" style={{ color: '#1F2937' }}>
                  Year *
                </label>
                <input
                  type="number"
                  name="year"
                  value={formData.year}
                  onChange={handleInputChange}
                  placeholder="e.g., 2023"
                  min="1900"
                  max="2099"
                  className="w-full p-3 border-2 border-gray-300 rounded-lg focus:outline-none transition"
                  style={{ borderColor: '#E2E8F0' }}
                />
              </div>

              {/* Color */}
              <div>
                <label className="block font-semibold mb-2" style={{ color: '#1F2937' }}>
                  Color
                </label>
                <input
                  type="text"
                  name="color"
                  value={formData.color}
                  onChange={handleInputChange}
                  placeholder="e.g., Red"
                  className="w-full p-3 border-2 border-gray-300 rounded-lg focus:outline-none transition"
                  style={{ borderColor: '#E2E8F0' }}
                />
              </div>

              {/* Status */}
              <div>
                <label className="block font-semibold mb-2" style={{ color: '#1F2937' }}>
                  Status
                </label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleInputChange}
                  className="w-full p-3 border-2 border-gray-300 rounded-lg focus:outline-none transition"
                  style={{ borderColor: '#E2E8F0' }}
                >
                  <option value="pending">Pending</option>
                  <option value="verified">Verified</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4">
            <button
              onClick={() => navigate(`/cars/${id}`)}
              className="flex-1 p-4 rounded-lg font-bold text-lg transition border-2"
              style={{ 
                borderColor: '#E2E8F0',
                color: '#6B7280',
                backgroundColor: 'white'
              }}
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="flex-1 p-4 rounded-lg text-white font-bold text-lg transition hover:opacity-90 disabled:opacity-50 flex items-center justify-center"
              style={{ backgroundColor: '#FF5E7E' }}
            >
              {isSubmitting ? (
                <>
                  <FaSpinner className="animate-spin mr-2" />
                  Updating...
                </>
              ) : (
                'Update Vehicle'
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}