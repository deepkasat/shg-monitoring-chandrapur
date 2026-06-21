import { Outlet } from "react-router-dom";
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import { useState, useEffect } from "react";

const MainLayout = () => {
 const [ sidebarOpen, setSidebarOpen ] = useState(true);
 const [ isMobile, setIsMobile ] = useState(false);

 // Detect screen size and auto-collapse on small screens

 useEffect(() => {
  const checkSize = () => {
   const mobile = window.innerWidth < 900;
   setIsMobile(mobile);
   if(mobile) setSidebarOpen(false);
   else setSidebarOpen(true);
  };

  checkSize();
  window.addEventListener('resize', checkSize);
  return () => window.removeEventListener('resize', checkSize);
 }, []);

 const toggleSidebar = () => setSidebarOpen(prev => !prev);

 return (
  <div style={styles.container}>

   {/* Overlay for mobile when sidebar is open */}
   {isMobile && sidebarOpen && (
    <div 
     style={styles.overlay}
     onClick={() => setSidebarOpen(false)}
    />
   )}
   <Sidebar 
    open={sidebarOpen}
    isMobile={isMobile}
    onClose={() => setSidebarOpen(false)}
   />

   <div style={{
     ...styles.content,
     marginLeft: isMobile ? 0 : sidebarOpen ? '260px' : '72px',
     width: isMobile ? '100%' : sidebarOpen ? 'calc(100% - 260px)' : 'calc(100% - 72px)',
     transition: 'margin-left 0.25s ease, width 0.25s ease',
    }}>
    <Navbar
     onToggleSidebar={toggleSidebar}
     sidebarOpen={sidebarOpen}
     isMobile={isMobile} 
    />
    <main style={styles.main}>
     <Outlet />
    </main>
   </div>

  </div>
 );
};

const styles = {
 container: {
  display: 'flex',
  minHeight: '100vh',
  position: 'relative',
  overflow: 'hidden',
 },
 overlay: {
  position: 'fixed',
  inset: 0,
  background: 'rbga(0,0,0,0.5)',
  zIndex: 99,
 },
 content: {
  display: 'flex',
  flexDirection: 'column',
  minHeight: '100vh',
  minWidth: 0,
 },
 main: {
  flex: 1,
  padding: '24px',
  background: '#f1f5f9',
  minWidth: 0,
  overflowX: 'hidden',
 },
};

export default MainLayout;