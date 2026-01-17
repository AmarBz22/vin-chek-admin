import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { IoMdCloseCircle } from 'react-icons/io';
import { FaSpinner } from 'react-icons/fa';

/**
 * Reusable Sidebar Component
 * 
 * @param {Object} props
 * @param {Function} props.toggleSidebar - Function to toggle sidebar visibility
 * @param {boolean} props.isSidebarOpen - Whether sidebar is open on mobile
 * @param {string} props.brandName - Name of your application/brand
 * @param {React.Component} props.brandIcon - Icon component for brand
 * @param {Array} props.menuItems - Array of menu items: [{ path, icon: Component, label, roles: ['admin'] }]
 * @param {string} props.userRole - Current user role for filtering menu items
 * @param {Function} props.onLogout - Logout handler function
 */
const SideBar = ({ 
  toggleSidebar, 
  isSidebarOpen, 
  brandName = 'My App',
  brandIcon: BrandIcon,
  menuItems = [],
  userRole = null,
  onLogout
}) => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);

  const handleLogout = async () => {
    setIsLoading(true);
    try {
      if (onLogout) {
        await onLogout();
      }
      navigate('/login');
    } catch (error) {
      console.error('Logout failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Filter menu items based on user role
  const filteredMenuItems = menuItems.filter(item => {
    if (!item.roles || item.roles.length === 0) return true;
    return userRole && item.roles.includes(userRole);
  });

  return (
    <aside className="md:fixed fixed top-0 h-full left-0 z-50 md:w-64 sm:w-1/2 w-3/4 bg-primary text-white transition-all duration-300">
      <nav className="relative flex flex-col p-4 md:items-start items-center h-screen">
        {/* Logo Section */}
        <div className="flex justify-center items-center w-full">
          <div className="flex items-center mb-6">
            {BrandIcon && <BrandIcon className="text-3xl mr-2" />}
            <h2 className="text-xl font-semibold">{brandName}</h2>
          </div>
          {isSidebarOpen && (
            <IoMdCloseCircle
              onClick={toggleSidebar}
              className="md:hidden absolute right-4 top-4 w-6 h-6 cursor-pointer hover:opacity-80"
              color="white"
              aria-label="Close sidebar"
            />
          )}
        </div>

        {/* Menu List */}
        <ul className="flex-1 space-y-4 w-full">
          {filteredMenuItems.map((item, index) => {
            const IconComponent = item.icon;
            return (
              <li key={index}>
                <Link
                  to={item.path}
                  onClick={() => {
                    if (window.innerWidth < 768) {
                      toggleSidebar();
                    }
                  }}
                  className="flex items-center p-2 hover:bg-white hover:text-primary rounded transition"
                >
                  {IconComponent && <IconComponent className="mr-2" />}
                  <span className="font-semibold">{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>

        {/* Logout Button */}
        <div className="mt-auto w-full">
          <button
            onClick={handleLogout}
            className="w-full bg-white text-blue-700 hover:bg-blue-900 hover:text-white p-2 rounded transition font-semibold flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={isLoading}
            aria-label="Logout"
          >
            Déconnexion
            {isLoading && <FaSpinner className="animate-spin ml-2" />}
          </button>
        </div>
      </nav>
    </aside>
  );
};

export default SideBar;