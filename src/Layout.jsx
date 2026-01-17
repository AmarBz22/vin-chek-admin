// Example: How to use the reusable Sidebar and Header components

import { useState } from 'react';
import { BiHome, BiCalendar, BiShoppingBag, BiBook, BiStats } from 'react-icons/bi';
import SideBar from './components/Sidebar';
import Header from './components/Header';

function Layout({ children }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(window.innerWidth > 768);
  const [isAnimating, setIsAnimating] = useState(false);

  const toggleSidebar = () => {
    if (isSidebarOpen) {
      setIsAnimating(true);
      setTimeout(() => {
        setIsSidebarOpen(false);
        setIsAnimating(false);
      }, 300);
    } else {
      setIsSidebarOpen(true);
    }
  };

  // Define your menu items
  const menuItems = [
    { 
      path: '/', 
      icon: BiHome, 
      label: 'Dashboard', 
      roles: [] // Empty array means accessible to all roles
    },
    { 
      path: '/cars', 
      icon: BiCalendar, 
      label: 'Cars', 
      roles: ['admin', 'receptionist'] 
    },
    { 
      path: '/reports', 
      icon: BiBook, 
      label: 'Reports', 
      roles: ['admin', 'receptionist'] 
    },
    { 
      path: '/payments', 
      icon: BiShoppingBag, 
      label: 'Payments', 
      roles: ['admin', 'receptionist'] 
    },
    { 
      path: '/statistics', 
      icon: BiStats, 
      label: 'Statistics', 
      roles: ['admin'] // Only admin can see this
    },
  ];

  // Mock user data (get from localStorage)
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const currentUser = {
    name: user.name || 'User',
    role: user.role || 'admin'
  };

  // Mock notifications (replace with your real notifications)
  const notifications = [
    {
      id: 1,
      title: 'New Car Inspection',
      message: 'Vehicle #ABC123 needs inspection',
      createdAt: new Date().toISOString()
    },
    {
      id: 2,
      title: 'Payment Received',
      message: 'Payment for report #456 received',
      createdAt: new Date().toISOString()
    }
  ];

  const handleLogout = () => {
    // Clear localStorage
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    console.log('Logging out...');
  };

  const handleNotificationClick = (notification) => {
    console.log('Notification clicked:', notification);
    // Navigate to relevant page or perform action
  };

  return (
    <div className="w-full flex justify-start items-start">
      {/* Sidebar */}
      <div>
        {isSidebarOpen && (
          <SideBar
            toggleSidebar={toggleSidebar}
            isSidebarOpen={isSidebarOpen}
            brandName="My Clinic"
            brandIcon={BiBook}
            menuItems={menuItems}
            userRole={currentUser.role}
            onLogout={handleLogout}
          />
        )}
      </div>

      {/* Main Content */}
      <div className={isSidebarOpen ? "md:ml-64 w-full" : "w-full"}>
        <Header
          toggleSidebar={toggleSidebar}
          isSidebarOpen={isSidebarOpen}
          brandName="My Clinic"
          userName={currentUser.name}
          notifications={notifications}
          onNotificationClick={handleNotificationClick}
        />
        
        {/* Page Content */}
        <main className="mt-20 p-6">
          {children}
        </main>
      </div>
    </div>
  );
}

export default Layout;