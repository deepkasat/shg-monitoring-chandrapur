import { useState, useEffect } from 'react';
import { UserPlus, Key, Power, Search } from 'lucide-react';
import API from '../services/api';
import { useMaster } from '../hooks/useMaster';

const UserManagement = () => {
  const { talukas } = useMaster();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showResetModal, setShowResetModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  const [createForm, setCreateForm] = useState({
    username: '', password: '', role: 'Officer', taluka: '', fullName: '', email: '',
  });
  const [resetPassword, setResetPassword] = useState('');
  const [confirmResetPassword, setConfirmResetPassword] = useState('');

  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await API.get('/auth/users');
      setUsers(res.data);
    } catch (err) {
      setError('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const showSuccess = (msg) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  const handleCreateChange = (e) => {
    const { name, value } = e.target;
    setCreateForm(prev => ({ ...prev, [name]: value }));
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (createForm.role === 'Officer' && !createForm.taluka) {
      setError('Taluka is required for Officer role');
      return;
    }

    setSubmitting(true);
    try {
      await API.post('/auth/users', createForm);
      showSuccess(`Account created for ${createForm.username}`);
      setShowCreateModal(false);
      setCreateForm({ username: '', password: '', role: 'Officer', taluka: '', fullName: '', email: '' });
      fetchUsers();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create user');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggle = async (user) => {
    if (user.role === 'Admin') return;
    const action = user.isActive ? 'deactivate' : 'activate';
    if (!window.confirm(`Are you sure you want to ${action} "${user.username}"?`)) return;

    try {
      await API.put(`/auth/users/${user.id}/toggle`);
      showSuccess(`${user.username} ${action}d successfully`);
      fetchUsers();
    } catch (err) {
      setError(err.response?.data?.message || `Failed to ${action} user`);
    }
  };

  const handleResetClick = (user) => {
    setSelectedUser(user);
    setResetPassword('');
    setConfirmResetPassword('');
    setShowResetModal(false);
    setError('');
    setShowResetModal(true);
  };

  const handleResetSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (resetPassword.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }

    if(resetPassword !== confirmResetPassword) {
     setError('Passwords do not match');
     return;
    }

    setSubmitting(true);
    try {
      await API.put(`/auth/users/${selectedUser.id}/reset-password`, {
        newPassword: resetPassword
      });
      showSuccess(`Password reset for ${selectedUser.username}`);
      setShowResetModal(false);
      setResetPassword('');
      setConfirmResetPassword('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reset password');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredUsers = users.filter(u =>
    u.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.taluka?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div style={styles.container}>

      {/* Header */}
      <div style={styles.pageHeader}>
        <div>
          <h2 style={styles.pageTitle}>User Management</h2>
          <p style={styles.pageSubtitle}>
            Manage Officer and Admin accounts ({users.length} total users)
          </p>
        </div>
        <button style={styles.btnPrimary} onClick={() => setShowCreateModal(true)}>
          <UserPlus size={16} />
          Add New User
        </button>
      </div>

      {/* Messages */}
      {successMsg && <div style={styles.successMsg}>✓ {successMsg}</div>}
      {error && <div style={styles.errorMsg}>⚠ {error}</div>}

      {/* Search */}
      <div style={styles.searchBox}>
        <Search size={16} style={styles.searchIcon} />
        <input
          type="text"
          placeholder="Search by username, name, or taluka..."
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          style={styles.searchInput}
        />
      </div>

      {/* Users Table */}
      <div style={styles.tableCard}>
        {loading ? (
          <div style={styles.loadingBox}>Loading users...</div>
        ) : (
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Username</th>
                <th style={styles.th}>Full Name</th>
                <th style={styles.th}>Role</th>
                <th style={styles.th}>Taluka</th>
                <th style={styles.th}>Email</th>
                <th style={styles.th}>Status</th>
                <th style={styles.th}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((u, i) => (
                <tr key={u.id} style={i % 2 === 0 ? styles.trEven : styles.trOdd}>
                  <td style={styles.td}>
                    <strong>{u.username}</strong>
                  </td>
                  <td style={styles.td}>{u.fullName}</td>
                  <td style={styles.td}>
                    <span style={u.role === 'Admin' ? styles.roleBadgeAdmin : styles.roleBadgeOfficer}>
                      {u.role}
                    </span>
                  </td>
                  <td style={styles.td}>{u.taluka || '—'}</td>
                  <td style={styles.td}>{u.email || '—'}</td>
                  <td style={styles.td}>
                    <span style={u.isActive ? styles.statusActive : styles.statusInactive}>
                      {u.isActive ? '● Active' : '● Inactive'}
                    </span>
                  </td>
                  <td style={styles.td}>
                    <div style={styles.actionBtns}>
                      <button
                        style={styles.btnIcon}
                        onClick={() => handleResetClick(u)}
                        title="Reset Password"
                      >
                        <Key size={14} />
                      </button>
                      {u.role !== 'Admin' && (
                        <button
                          style={{
                            ...styles.btnIcon,
                            background: u.isActive ? '#fef2f2' : '#f0fdf4',
                            color: u.isActive ? '#dc2626' : '#16a34a',
                          }}
                          onClick={() => handleToggle(u)}
                          title={u.isActive ? 'Deactivate' : 'Activate'}
                        >
                          <Power size={14} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Create User Modal */}
      {showCreateModal && (
        <div style={styles.modalOverlay} onClick={() => setShowCreateModal(false)}>
          <div style={styles.modal} onClick={e => e.stopPropagation()}>
            <h3 style={styles.modalTitle}>Create New User Account</h3>

            <form onSubmit={handleCreateSubmit} style={styles.modalForm}>

              <div style={styles.formField}>
                <label style={styles.label}>Full Name</label>
                <input
                  name="fullName"
                  style={styles.input}
                  value={createForm.fullName}
                  onChange={handleCreateChange}
                  required
                />
              </div>

              <div style={styles.formField}>
                <label style={styles.label}>Username</label>
                <input
                  name="username"
                  style={styles.input}
                  value={createForm.username}
                  onChange={handleCreateChange}
                  required
                />
              </div>

              <div style={styles.formField}>
                <label style={styles.label}>Email</label>
                <input
                  name="email"
                  type="email"
                  style={styles.input}
                  value={createForm.email}
                  onChange={handleCreateChange}
                />
              </div>

              <div style={styles.formField}>
                <label style={styles.label}>Password</label>
                <input
                  name="password"
                  type="password"
                  style={styles.input}
                  value={createForm.password}
                  onChange={handleCreateChange}
                  required
                  minLength={8}
                />
              </div>

              <div style={styles.formField}>
                <label style={styles.label}>Role</label>
                <select
                  name="role"
                  style={styles.input}
                  value={createForm.role}
                  onChange={handleCreateChange}
                >
                  <option value="Officer">Officer</option>
                  <option value="Admin">Admin</option>
                </select>
              </div>

              {createForm.role === 'Officer' && (
                <div style={styles.formField}>
                  <label style={styles.label}>Taluka</label>
                  <select
                    name="taluka"
                    style={styles.input}
                    value={createForm.taluka}
                    onChange={handleCreateChange}
                    required
                  >
                    <option value="">Select Taluka</option>
                    {talukas.map(t => (
                      <option key={t.id} value={t.name}>{t.name}</option>
                    ))}
                  </select>
                </div>
              )}

              <div style={styles.modalBtns}>
                <button
                  type="button"
                  style={styles.cancelBtn}
                  onClick={() => setShowCreateModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{ ...styles.submitBtn, opacity: submitting ? 0.7 : 1 }}
                  disabled={submitting}
                >
                  {submitting ? 'Creating...' : 'Create User'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* Reset Password Modal */}
      {showResetModal && selectedUser && (
        <div style={styles.modalOverlay} onClick={() => setShowResetModal(false)}>
          <div style={styles.modal} onClick={e => e.stopPropagation()}>
            <h3 style={styles.modalTitle}>
              Reset Password — {selectedUser.username}
            </h3>

            <form onSubmit={handleResetSubmit} style={styles.modalForm}>
              <div style={styles.formField}>
                <label style={styles.label}>New Password</label>
                <input
                  type="password"
                  style={styles.input}
                  value={resetPassword}
                  onChange={e => setResetPassword(e.target.value)}
                  required
                  minLength={8}
                  autoFocus
                />
              </div>

              <div style={styles.formField}>
               <label style={styles.label}>Confirm New Password</label>
               <input 
                type="password"
                style={styles.input}
                value={confirmResetPassword}
                onChange={e => setConfirmResetPassword(e.target.value)}
                placeholder="Re-enter new password"
                required
               />
              </div>

              <div style={styles.modalBtns}>
                <button
                  type="button"
                  style={styles.cancelBtn}
                  onClick={() => setShowResetModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{ ...styles.submitBtn, opacity: submitting ? 0.7 : 1 }}
                  disabled={submitting}
                >
                  {submitting ? 'Resetting...' : 'Reset Password'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

const styles = {
  container: { display: 'flex', flexDirection: 'column', gap: '20px' },
  pageHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px' },
  pageTitle: { fontSize: '22px', fontWeight: '700', color: '#1e293b' },
  pageSubtitle: { fontSize: '13px', color: '#64748b', marginTop: '4px' },
  btnPrimary: { display: 'flex', alignItems: 'center', gap: '6px', padding: '9px 16px', background: '#1e3a5f', color: 'white', border: 'none', borderRadius: '8px', fontSize: '13px', fontWeight: '600', cursor: 'pointer' },
  successMsg: { background: '#f0fdf4', border: '1px solid #bbf7d0', color: '#16a34a', padding: '12px 16px', borderRadius: '8px', fontSize: '13px' },
  errorMsg: { background: '#fef2f2', border: '1px solid #fecaca', color: '#dc2626', padding: '12px 16px', borderRadius: '8px', fontSize: '13px' },
  searchBox: { position: 'relative', maxWidth: '400px' },
  searchIcon: { position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' },
  searchInput: { width: '100%', padding: '9px 12px 9px 36px', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '13px', outline: 'none', boxSizing: 'border-box' },
  tableCard: { background: 'white', borderRadius: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.06)', overflow: 'hidden' },
  loadingBox: { padding: '40px', textAlign: 'center', color: '#64748b' },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { padding: '12px 16px', background: '#1e3a5f', color: 'white', textAlign: 'left', fontSize: '12px', fontWeight: '700' },
  trEven: { background: 'white' },
  trOdd: { background: '#f8fafc' },
  td: { padding: '12px 16px', fontSize: '13px', color: '#374151', borderBottom: '1px solid #f1f5f9' },
  roleBadgeAdmin: { background: '#fef3c7', color: '#92400e', padding: '3px 10px', borderRadius: '4px', fontSize: '11px', fontWeight: '700' },
  roleBadgeOfficer: { background: '#eff6ff', color: '#1d4ed8', padding: '3px 10px', borderRadius: '4px', fontSize: '11px', fontWeight: '700' },
  statusActive: { color: '#16a34a', fontSize: '12px', fontWeight: '600' },
  statusInactive: { color: '#dc2626', fontSize: '12px', fontWeight: '600' },
  actionBtns: { display: 'flex', gap: '6px' },
  btnIcon: { padding: '6px 8px', background: '#eff6ff', color: '#2563eb', border: 'none', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center' },
  modalOverlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200 },
  modal: { background: 'white', borderRadius: '16px', padding: '28px', width: '90%', maxWidth: '420px', maxHeight: '90vh', overflowY: 'auto' },
  modalTitle: { fontSize: '18px', fontWeight: '700', color: '#1e293b', marginBottom: '20px' },
  modalForm: { display: 'flex', flexDirection: 'column', gap: '14px' },
  formField: { display: 'flex', flexDirection: 'column', gap: '6px' },
  label: { fontSize: '13px', fontWeight: '600', color: '#374151' },
  input: { padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '8px', fontSize: '13px', outline: 'none', boxSizing: 'border-box' },
  modalBtns: { display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '8px' },
  cancelBtn: { padding: '9px 18px', background: 'white', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '13px', color: '#475569', fontWeight: '600', cursor: 'pointer' },
  submitBtn: { padding: '9px 18px', background: '#1e3a5f', color: 'white', border: 'none', borderRadius: '8px', fontSize: '13px', fontWeight: '600', cursor: 'pointer' },
};

export default UserManagement;