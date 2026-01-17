import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { BiCar, BiArrowBack, BiEdit, BiTrash, BiCalendar, BiHash, BiPalette } from 'react-icons/bi';
import { FaSpinner } from 'react-icons/fa';

export default function CarDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [vehicle, setVehicle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedImage, setSelectedImage] = useState(0);
  const [deleteLoading, setDeleteLoading] = useState(false);

  useEffect(() => {
    fetchVehicleDetails();
  }, [id]);

  const fetchVehicleDetails = async () => {
    try {
      const token = localStorage.getItem('authToken');
      
      if (!token) {
        navigate('/login');
        return;
      }

      console.log('Fetching vehicle with ID:', id); // DEBUG

      const response = await fetch(`http://localhost:8000/api/vehicles/${id}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json',
        },
      });

      console.log('Response status:', response.status); // DEBUG

      if (!response.ok) {
        throw new Error('Failed to fetch vehicle details');
      }

      const data = await response.json();
      console.log('API Response:', data); // DEBUG
      
      // The API returns the vehicle directly, not wrapped in data
      const vehicleData = data.data || data;
      console.log('Vehicle data:', vehicleData); // DEBUG
      
      setVehicle(vehicleData);
    } catch (err) {
      console.error('Error:', err); // DEBUG
      setError(err.message || 'Failed to load vehicle details');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this vehicle?')) {
      return;
    }

    setDeleteLoading(true);
    
    try {
      const token = localStorage.getItem('authToken');
      
      const response = await fetch(`http://localhost:8000/api/vehicles/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to delete vehicle');
      }

      navigate('/cars');
    } catch (err) {
      setError(err.message || 'Failed to delete vehicle');
    } finally {
      setDeleteLoading(false);
    }
  };

  const getStatusColor = (status) => {
    if (!status) return { bg: 'bg-gray-100', text: 'text-gray-800', border: 'border-gray-500' };
    
    switch (status.toLowerCase()) {
      case 'verified':
        return { bg: 'bg-green-100', text: 'text-green-800', border: 'border-green-500' };
      case 'rejected':
        return { bg: 'bg-red-100', text: 'text-red-800', border: 'border-red-500' };
      default:
        return { bg: 'bg-yellow-100', text: 'text-yellow-800', border: 'border-yellow-500' };
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#F5F5F5' }}>
        <div className="text-center">
          <FaSpinner className="animate-spin text-5xl mx-auto mb-4" style={{ color: '#FF5E7E' }} />
          <p className="text-xl font-semibold" style={{ color: '#1F2937' }}>Loading vehicle details...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen p-6" style={{ backgroundColor: '#F5F5F5' }}>
        <div className="max-w-4xl mx-auto">
          <div className="bg-red-50 border-2 border-red-500 rounded-lg p-6 text-center">
            <p className="text-red-800 font-semibold text-xl mb-4">{error}</p>
            <button
              onClick={() => navigate('/cars')}
              className="px-6 py-2 rounded-lg text-white font-semibold transition hover:opacity-90"
              style={{ backgroundColor: '#FF5E7E' }}
            >
              Back to Cars
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!vehicle) {
    return null;
  }

  const statusColors = getStatusColor(vehicle.status);
  
  // Format images with full URL if not already formatted
  const images = (vehicle.images || []).map(img => {
    if (img.url) {
      return img.url;
    }
    // If no url property, construct it from image_path
    return `http://localhost:8000/storage/${img.image_path}`;
  });
  
  console.log('Formatted Images:', images); // DEBUG
  console.log('Vehicle:', vehicle); // DEBUG

  return (
    <div className="min-h-screen p-6" style={{ backgroundColor: '#F5F5F5' }}>
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center">
            <button
              onClick={() => navigate('/cars')}
              className="mr-4 p-2 rounded-lg hover:bg-gray-200 transition"
            >
              <BiArrowBack className="text-2xl" style={{ color: '#1F2937' }} />
            </button>
            <div>
              <h1 className="text-3xl font-bold" style={{ color: '#1F2937' }}>
                {vehicle.brand} {vehicle.model}
              </h1>
              <p className="text-lg" style={{ color: '#6B7280' }}>
                {vehicle.year} • {vehicle.plate_number}
              </p>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => navigate(`/cars/edit/${id}`)}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-white font-semibold transition hover:opacity-90"
              style={{ backgroundColor: '#3B82F6' }}
            >
              <BiEdit className="text-xl" />
              Edit
            </button>
            <button
              onClick={handleDelete}
              disabled={deleteLoading}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-white font-semibold transition hover:opacity-90 disabled:opacity-50"
              style={{ backgroundColor: '#EF4444' }}
            >
              {deleteLoading ? (
                <FaSpinner className="animate-spin text-xl" />
              ) : (
                <BiTrash className="text-xl" />
              )}
              Delete
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Images Section */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-xl font-bold mb-4" style={{ color: '#1F2937' }}>
                Vehicle Images
              </h2>

              {images.length > 0 ? (
                <>
                  {/* Main Image */}
                  <div className="mb-4">
                    <img
                      src={images[selectedImage]}
                      alt={`${vehicle.brand} ${vehicle.model}`}
                      className="w-full h-96 object-cover rounded-lg"
                      onError={(e) => {
                        console.error('Image failed to load:', images[selectedImage]);
                        e.target.src = 'https://via.placeholder.com/800x600?text=Image+Not+Found';
                      }}
                    />
                  </div>

                  {/* Thumbnail Gallery */}
                  <div className="grid grid-cols-4 md:grid-cols-6 gap-2">
                    {images.map((image, index) => (
                      <button
                        key={index}
                        onClick={() => setSelectedImage(index)}
                        className={`rounded-lg overflow-hidden border-2 transition ${
                          selectedImage === index
                            ? 'border-pink-500 opacity-100'
                            : 'border-gray-300 opacity-60 hover:opacity-100'
                        }`}
                      >
                        <img
                          src={images[index]}
                          alt={`Thumbnail ${index + 1}`}
                          className="w-full h-20 object-cover"
                          onError={(e) => {
                            e.target.src = 'https://via.placeholder.com/150?text=No+Image';
                          }}
                        />
                      </button>
                    ))}
                  </div>
                </>
              ) : (
                <div className="flex flex-col items-center justify-center h-96 bg-gray-100 rounded-lg">
                  <BiCar className="text-6xl mb-4" style={{ color: '#9CA3AF' }} />
                  <p className="text-gray-500 font-semibold">No images available</p>
                </div>
              )}
            </div>
          </div>

          {/* Vehicle Details */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-xl font-bold mb-4" style={{ color: '#1F2937' }}>
                Vehicle Details
              </h2>

              {/* Status Badge */}
              {vehicle.status && (
                <div className="mb-6">
                  <span className={`inline-block px-4 py-2 rounded-full font-bold border-2 ${statusColors.bg} ${statusColors.text} ${statusColors.border}`}>
                    {vehicle.status.charAt(0).toUpperCase() + vehicle.status.slice(1)}
                  </span>
                </div>
              )}

              {/* Details Grid */}
              <div className="space-y-4">
                <div className="flex items-start">
                  <BiHash className="text-2xl mr-3 mt-1" style={{ color: '#FF5E7E' }} />
                  <div>
                    <p className="text-sm font-semibold" style={{ color: '#6B7280' }}>Plate Number</p>
                    <p className="text-lg font-bold" style={{ color: '#1F2937' }}>{vehicle.plate_number}</p>
                  </div>
                </div>

                {vehicle.vin && (
                  <div className="flex items-start">
                    <BiHash className="text-2xl mr-3 mt-1" style={{ color: '#FF5E7E' }} />
                    <div>
                      <p className="text-sm font-semibold" style={{ color: '#6B7280' }}>VIN</p>
                      <p className="text-lg font-bold break-all" style={{ color: '#1F2937' }}>{vehicle.vin}</p>
                    </div>
                  </div>
                )}

                <div className="flex items-start">
                  <BiCar className="text-2xl mr-3 mt-1" style={{ color: '#FF5E7E' }} />
                  <div>
                    <p className="text-sm font-semibold" style={{ color: '#6B7280' }}>Brand & Model</p>
                    <p className="text-lg font-bold" style={{ color: '#1F2937' }}>{vehicle.brand} {vehicle.model}</p>
                  </div>
                </div>

                <div className="flex items-start">
                  <BiCalendar className="text-2xl mr-3 mt-1" style={{ color: '#FF5E7E' }} />
                  <div>
                    <p className="text-sm font-semibold" style={{ color: '#6B7280' }}>Year</p>
                    <p className="text-lg font-bold" style={{ color: '#1F2937' }}>{vehicle.year}</p>
                  </div>
                </div>

                {vehicle.color && (
                  <div className="flex items-start">
                    <BiPalette className="text-2xl mr-3 mt-1" style={{ color: '#FF5E7E' }} />
                    <div>
                      <p className="text-sm font-semibold" style={{ color: '#6B7280' }}>Color</p>
                      <p className="text-lg font-bold" style={{ color: '#1F2937' }}>{vehicle.color}</p>
                    </div>
                  </div>
                )}

                {vehicle.created_at && (
                  <div className="pt-4 border-t border-gray-200">
                    <p className="text-sm" style={{ color: '#6B7280' }}>
                      Added on {new Date(vehicle.created_at).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}