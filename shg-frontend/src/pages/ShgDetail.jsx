import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link, useLocation } from 'react-router-dom';
import {
  ArrowLeft, Pencil, Trash2, Printer,
  MapPin, Users, Phone, User, Building2,
  IndianRupee, Calendar, Award, Activity
} from 'lucide-react';
import API from '../services/api';
import { getUserRole, getUserTaluka } from '../utils/auth';

const ShgDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const role = getUserRole();
  const userTaluka = getUserTaluka();

  const [shg, setShg] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchShg();
  }, [id]);

  const fetchShg = async () => {
    try {
      const res = await API.get(`/shg/${id}`);
      setShg(res.data);
    } catch (err) {
      setError('SHG not found or has been deleted');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm(`Are you sure you want to delete "${shg.name}"?`))
      return;
    try {
      await API.delete(`/shg/${id}`);
      navigate('/shgs');
    } catch (err) {
      setError(err.response?.data?.message || 'Delete failed');
    }
  };

  const canEdit = role === 'Admin' ||
    (role === 'Officer' && shg?.taluka === userTaluka);

  const formatCurrency = (val) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(val);

  const gradeColors = {
    A: { bg: '#f0fdf4', color: '#16a34a', border: '#bbf7d0' },
    B: { bg: '#eff6ff', color: '#2563eb', border: '#bfdbfe' },
    C: { bg: '#fff7ed', color: '#f97316', border: '#fed7aa' },
    Ungraded: { bg: '#f8fafc', color: '#94a3b8', border: '#e2e8f0' },
  };

  const loanStatusColors = {
    Active: { bg: '#eff6ff', color: '#2563eb' },
    Repaid: { bg: '#f0fdf4', color: '#16a34a' },
    None: { bg: '#f8fafc', color: '#94a3b8' },
  };

  if (loading) return (
    <div style={styles.centered}>
      <p style={{ color: '#64748b' }}>Loading SHG details...</p>
    </div>
  );

  if (error) return (
    <div style={styles.centered}>
      <div style={styles.errorBox}>
        <p>⚠️ {error}</p>
        <Link to="/shgs" style={styles.backLink}>← Back to SHG List</Link>
      </div>
    </div>
  );

  if (!shg) return null;

  const grade = gradeColors[shg.grade] || gradeColors.Ungraded;
  const loanStatus = loanStatusColors[shg.loanStatus] || loanStatusColors.None;

  return (
    <div style={styles.container}>

    <style>{`
      @media print {
        body * { visibility: hidden; }
        .print-area, .print-area * { visibility: visible; }
        .print-area {
          position: fixed !important;
          top: 0 !important;
          left: 0 !important;
          width: 100% !important;
          box-shadow: none !important;
          margin: 0 !important;
          padding: 20px !important;
        }
      }
    `}</style>      

      {/* Top Bar */}
      <div style={styles.topBar}>
        <button style={styles.backBtn} onClick={() => navigate(-1)}>
          <ArrowLeft size={16} />
          Back to SHG List
        </button>

        <div style={styles.actionBtns}>
          <button style={styles.btnPrint} onClick={() => window.print()}>
            <Printer size={15} />
            Print
          </button>

          {canEdit && (
            <>
              <button
                style={styles.btnEdit}
                onClick={() => navigate(`/shgs/edit/${id}`)}
              >
                <Pencil size={15} />
                Edit
              </button>
              <button style={styles.btnDelete} onClick={handleDelete}>
                <Trash2 size={15} />
                Delete
              </button>
            </>
          )}
        </div>
      </div>

      {/* Main Card */}
      <div style={styles.mainCard} className="print-area">

        {/* Header */}
        <div style={styles.cardHeader}>
          <div style={styles.headerLeft}>
            <div style={styles.shgAvatar}>
              {shg.name?.charAt(0)}
            </div>
            <div>
              <h1 style={styles.shgName}>{shg.name}</h1>
              <div style={styles.shgLocation}>
                <MapPin size={14} />
                {shg.village}, {shg.taluka} Taluka, Chandrapur District
              </div>
            </div>
          </div>

          <div style={styles.headerBadges}>
            <div style={{
              ...styles.gradeBadge,
              background: grade.bg,
              color: grade.color,
              border: `1px solid ${grade.border}`,
            }}>
              <Award size={14} />
              Grade {shg.grade}
            </div>
            <div style={{
              ...styles.statusBadge,
              background: shg.isActive ? '#f0fdf4' : '#fef2f2',
              color: shg.isActive ? '#16a34a' : '#dc2626',
            }}>
              {shg.isActive ? '● Active' : '● Inactive'}
            </div>
          </div>
        </div>

        {/* Info Grid */}
        <div style={styles.infoGrid}>

          {/* Basic Information */}
          <div style={styles.section}>
            <h3 style={styles.sectionTitle}>
              <User size={16} />
              Basic Information
            </h3>
            <div style={styles.infoRows}>
              <InfoRow label="SHG Name" value={shg.name} />
              <InfoRow label="Village" value={shg.village} />
              <InfoRow label="Taluka" value={shg.taluka} />
              <InfoRow label="Address" value={shg.address || '—'} />
              <InfoRow label="Year Formed" value={shg.yearFormed} />
              <InfoRow
                label="Members"
                value={
                  <span style={styles.highlight}>
                    <Users size={14} /> {shg.members} Women Members
                  </span>
                }
              />
            </div>
          </div>

          {/* Contact Information */}
          <div style={styles.section}>
            <h3 style={styles.sectionTitle}>
              <Phone size={16} />
              Contact Information
            </h3>
            <div style={styles.infoRows}>
              <InfoRow label="Contact Person" value={shg.contactPerson || '—'} />
              <InfoRow
                label="Phone Number"
                value={
                  shg.contactPhone
                    ? <a href={`tel:${shg.contactPhone}`} style={styles.phoneLink}>
                        📞 {shg.contactPhone}
                      </a>
                    : '—'
                }
              />
            </div>

            <h3 style={{ ...styles.sectionTitle, marginTop: '24px' }}>
              <Activity size={16} />
              Activity Details
            </h3>
            <div style={styles.infoRows}>
              <InfoRow
                label="Primary Activity"
                value={
                  <span style={styles.activityBadge}>{shg.activity}</span>
                }
              />
            </div>
          </div>

          {/* Financial Information */}
          <div style={styles.section}>
            <h3 style={styles.sectionTitle}>
              <IndianRupee size={16} />
              Financial Information
            </h3>
            <div style={styles.infoRows}>
              <InfoRow
                label="Bank Linked"
                value={
                  <span style={shg.bankLinked ? styles.badgeGreen : styles.badgeGray}>
                    {shg.bankLinked ? '✓ Yes' : '✗ No'}
                  </span>
                }
              />
              {shg.bankLinked && (
                <>
                  <InfoRow label="Bank Name" value={shg.bankName || '—'} />
                  <InfoRow label="Account Number" value={shg.accountNumber || '—'} />
                </>
              )}
              <InfoRow
                label="Loan Amount"
                value={
                  <span style={styles.loanAmount}>
                    {formatCurrency(shg.loanAmount)}
                  </span>
                }
              />
              <InfoRow
                label="Loan Status"
                value={
                  <span style={{
                    ...styles.loanStatusBadge,
                    background: loanStatus.bg,
                    color: loanStatus.color,
                  }}>
                    {shg.loanStatus}
                  </span>
                }
              />
            </div>
          </div>

          {/* Record Information */}
          <div style={styles.section}>
            <h3 style={styles.sectionTitle}>
              <Calendar size={16} />
              Record Information
            </h3>
            <div style={styles.infoRows}>
              <InfoRow
                label="Added On"
                value={new Date(shg.createdAt).toLocaleDateString('en-IN', {
                  day: 'numeric', month: 'long', year: 'numeric'
                })}
              />
              <InfoRow label="Added By" value={shg.createdBy || '—'} />
              {shg.updatedAt && (
                <>
                  <InfoRow
                    label="Last Updated"
                    value={new Date(shg.updatedAt).toLocaleDateString('en-IN', {
                      day: 'numeric', month: 'long', year: 'numeric'
                    })}
                  />
                  <InfoRow label="Updated By" value={shg.updatedBy || '—'} />
                </>
              )}
            </div>
          </div>

        </div>
      </div>

    </div>
  );
};

// Reusable row component
const InfoRow = ({ label, value }) => (
  <div style={infoRowStyles.row}>
    <span style={infoRowStyles.label}>{label}</span>
    <span style={infoRowStyles.value}>{value}</span>
  </div>
);

const infoRowStyles = {
  row: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '10px 0',
    borderBottom: '1px solid #f1f5f9',
    gap: '12px',
  },
  label: {
    fontSize: '13px',
    color: '#64748b',
    fontWeight: '500',
    flexShrink: 0,
    minWidth: '130px',
  },
  value: {
    fontSize: '13px',
    color: '#1e293b',
    fontWeight: '500',
    textAlign: 'right',
  },
};

const styles = {
  container: { display: 'flex', flexDirection: 'column', gap: '20px' },

  centered: { display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' },

  errorBox: { textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '16px', color: '#dc2626' },

  backLink: { color: '#2563eb', fontSize: '14px' },

  topBar: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' },

  backBtn: { display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 14px', background: 'white', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '13px', color: '#475569', fontWeight: '500', cursor: 'pointer' },

  actionBtns: { display: 'flex', gap: '8px' },

  btnPrint: { display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 14px', background: 'white', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '13px', color: '#475569', fontWeight: '600', cursor: 'pointer' },

  btnEdit: { display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 14px', background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '8px', fontSize: '13px', color: '#16a34a', fontWeight: '600', cursor: 'pointer' },

  btnDelete: { display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 14px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '8px', fontSize: '13px', color: '#dc2626', fontWeight: '600', cursor: 'pointer' },

  mainCard: { background: 'white', borderRadius: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.06)', overflow: 'hidden' },

  cardHeader: { background: 'linear-gradient(135deg, #1e3a5f, #1d4ed8)', padding: '28px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' },

  headerLeft: { display: 'flex', alignItems: 'center', gap: '16px' },

  shgAvatar: { width: '56px', height: '56px', borderRadius: '12px', background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px', fontWeight: '700', color: 'white', flexShrink: 0 },
  
  shgName: { fontSize: '22px', fontWeight: '800', color: 'white', marginBottom: '6px' },

  shgLocation: { display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px', color: '#bfdbfe' },
  headerBadges: { display: 'flex', gap: '8px', flexWrap: 'wrap' },

  gradeBadge: { display: 'flex', alignItems: 'center', gap: '4px', padding: '6px 12px', borderRadius: '8px', fontSize: '13px', fontWeight: '700' },

  statusBadge: { padding: '6px 12px', borderRadius: '8px', fontSize: '13px', fontWeight: '600' },

  infoGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '0', padding: '0' },

  section: { padding: '24px', borderRight: '1px solid #f1f5f9', borderBottom: '1px solid #f1f5f9' },

  sectionTitle: { display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', fontWeight: '700', color: '#1e3a5f', marginBottom: '16px', paddingBottom: '10px', borderBottom: '2px solid #eff6ff' },

  infoRows: { display: 'flex', flexDirection: 'column' },

  highlight: { display: 'flex', alignItems: 'center', gap: '4px', color: '#1e3a5f', fontWeight: '700' },

  phoneLink: { color: '#2563eb', fontWeight: '600' },

  activityBadge: { background: '#fdf4ff', color: '#7c3aed', padding: '3px 10px', borderRadius: '6px', fontSize: '12px', fontWeight: '600' },

  badgeGreen: { background: '#f0fdf4', color: '#16a34a', padding: '3px 10px', borderRadius: '6px', fontSize: '12px', fontWeight: '600' },

  badgeGray: { background: '#f8fafc', color: '#94a3b8', padding: '3px 10px', borderRadius: '6px', fontSize: '12px', fontWeight: '600' },

  loanAmount: { fontSize: '16px', fontWeight: '800', color: '#f97316' },

  loanStatusBadge: { padding: '3px 10px', borderRadius: '6px', fontSize: '12px', fontWeight: '600' },
  
};

export default ShgDetail;