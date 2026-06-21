import { useNavigate } from "react-router-dom";

const NotFound = () => {
 const navigate = useNavigate();
 return (
  <div style={{ textAlign: 'center', padding: '80px 20px' }}>
   <div style={{ fontSize: '64px' }}>404</div>
   <h2 style={{ fontSize: '24px', marginBottom: '8px' }}>Page Not Found</h2>
   <p style={{ color: '#64748b', marginBottom: '24px' }}>The page your are looking for does not exist.</p>
   <button onClick={() => navigate('/')} style={{ padding: '10px 24px', background: '#1e3a5f', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '14px' }}>
    Go To Dashboard
   </button>
  </div>
 );
};

export default NotFound;