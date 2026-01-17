import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BiCar, BiUpload, BiX, BiCheck } from 'react-icons/bi';
import { FaSpinner } from 'react-icons/fa';

export default function AddCarPage() {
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

  const [images, setImages] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleImageSelect = (e) => {
    const files = Array.from(e.target.files);
    
    if (files.length + images.length > 10) {
      setError('Maximum 10 images allowed');
      return;
    }

    setImages(prev => [...prev, ...files]);

    files.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreviews(prev => [...prev, reader.result]);
      };
      reader.readAsDataURL(file);
    });

    setError('');
  };

  const removeImage = (index) => {
    setImages(prev => prev.filter((_, i) => i !== index));
    setImagePreviews(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    console.log('Button clicked!'); // DEBUG
    console.log('Form data:', formData); // DEBUG
    
    if (!formData.plate_number || !formData.brand || !formData.model || !formData.year) {
      setError('Please fill in all required fields');
      return;
    }

    setIsSubmitting(true);
    setError('');
    setUploadProgress('Creating vehicle...');

    try {
      const token = localStorage.getItem('authToken'); // Changed from 'auth_token' to 'authToken'
      console.log('Token:', token ? 'Found' : 'Not found'); // DEBUG
      
      if (!token) {
        throw new Error('Authentication required. Please login.');
      }

      console.log('Sending request to API...'); // DEBUG
      
      const vehicleResponse = await fetch('http://localhost:8000/api/vehicles', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json',
        },
        body: JSON.stringify(formData),
      }).catch(fetchError => {
        console.error('Fetch error:', fetchError);
        throw fetchError;
      });

      console.log('Response received'); // DEBUG
      console.log('Response status:', vehicleResponse.status); // DEBUG
      console.log('Response headers:', vehicleResponse.headers); // DEBUG

      let vehicleData;
      try {
        vehicleData = await vehicleResponse.json();
        console.log('Vehicle response data:', vehicleData); // DEBUG
      } catch (parseError) {
        console.error('Parse error:', parseError); // DEBUG
        throw new Error('Server returned invalid response. Make sure CORS is enabled and API URL is correct.');
      }

      if (!vehicleResponse.ok) {
        throw new Error(vehicleData.message || vehicleData.error || 'Failed to create vehicle');
      }
      
      const vehicleId = vehicleData.id || vehicleData.data?.id;

      if (!vehicleId) {
        throw new Error('Vehicle ID not returned from server');
      }

      if (images.length > 0) {
        setUploadProgress(`Uploading ${images.length} image(s)...`);

        const formDataImages = new FormData();
        images.forEach((image, index) => {
          formDataImages.append('images[]', image); // Added [] to make it an array
        });

        const imagesResponse = await fetch(
          `http://localhost:8000/api/vehicles/${vehicleId}/images`,
          {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${token}`,
              'Accept': 'application/json',
            },
            body: formDataImages,
          }
        );

        if (!imagesResponse.ok) {
          const imageError = await imagesResponse.json();
          throw new Error(imageError.message || 'Failed to upload images');
        }
      }

      setSuccess(true);
      setUploadProgress('Vehicle added successfully!');
      
      // Redirect to /cars after 1.5 seconds
      setTimeout(() => {
        navigate('/cars');
      }, 1500);

    } catch (err) {
      console.error('Error caught:', err); // DEBUG
      setError(err.message || 'An error occurred');
      setUploadProgress('');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen p-6" style={{ backgroundColor: '#F5F5F5' }}>
      <div className="max-w-4xl mx-auto">
        <div className="mb-6">
          <div className="flex items-center mb-2">
            <BiCar className="text-3xl mr-2" style={{ color: '#FF5E7E' }} />
            <h1 className="text-3xl font-bold" style={{ color: '#1F2937' }}>
              Add New Vehicle
            </h1>
          </div>
          <p style={{ color: '#6B7280' }}>
            Fill in the vehicle details and upload images
          </p>
        </div>

        {success && (
          <div className="mb-6 p-4 rounded-lg bg-green-50 border-2 border-green-500 flex items-center">
            <BiCheck className="text-2xl text-green-600 mr-2" />
            <span className="text-green-800 font-semibold">
              Vehicle added successfully!
            </span>
          </div>
        )}

        {error && (
          <div className="mb-6 p-4 rounded-lg bg-red-50 border-2 border-red-500">
            <span className="text-red-800 font-semibold">{error}</span>
          </div>
        )}

        <div className="bg-white rounded-lg shadow-lg p-6">
          <div className="mb-6">
            <h2 className="text-xl font-bold mb-4" style={{ color: '#1F2937' }}>
              Vehicle Information
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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

          <div className="mb-6">
            <h2 className="text-xl font-bold mb-4" style={{ color: '#1F2937' }}>
              Vehicle Images
            </h2>
            
            <div className="mb-4">
              <label
                className="flex items-center justify-center w-full p-6 border-2 border-dashed rounded-lg cursor-pointer hover:bg-gray-50 transition"
                style={{ borderColor: '#E2E8F0' }}
              >
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleImageSelect}
                  className="hidden"
                />
                <div className="text-center">
                  <BiUpload className="text-4xl mx-auto mb-2" style={{ color: '#FF5E7E' }} />
                  <p className="font-semibold" style={{ color: '#1F2937' }}>
                    Click to upload images
                  </p>
                  <p className="text-sm" style={{ color: '#6B7280' }}>
                    Maximum 10 images (JPG, PNG, GIF)
                  </p>
                </div>
              </label>
            </div>

            {imagePreviews.length > 0 && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {imagePreviews.map((preview, index) => (
                  <div key={index} className="relative">
                    <img
                      src={preview}
                      alt={`Preview ${index + 1}`}
                      className="w-full h-32 object-cover rounded-lg"
                    />
                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                      className="absolute top-2 right-2 p-1 rounded-full bg-red-500 text-white hover:bg-red-600 transition"
                    >
                      <BiX className="text-xl" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {uploadProgress && (
            <div className="mb-4 p-3 rounded-lg bg-blue-50 border border-blue-200">
              <p className="text-blue-800 font-semibold">{uploadProgress}</p>
            </div>
          )}

          <div className="flex gap-4">
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                console.log('Button physical click detected');
                handleSubmit();
              }}
              disabled={isSubmitting}
              className="flex-1 p-4 rounded-lg text-white font-bold text-lg transition hover:opacity-90 disabled:opacity-50 flex items-center justify-center cursor-pointer"
              style={{ backgroundColor: '#FF5E7E', pointerEvents: 'auto' }}
            >
              {isSubmitting ? (
                <>
                  <FaSpinner className="animate-spin mr-2" />
                  Processing...
                </>
              ) : (
                'Add Vehicle'
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}