import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import { useState } from 'react';

const Layout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <div className="min-h-screen bg-dark-900 text-white font-sans overflow-x-hidden">
      <Sidebar isOpen={sidebarOpen} onToggle={() => setSidebarOpen(!sidebarOpen)} />
      
      {/* Dynamic padding using bulletproof inline styles instead of Tailwind JIT compilation string classes */}
      <div 
        className="flex flex-col min-h-screen min-w-0 transition-all duration-300 ease-in-out w-full"
        style={{ paddingLeft: sidebarOpen ? '250px' : '80px' }}
      >
        <Navbar onMenuClick={() => setSidebarOpen(!sidebarOpen)} />
        
        {/* Expanded padding and 1400px max width */}
        <main className="flex-1 p-6 sm:p-8 lg:p-10 overflow-x-hidden w-full">
          <div className="max-w-[1400px] mx-auto w-full relative z-10">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;
