import { BiMenu } from 'react-icons/bi';
import { IoIosNotifications } from "react-icons/io";
import { useState } from 'react';

/**
 * Reusable Header Component
 * 
 * @param {Object} props
 * @param {Function} props.toggleSidebar - Function to toggle sidebar
 * @param {boolean} props.isSidebarOpen - Whether sidebar is open
 * @param {string} props.brandName - Name displayed in header
 * @param {string} props.userName - Current user's display name
 * @param {Array} props.notifications - Array of notification objects
 * @param {Function} props.onNotificationClick - Optional callback when notification is clicked
 * @param {React.Component} props.NotificationComponent - Custom notification item component
 */
const Header = ({ 
  toggleSidebar, 
  isSidebarOpen,
  brandName = 'My App',
  userName = 'User',
  notifications = [],
  onNotificationClick,
  NotificationComponent
}) => {
  const [isNotificationOpen, setNotificationOpen] = useState(false);

  const toggleNotifications = () => {
    setNotificationOpen(!isNotificationOpen);
  };

  return (
    <>
      <header className={`${isSidebarOpen ? 'md:left-64 md:w-[calc(100%-16rem)]' : 'left-0 w-full'} flex items-center justify-between p-4 bg-white shadow-md h-20 fixed top-0 transition-all duration-300 z-40`}>
        <div className='flex justify-start items-center'>
          {/* Burger Menu */}
          <button 
            onClick={toggleSidebar}
            aria-label="Toggle sidebar"
            className="hover:opacity-70 transition"
          >
            <BiMenu className="text-2xl" />
          </button>
          {/* Brand Name */}
          <span className="ml-2 font-semibold lg:text-2xl text-lg">{brandName}</span>
        </div>

        {/* Profile Section */}
        <div className="flex items-center gap-4">
          <div 
            className='relative hover:cursor-pointer hover:opacity-80' 
            onClick={toggleNotifications}
            role="button"
            aria-label="Notifications"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && toggleNotifications()}
          >
            {/* Notification Count */}
            {notifications.length > 0 && (
              <span className='rounded-full bg-red-600 text-white text-[12px] font-bold text-center w-fit px-2 py-[2px] shadow-md absolute -top-1 -right-1'>
                {notifications.length}
              </span>
            )}
            <IoIosNotifications className='w-8 h-8' />
          </div>

          <div className="flex items-center">
            <img
              src={`https://ui-avatars.com/api/?name=${userName.replace(/\s+/g, '+')}&background=c7d2fe&color=3730a3&bold=true`}
              alt={`${userName} profile`}
              className="w-8 h-8 rounded-full"
            />
            <span className="ml-2 font-semibold text-primary">{userName}</span>
          </div>
        </div>
      </header>

      {/* Notifications Dropdown */}
      {isNotificationOpen && (
        <div className='sm:w-[400px] max-h-[400px] overflow-y-auto w-full fixed top-20 sm:right-10 shadow-lg border-2 border-gray-300 rounded-md bg-white z-50'>
          <h3 className='text-lg font-bold text-center pt-2'>Notifications</h3>
          {notifications.length === 0 ? (
            <p className='text-center text-gray-500 py-4'>No notifications</p>
          ) : (
            <div>
              {notifications.map((notification, index) => (
                NotificationComponent ? (
                  <NotificationComponent 
                    key={notification.id || index}
                    notification={notification}
                    onClose={() => setNotificationOpen(false)}
                  />
                ) : (
                  <div 
                    key={notification.id || index}
                    className='p-4 border-b hover:bg-gray-50 cursor-pointer'
                    onClick={() => {
                      if (onNotificationClick) {
                        onNotificationClick(notification);
                      }
                      setNotificationOpen(false);
                    }}
                  >
                    <p className='font-semibold'>{notification.title || notification.type}</p>
                    <p className='text-sm text-gray-600'>{notification.message || notification.username}</p>
                    {notification.createdAt && (
                      <p className='text-xs text-gray-400 mt-1'>
                        {new Date(notification.createdAt).toLocaleString()}
                      </p>
                    )}
                  </div>
                )
              ))}
            </div>
          )}
        </div>
      )}
    </>
  );
};

export default Header;