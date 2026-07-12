import { useState, useEffect } from "react";
import { useNavigate, Link, useSearchParams } from "react-router-dom";
import API from "../services/api";
import { isAuthenticated } from "../utils/auth";
import { ArrowLeft } from 'lucide-react';

const Login = () => {
 const navigate = useNavigate();
 const [ username, setUsername ] = useState('');
 const [ password, setPassword ] = useState('');
 const [ error, setError ] = useState('');
 const [ loading, setLoading ] = useState(false);

const [searchParams] = useSearchParams();
const justLoggedOut = searchParams.get('loggedOut') === 'true';

const sessionExpired = (() => {
  const expired = localStorage.getItem('sessionExpired');
  console.log('sessionExpired from localStorage:', expired);
  if (expired) {
    localStorage.removeItem('sessionExpired');
    return true;
  }
  return false;
})();

const [showExpired] = useState(sessionExpired);
const [showLoggedOut, setShowLoggedOut] = useState(justLoggedOut);

 useEffect(() => {
  if(showLoggedOut) {
   const timer = setTimeout(() => setShowLoggedOut(false), 3000);
   return () => clearTimeout(timer);
  }
 }, [showLoggedOut]);

 const handleLogin = async (e) => {
  e.preventDefault();
  setError('');
  setLoading(true);
  try {
   const res = await API.post('/auth/login', { username, password });
   localStorage.setItem('token', res.data.token);
   localStorage.setItem('user', JSON.stringify({
    username: res.data.username,
    fullName: res.data.fullName,
    role: res.data.role,
    taluka: res.data.taluka,
   }));
   window.location.href = '/';;
  } catch (err) {
   setError(err.response?.data?.message || 'Invalid username or password');
   setTimeout(() => setError(''), 3000);
  } finally {
   setLoading(false);
  }
 };

 return (
  <div style={styles.page}>

   {/* Left Panel */}
   <div style={styles.leftPanel}>
    <div style={styles.brandingContent}>
     <div style={styles.emblem}>🏛️</div>
     <h1 style={styles.govTitle}>Government of Maharashtra</h1>
     <h2 style={styles.systemTitle}>District SHG Monitoring System</h2>
     <p style={styles.district}>Chandrapur District</p>
     <p style={styles.description}>
      A centralized platform for monitoring Self Help Groups across all talukas of Chandrapur district. Empowering women, enabling progress, tracking impact.
     </p>
     <div style={styles.statsRow}>
      <div style={styles.statBox}>
       <div style={styles.statNum}>15</div>
       <div style={styles.statLabel}>Talukas</div>
      </div>
      <div style={styles.statBox}>
       <div style={styles.statNum}>500+</div>
       <div style={styles.statLabel}>SHGs</div>
      </div>
      <div style={styles.statBox}>
       <div style={styles.statNum}>6000+</div>
       <div style={styles.statLabel}>Members</div>
      </div>
     </div>
    </div>
   </div>

   {/* Right Panel */}
   <div style={styles.rightPanel}>

    {/* Back To Dashboard */}
    <div style={styles.backRow}>
     <Link to="/" style={styles.backLink}>
     <ArrowLeft size={16} />
     <span>Back to Dashboard</span>
     </Link>
    </div>

    <div style={styles.formCard}>

     <div style={styles.formHeader}>
      <div style={styles.lockIcon}>🔐</div>
      <h2 style={styles.formTitle}>Officer Login</h2>
      <p  style={styles.formSubtitle}>
       Sign in to manage SHG records
      </p>
     </div>

     {showLoggedOut && (
       <div style={styles.successBox}>
         ✓ Logged out successfully. See you soon!
       </div>
     )}

     {showExpired && (
       <div style={styles.warningBox}>
         ⏱️ Your session has expired. Please login again.
       </div>
     )}

     {error && (
      <div style={styles.errorBox}>
       ⚠️ {error}
      </div>
     )}

     <form onSubmit={handleLogin} style={styles.form}>

      <div style={styles.fieldGroup}>
       <label style={styles.label}>Username</label>
       <input 
        type="text"
        placeholder="Enter your username"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        style={styles.input}
        required
        autoFocus
       />
      </div>

      <div style={styles.fieldGroup}>
       <label style={styles.label}>Password</label>
       <input 
        type="password"
        placeholder="Enter your password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        style={styles.input}
        required
       />
      </div>

      <button
       type="submit"
       style={{
        ...styles.loginBtn,
        opacity: loading? 0.7 : 1,
        cursor: loading? 'not-allowed' : 'pointer',
       }}
       disabled={loading}
      >
       {loading ? 'Signing in...' : 'Sign In →'}
      </button>

     </form>

     <div style={styles.footerNote}>
      For access issues, contact your District IT Admministrator
     </div>

    </div>
   </div>

  </div>
 );
};

const styles = {
 page: {
  display: 'flex',
  minHeight: '100vh',
  width: '100vw',
  fontFamily: "'Segoe UI', sans-serif",
 },
 leftPanel: {
  flex: 1,
  background: 'linear-gradient(135deg, #1e3a5f 0%, #1d4ed8 100%)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '60px 40px',
  color: 'white',
 },
 brandingContent: {
  maxWidth: '420px',
  textAlign: 'center',
 },
 emblem: {
  fontSize: '72px',
  marginBottom: '20px',
 },
 govTitle: {
  fontSize: '20px',
  fontWeight: '700',
  marginBottom: '8px',
  letterSpacing: '0.3px',
 },
 systemTitle: {
  fontSize: '17px',
  fontWeight: '600',
  color: '#93c5fd',
  marginBottom: '6px',
 },
 district: {
  fontSize: '14px',
  color: '#f97316',
  fontWeight: '700',
  marginBottom: '20px',
  letterSpacing: '1px',
  textTransform: 'uppercase',
 },
 description: {
  fontSize: '14px',
  lineHeight: '1.8',
  color: '#bfdbfe',
  marginBottom: '40px',
 },
 statsRow: {
  display: 'flex',
  justifyContent: 'center',
  gap: '40px',
 },
 statBox: {
  textAlign: 'center',
 },
 statNum: {
  fontSize: '32px',
  fontWeight: '800',
  color: 'white',
 },
 statLabel: {
  fontSize: '12px',
  color: '#93c5fd',
  marginTop: '4px',
  fontWeight: '500',
 },
 rightPanel: {
  width: '500px',
  background: '#f8fafc',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '40px',
  position: 'relative',
 },
 backRow: {
  position: 'absolute',
  top: '24px',
  left: '24px',
 },
 backLink: {
  display: 'flex',
  alignItems: 'center',
  gap: '6px',
  fontSize: '13px',
  color: '#64748b',
  fontWeight: '500',
  padding: '6px 12px',
  borderRadius: '6px',
  background: 'white',
  border: '1px solid #e2e8f0',
  boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
 },
 formCard: {
  width: '100%',
  maxWidth: '380px',
  background: 'white',
  borderRadius: '16px',
  padding: '40px',
  boxShadow: '0 10px 40px rgba(0,0,0,0.08)',
 },
 formHeader: {
  textAlign: 'center',
  marginBottom: '28px',
 },
 lockIcon: {
  fontSize: '40px',
  marginBottom: '12px',
 },
 formTitle: {
  fontSize: '22px',
  fontWeight: '700',
  color: '#1e293b',
  marginBottom: '6px',
 },
 formSubtitle: {
  fontSize: '13px',
  color: '#64748b',
 },
 errorBox: {
  background: '#fef2f2',
  border: '1px solid #fecaca',
  color: '#dc2626',
  padding: '12px 16px',
  borderRadius: '8px',
  marginBottom: '20px',
  fontSize: '13px',
 },
 form: {
  display: 'flex',
  flexDirection: 'column',
  gap: '20px',
 },
 fieldGroup: {
  display: 'flex',
  flexDirection: 'column',
  gap: '6px',
 },
 label: {
  fontSize: '13px',
  fontWeight: '600',
  color: '#374151',
 },
 input: {
  padding: '11px 14px',
  borderRadius: '8px',
  border: '1px solid #d1d5db',
  fontSize: '14px',
  outline: 'none',
  width: '100%',
  boxSizing: 'border-box',
  background: '#f9fafb',
 },
 loginBtn: {
  marginTop: '4px',
  padding: '13px',
  background: 'linear-gradient(135deg, #1e3a5f, #1d4ed8)',
  color: 'white',
  border: 'none',
  borderRadius: '8px',
  fontSize: '15px',
  fontWeight: '600',
  width: '100%',
  letterSpacing: '0.3px',
 },
 footerNote: {
  marginTop: '24px',
  textAlign: 'center',
  fontSize: '11px',
  color: '#94a3b8',
  borderTop: '1px solid #f1f5f9',
  paddingTop: '20px',
 },

 successBox: { 
  background: '#f0fdf4', 
  border: '1px solid #bbf7d0', 
  color: '#16a34a', 
  padding: '12px 16px', 
  borderRadius: '8px', 
  marginBottom: '16px', 
  fontSize: '13px' 
 },

warningBox: { 
 background: '#fffbeb', 
 border: '1px solid #fde68a', 
 color: '#92400e', 
 padding: '12px 16px', 
 borderRadius: '8px', 
 marginBottom: '16px', 
 fontSize: '13px' 
},
};

export default Login;