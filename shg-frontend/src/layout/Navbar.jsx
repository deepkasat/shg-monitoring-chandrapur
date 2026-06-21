import { useLocation } from "react-router-dom";
import { getUser } from "../utils/auth";
import { Menu, X } from 'lucide-react';

const pageTitles = {
 '/': 'Dashboard',
 '/shgs': 'SHG Directory',
 '/shgs/add': 'Add New SHG',
 '/analytics': 'Analytics & Insights',
 '/reports': 'Reports',
 '/users': 'User Management',
 '/master': 'Master Data',
 '/change-password': 'Change Password',
};

const Navbar = ({ onToggleSidebar, sidebarOpen, isMobile }) => {
 const location = useLocation();
 const user = getUser();

 const getTitle = () => {
  const path = location.pathname;
  if(path.startsWith('/shgs/edit/')) return 'Edit SHG';
  if(path.startsWith('/shgs/') && path !== '/shgs/add')     return 'SHG Details';
  return pageTitles[path] || 'District SHG Monitoring System';
 };

 return (
  <div style={styles.navbar}>
   <div style={styles.left}>

    {/* Hamburger / Toggle Button */}
    <button
     style={styles.toggleBtn}
     onClick={onToggleSidebar}
     title={sidebarOpen ? 'Collapse sidebar' : 'Expand Sidebar'}
    >
      {isMobile && sidebarOpen ? <X size={20} /> : <Menu size={20} />}
    </button>

    <div>
      <h1 style={styles.pageTitle}>{getTitle()}</h1>
      <p style={styles.breadcrumb}>
      Chandrapur District - Self Help Group Monitoring System
      </p>
    </div>

   </div>

   <div style={styles.right}>
    <div style={styles.dateBox}>
     { new Date().toLocaleDateString('en-IN', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
     })}
    </div>
    { user && (
     <div style={styles.userBadge}>
      <span style={styles.roleBadge}>{ user.role }</span>
      <span style={styles.welcomeText}>
       Welcome, { user.fullName?.split(' ')[0] }
      </span>
     </div>
    )}
   </div>
  </div>
 );
};

const styles = {
  navbar: {
   display: 'flex',
   justifyContent: 'space-between',
   alignItems: 'center',
   padding: '12px 20px',
   background: 'white',
   borderBottom: '1px solid #e2e8f0',
   boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
   position: 'sticky',
   top: 0,
   zIndex: 50,
  },
  left: {
   display: 'flex',
   alignItems: 'center',
   gap: '14px',
  },
  toggleBtn: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '36px',
    height: '36px',
    background: '#f1f5f9',
    border: '1px solid #e2e8f0',
    borderRadius: '8px',
    color: '#475569',
    cursor: 'pointer',
    flexShrink: 0,
  },
  pageTitle: {
   fontSize: '18px',
   fontWeight: '700',
   color: '#1e293b',
   lineHeight: 1.2,
  },
  breadcrumb: {
   fontSize: '11px',
   color: '#94a3b8',
   marginTop: '2px',
  },
  right: {
   display: 'flex',
   alignItems: 'center',
   gap: '12px',
  },
  dateBox: {
   fontSize: '11px',
   color: '#64748b',
   background: '#f8fafc',
   padding: '5px 10px',
   borderRadius: '6px',
   border: '1px solid #e2e8f0',
  },
  userBadge: {
   display: 'flex',
   alignItems: 'center',
   gap: '8px',
  },
  roleBadge: {
   background: '#1e3a5f',
   color: 'white',
   fontSize: '11px',
   fontWeight: '700',
   padding: '3px 8px',
   borderRadius: '4px',
  },
  welcomeText: {
   fontSize: '13px',
   color: '#475569',
   fontWeight: '500',
  },
};

export default Navbar;