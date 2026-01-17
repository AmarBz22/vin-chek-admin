import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { toast } from 'react-toastify';
import { FaSpinner, FaCar, FaUser, FaLock, FaEye, FaEyeSlash } from "react-icons/fa";
import axios from "axios";

const Login = () => {
    const navigate = useNavigate();
    
    const [showPassword, setShowPassword] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [focusedInput, setFocusedInput] = useState(null);

const handleLogin = async (event) => {
    event.preventDefault();
    
    if (!email.trim() || !password.trim()) {
        toast.error('Please fill all the fields');
        return;
    }

    const data = { email, password };
    
    try {
        setLoading(true);
        const response = await axios.post('http://localhost:8000/api/login', data, {
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            }
        });
        
        if (response.data.token) {
            // CLEAR OLD DATA FIRST
            localStorage.clear();
            
            // Store token with consistent key name
            localStorage.setItem('authToken', response.data.token);
            localStorage.setItem('user', JSON.stringify(response.data.user));
            
            toast.success('Login successful!');
            navigate('/');
        }
    } catch (error) {
        if (error.response?.data?.errors) {
            const errors = error.response.data.errors;
            Object.values(errors).forEach(errorArray => {
                errorArray.forEach(msg => toast.error(msg));
            });
        } else if (error.response?.data?.message) {
            toast.error(error.response.data.message);
        } else {
            toast.error('Login failed. Please try again.');
        }
    } finally {
        setLoading(false);
    }
};

if (localStorage.getItem("authToken")) {  // Changed from "token" to "authToken"
    return <Navigate to="/" />;
}

    return (
        <div className="min-h-screen flex">
            {/* Left Side - Login Form */}
            <div className="flex-1 flex items-center justify-center p-8 bg-gradient-to-br from-primary via-primary-light to-primary-dark">
                <div className="w-full max-w-md">
                    {/* Logo and Title */}
                    <div className="text-center mb-8">
                        <div className="inline-flex items-center justify-center w-16 h-16 bg-white rounded-2xl mb-4 shadow-lg">
                            <FaCar className="text-primary text-3xl" />
                        </div>
                        <h1 className="text-4xl font-bold text-white mb-2">Car Check Pro</h1>
                        <p className="text-blue-100">Admin Dashboard Login</p>
                    </div>

                    {/* Login Card */}
                    <div className="bg-white rounded-2xl shadow-2xl p-8">
                        <h2 className="text-2xl font-bold text-gray-800 mb-6">Welcome Back</h2>
                        
                        <form onSubmit={handleLogin} className="space-y-6">
                            {/* Email Input */}
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    Email Address
                                </label>
                                <div className={`relative transition-all duration-300 ${
                                    focusedInput === 'email' ? 'transform scale-[1.02]' : ''
                                }`}>
                                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                        <FaUser className={`text-lg transition-colors duration-300 ${
                                            focusedInput === 'email' ? 'text-primary' : 'text-gray-400'
                                        }`} />
                                    </div>
                                    <input
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        onFocus={() => setFocusedInput('email')}
                                        onBlur={() => setFocusedInput(null)}
                                        className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:border-primary focus:outline-none transition-all duration-300 text-gray-800 placeholder-gray-400"
                                        placeholder="Enter your email"
                                        disabled={loading}
                                    />
                                </div>
                            </div>

                            {/* Password Input */}
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    Password
                                </label>
                                <div className={`relative transition-all duration-300 ${
                                    focusedInput === 'password' ? 'transform scale-[1.02]' : ''
                                }`}>
                                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                        <FaLock className={`text-lg transition-colors duration-300 ${
                                            focusedInput === 'password' ? 'text-primary' : 'text-gray-400'
                                        }`} />
                                    </div>
                                    <input
                                        type={showPassword ? "text" : "password"}
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        onFocus={() => setFocusedInput('password')}
                                        onBlur={() => setFocusedInput(null)}
                                        className="w-full pl-12 pr-12 py-3 border-2 border-gray-200 rounded-xl focus:border-primary focus:outline-none transition-all duration-300 text-gray-800 placeholder-gray-400"
                                        placeholder="Enter your password"
                                        disabled={loading}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-primary transition-colors duration-300"
                                        disabled={loading}
                                    >
                                        {showPassword ? <FaEyeSlash className="text-lg" /> : <FaEye className="text-lg" />}
                                    </button>
                                </div>
                            </div>

                            {/* Remember Me & Forgot Password */}
                            <div className="flex items-center justify-between text-sm">
                                <label className="flex items-center cursor-pointer group">
                                    <input
                                        type="checkbox"
                                        className="w-4 h-4 text-primary border-gray-300 rounded focus:ring-primary"
                                    />
                                    <span className="ml-2 text-gray-600 group-hover:text-gray-800">Remember me</span>
                                </label>
                                <a href="#" className="text-primary hover:text-primary-dark font-semibold transition-colors duration-300">
                                    Forgot Password?
                                </a>
                            </div>

                            {/* Login Button */}
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-primary hover:bg-primary-dark text-white font-bold py-3 px-4 rounded-xl transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98] shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center"
                            >
                                {loading ? (
                                    <>
                                        <FaSpinner className="animate-spin mr-2" />
                                        Logging in...
                                    </>
                                ) : (
                                    'Login to Dashboard'
                                )}
                            </button>
                        </form>

                        {/* Footer */}
                        <div className="mt-6 text-center">
                            <p className="text-sm text-gray-500">
                                Need help? <a href="#" className="text-primary hover:text-primary-dark font-semibold">Contact Support</a>
                            </p>
                        </div>
                    </div>

                    {/* Security Notice */}
                    <div className="mt-6 text-center">
                        <p className="text-sm text-blue-100">
                            🔒 Secure login with encrypted connection
                        </p>
                    </div>
                </div>
            </div>

            {/* Right Side - Branding & Info */}
            <div className="hidden lg:flex flex-1 bg-white items-center justify-center p-12 relative overflow-hidden">
                {/* Background Pattern */}
                <div className="absolute inset-0 opacity-5">
                    <div className="absolute inset-0" style={{
                        backgroundImage: `repeating-linear-gradient(45deg, #1E40AF 0, #1E40AF 1px, transparent 0, transparent 50%)`,
                        backgroundSize: '20px 20px'
                    }}></div>
                </div>

                {/* Content */}
                <div className="relative z-10 max-w-lg">
                    <h2 className="text-5xl font-bold text-gray-800 mb-6 leading-tight">
                        Streamline Your
                        <span className="text-primary"> Car Inspection</span> Process
                    </h2>
                    <p className="text-xl text-gray-600 mb-8">
                        Manage vehicles, generate reports, track payments, and monitor performance all in one powerful dashboard.
                    </p>

                    {/* Features */}
                    <div className="space-y-4">
                        {[
                            { icon: "🚗", title: "Vehicle Management", desc: "Track and manage all vehicle inspections" },
                            { icon: "📊", title: "Detailed Reports", desc: "Generate comprehensive inspection reports" },
                            { icon: "💳", title: "Payment Tracking", desc: "Monitor payments and invoices easily" },
                            { icon: "📈", title: "Analytics", desc: "Real-time statistics and insights" }
                        ].map((feature, index) => (
                            <div key={index} className="flex items-start space-x-4 bg-gray-50 p-4 rounded-xl hover:bg-gray-100 transition-colors duration-300">
                                <span className="text-3xl">{feature.icon}</span>
                                <div>
                                    <h3 className="font-bold text-gray-800">{feature.title}</h3>
                                    <p className="text-sm text-gray-600">{feature.desc}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Decorative Elements */}
                <div className="absolute top-20 right-20 w-32 h-32 bg-primary rounded-full opacity-10 blur-3xl"></div>
                <div className="absolute bottom-20 left-20 w-40 h-40 bg-accent rounded-full opacity-10 blur-3xl"></div>
            </div>
        </div>
    );
};

export default Login;