import { NavLink, useLocation } from 'react-router-dom';
import { getUser, logout, getUserRole } from '../utils/auth';
import {
  LayoutDashboard, Users, BarChart3, FileText,
  LogOut, UserCog, Database, Key, List, X
} from 'lucide-react';
import { useState, useEffect } from "react";
import API from '../services/api';

const Sidebar = ({ open, isMobile, onClose }) => {
  const user = getUser();
  const role = getUserRole();
  const [ shgCount, setShgCount ] = useState(null);

  useEffect(() => {
    API.get('/analytics/summary')
    .then(res => setShgCount(res.data.totalShgs))
    .catch(() => {});
  }, []);

  const navItems = [
    { to: '/', icon: <LayoutDashboard size={20} />, label: 'Dashboard' },
    { to: '/shgs', icon: <List size={20} />, label: 'SHG List', badge: shgCount },
    { to: '/analytics', icon: <BarChart3 size={20} />, label: 'Analytics' },
    { to: '/reports', icon: <FileText size={20} />, label: 'Reports' },
  ];

  const adminItems = [
    { to: '/users', icon: <UserCog size={20} />, label: 'User Management' },
    { to: '/master', icon: <Database size={20} />, label: 'Master Data' },
  ];

  const accountItems = role && role !== 'GeneralUser'
    ? [{ to: '/change-password', icon: <Key size={20} />, label: 'Change Password' }]
    : [];

  const renderNavItem = (item) => (
    <NavLink
      key={item.to}
      to={item.to}
      end={item.to === '/'}
      onClick={isMobile ? onClose : undefined}
      title={!open ? item.label : undefined}
      style={({ isActive }) => ({
        ...styles.navItem,
        ...(isActive ? styles.navItemActive : {}),
        justifyContent: open ? 'flex-start' : 'center',
        padding: open ? '10px 16px' : '12px',
      })}
    >
      <span style={styles.navIcon}>{item.icon}</span>
      {open && <span style={styles.navLabel}>{item.label}</span>}
      {open && item.badge !== null && item.badge !== undefined && (<span style={styles.navBadge}>{item.badge}</span>)}
    </NavLink>
  );

  return (
    <div style={{
      ...styles.sidebar,
      width: open ? '260px' : isMobile ? '0px' : '72px',
      overflow: isMobile && !open ? 'hidden' : 'visible',
      transition: 'width 0.25s ease',
    }}>

      {/* Header */}
      <div style={{
        ...styles.header,
        justifyContent: open ? 'flex-start' : 'center',
        padding: open ? '20px 16px' : '16px 8px',
      }}>
        <div style={styles.logo}>🏛️</div>
        {open && (
          <div style={styles.headerText}>
            <div style={styles.title}>District SHG</div>
            <div style={styles.subtitle}>Monitoring System</div>
            <div style={styles.district}>Chandrapur, Maharashtra</div>
          </div>
        )}
        {/* Close button on mobile */}
        {isMobile && open && (
          <button style={styles.closeBtn} onClick={onClose}>
            <X size={18} />
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav style={styles.nav}>
        {open && <div style={styles.sectionLabel}>MAIN MENU</div>}
        {navItems.map(renderNavItem)}

        {role === 'Admin' && (
          <>
            {open && <div style={styles.sectionLabel}>ADMINISTRATION</div>}
            {adminItems.map(renderNavItem)}
          </>
        )}

        {accountItems.length > 0 && (
          <>
            {open && <div style={styles.sectionLabel}>ACCOUNT</div>}
            {accountItems.map(renderNavItem)}
          </>
        )}
      </nav>

      {/* Footer */}
      <div style={{
        ...styles.footer,
        padding: open ? '16px' : '12px 8px',
      }}>
        {user ? (
          <>
            {open && (
              <div style={styles.userInfo}>
                <div style={styles.userAvatar}>
                  {user.fullName?.charAt(0) || 'U'}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={styles.userName}>{user.fullName}</div>
                  <div style={styles.userRole}>
                    {user.role}{user.taluka ? ` — ${user.taluka}` : ''}
                  </div>                  
                </div>
              </div>
            )}
            {!open && (
              <div style={{ ...styles.userAvatar, margin: '0 auto 8px' }}>
                {user.fullName?.charAt(0) || 'U'}
              </div>
            )}
            <button
              style={{
                ...styles.logoutBtn,
                justifyContent: open ? 'center' : 'center',
                padding: open ? '9px' : '9px',
              }}
              onClick={logout}
              title={!open ? 'Logout' : undefined}
            >
              <LogOut size={16} />
              {open && <span>Logout</span>}
            </button>
          </>
        ) : (
          <NavLink
            to="/login"
            style={{
              ...styles.loginBtn,
              justifyContent: open ? 'center' : 'center',
            }}
            title={!open ? 'Login' : undefined}
          >
            {open ? 'Login as Officer' : '🔐'}
          </NavLink>
        )}
      </div>

    </div>
  );
};

const styles = {
  sidebar: {
    background: '#1e3a5f',
    color: 'white',
    position: 'fixed',
    left: 0,
    top: 0,
    bottom: 0,
    display: 'flex',
    flexDirection: 'column',
    zIndex: 100,
    overflowY: 'auto',
    overflowX: 'hidden',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    borderBottom: '1px solid rgba(255,255,255,0.1)',
    background: 'rgba(0,0,0,0.2)',
    flexShrink: 0,
    position: 'relative',
  },
  logo: { fontSize: '28px', flexShrink: 0 },
  headerText: { flex: 1, minWidth: 0 },
  title: { fontSize: '14px', fontWeight: '700', lineHeight: 1.2 },
  subtitle: { fontSize: '11px', color: '#93c5fd', lineHeight: 1.2 },
  district: { fontSize: '10px', color: '#f97316', marginTop: '2px', fontWeight: '600' },
  closeBtn: {
    position: 'absolute',
    right: '12px',
    top: '50%',
    transform: 'translateY(-50%)',
    background: 'rgba(255,255,255,0.1)',
    border: 'none',
    color: 'white',
    borderRadius: '6px',
    padding: '4px',
    display: 'flex',
    alignItems: 'center',
    cursor: 'pointer',
  },
  nav: { flex: 1, padding: '8px 0', overflowY: 'auto', overflowX: 'hidden' },
  sectionLabel: {
    fontSize: '10px',
    fontWeight: '700',
    color: '#64748b',
    letterSpacing: '1px',
    padding: '8px 16px 4px',
    whiteSpace: 'nowrap',
  },
  navItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    fontSize: '14px',
    color: '#cbd5e1',
    borderLeft: '3px solid transparent',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    transition: 'all 0.15s',
  },
  navItemActive: {
    background: 'rgba(255,255,255,0.1)',
    color: 'white',
    borderLeft: '3px solid #f97316',
  },
  navIcon: { display: 'flex', alignItems: 'center', flexShrink: 0 },
  navLabel: { overflow: 'hidden', textOverflow: 'ellipsis' },
  footer: {
    borderTop: '1px solid rgba(255,255,255,0.1)',
    background: 'rgba(0,0,0,0.2)',
    flexShrink: 0,
  },
  userInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    marginBottom: '12px',
    overflow: 'hidden',
  },
  userAvatar: {
    width: '34px',
    height: '34px',
    borderRadius: '50%',
    background: '#f97316',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: '700',
    fontSize: '14px',
    flexShrink: 0,
  },
  userName: { fontSize: '13px', fontWeight: '600', color: 'white', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' },
  userRole: { fontSize: '11px', color: '#93c5fd', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' },
  logoutBtn: {
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '9px',
    background: 'rgba(220,38,38,0.8)',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '13px',
    fontWeight: '600',
    cursor: 'pointer',
  },
  loginBtn: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '10px',
    background: '#2563eb',
    color: 'white',
    borderRadius: '8px',
    fontSize: '13px',
    fontWeight: '600',
  },
  navBadge: {
    marginLeft: 'auto',
    background: '#f97316',
    color: 'white',
    fontSize: '10px',
    fontWeight: '700',
    padding: '2px 6px',
    borderRadius: '10px',
    minWidth: '18px',
    textAlign: 'center',
},
};

export default Sidebar;