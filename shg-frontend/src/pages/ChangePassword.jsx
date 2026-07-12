import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Key, Eye, EyeOff } from 'lucide-react';
import API from '../services/api';
import { logout, getUser } from '../utils/auth';

const ChangePassword = () => {
  const navigate = useNavigate();
  const user = getUser();

  const [form, setForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [apiError, setApiError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const toggleShow = (field) => {
    setShowPasswords(prev => ({ ...prev, [field]: !prev[field] }));
  };

  const validate = () => {
    const newErrors = {};
    if (!form.currentPassword)
      newErrors.currentPassword = 'Current password is required';

    if (!form.newPassword)
      newErrors.newPassword = 'New password is required';

    if (form.newPassword.length < 8)
      newErrors.newPassword = 'Password must be at least 8 characters';

    if (form.newPassword === form.currentPassword)
      newErrors.newPassword = 'New password must be different from current password';

    if (!form.confirmPassword)
      newErrors.confirmPassword = 'Please confirm your new password';

    if (form.newPassword !== form.confirmPassword)
      newErrors.confirmPassword = 'Passwords do not match';

    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');
    setSuccessMsg('');

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    try {
      await API.post('/auth/change-password', {
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
      });

      setSuccessMsg('Password changed successfully! You will be logged out in 3 seconds.');
      setForm({ currentPassword: '', newPassword: '', confirmPassword: '' });

      // Logout after 3 seconds for security
      setTimeout(() => {
        logout();
      }, 3000);

    } catch (err) {
      setApiError(err.response?.data?.message || 'Failed to change password. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={styles.container}>

      <div style={styles.pageHeader}>
        <h2 style={styles.pageTitle}>Change Password</h2>
        <p style={styles.pageSubtitle}>
          Update your account password for security
        </p>
      </div>

      <div style={styles.formWrapper}>

        {/* User Info Card */}
        <div style={styles.userCard}>
          <div style={styles.userAvatar}>
            {user?.fullName?.charAt(0) || 'U'}
          </div>
          <div>
            <div style={styles.userName}>{user?.fullName}</div>
            <div style={styles.userRole}>
              {user?.role}{user?.taluka ? ` — ${user.taluka}` : ''}
            </div>
          </div>
        </div>

        {/* Success Message */}
        {successMsg && (
          <div style={styles.successBox}>
            ✓ {successMsg}
          </div>
        )}

        {/* Error Message */}
        {apiError && (
          <div style={styles.errorBox}>
            ⚠️ {apiError}
          </div>
        )}

        {/* Form */}
        {!successMsg && (
          <form onSubmit={handleSubmit} style={styles.form}>

            {/* Current Password */}
            <div style={styles.fieldGroup}>
              <label style={styles.label}>
                Current Password <span style={{ color: '#dc2626' }}>*</span>
              </label>
              <div style={styles.inputWrapper}>
                <input
                  type={showPasswords.current ? 'text' : 'password'}
                  name="currentPassword"
                  style={{
                    ...styles.input,
                    borderColor: errors.currentPassword ? '#fca5a5' : '#d1d5db'
                  }}
                  value={form.currentPassword}
                  onChange={handleChange}
                  placeholder="Enter your current password"
                />
                <button
                  type="button"
                  style={styles.eyeBtn}
                  onClick={() => toggleShow('current')}
                >
                  {showPasswords.current ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.currentPassword && (
                <p style={styles.errorText}>{errors.currentPassword}</p>
              )}
            </div>

            <div style={styles.divider} />

            {/* New Password */}
            <div style={styles.fieldGroup}>
              <label style={styles.label}>
                New Password <span style={{ color: '#dc2626' }}>*</span>
              </label>
              <div style={styles.inputWrapper}>
                <input
                  type={showPasswords.new ? 'text' : 'password'}
                  name="newPassword"
                  style={{
                    ...styles.input,
                    borderColor: errors.newPassword ? '#fca5a5' : '#d1d5db'
                  }}
                  value={form.newPassword}
                  onChange={handleChange}
                  placeholder="Minimum 8 characters"
                />
                <button
                  type="button"
                  style={styles.eyeBtn}
                  onClick={() => toggleShow('new')}
                >
                  {showPasswords.new ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.newPassword && (
                <p style={styles.errorText}>{errors.newPassword}</p>
              )}

              {/* Password strength indicator */}
              {form.newPassword && (
                <div style={styles.strengthBar}>
                  <div style={{
                    ...styles.strengthFill,
                    width: form.newPassword.length >= 12 ? '100%'
                      : form.newPassword.length >= 10 ? '66%'
                        : form.newPassword.length >= 8 ? '33%' : '10%',
                    background: form.newPassword.length >= 12 ? '#16a34a'
                      : form.newPassword.length >= 10 ? '#f97316'
                        : form.newPassword.length >= 8 ? '#eab308' : '#dc2626',
                  }} />
                  <span style={styles.strengthLabel}>
                    {form.newPassword.length >= 12 ? 'Strong'
                      : form.newPassword.length >= 10 ? 'Good'
                        : form.newPassword.length >= 8 ? 'Fair' : 'Too short'}
                  </span>
                </div>
              )}
            </div>

            {/* Confirm Password */}
            <div style={styles.fieldGroup}>
              <label style={styles.label}>
                Confirm New Password <span style={{ color: '#dc2626' }}>*</span>
              </label>
              <div style={styles.inputWrapper}>
                <input
                  type={showPasswords.confirm ? 'text' : 'password'}
                  name="confirmPassword"
                  style={{
                    ...styles.input,
                    borderColor: errors.confirmPassword ? '#fca5a5'
                      : form.confirmPassword && form.newPassword === form.confirmPassword
                        ? '#86efac' : '#d1d5db'
                  }}
                  value={form.confirmPassword}
                  onChange={handleChange}
                  placeholder="Re-enter your new password"
                />
                <button
                  type="button"
                  style={styles.eyeBtn}
                  onClick={() => toggleShow('confirm')}
                >
                  {showPasswords.confirm ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.confirmPassword && (
                <p style={styles.errorText}>{errors.confirmPassword}</p>
              )}
              {form.confirmPassword && form.newPassword === form.confirmPassword && (
                <p style={styles.matchText}>✓ Passwords match</p>
              )}
            </div>

            {/* Security Note */}
            <div style={styles.securityNote}>
              🔒 After changing your password you will be automatically logged out for security.
            </div>

            {/* Buttons */}
            <div style={styles.btnRow}>
              <button
                type="button"
                style={styles.cancelBtn}
                onClick={() => navigate('/')}
              >
                Cancel
              </button>
              <button
                type="submit"
                style={{
                  ...styles.submitBtn,
                  opacity: submitting ? 0.7 : 1,
                  cursor: submitting ? 'not-allowed' : 'pointer',
                }}
                disabled={submitting}
              >
                <Key size={16} />
                {submitting ? 'Updating...' : 'Update Password'}
              </button>
            </div>

          </form>
        )}

      </div>
    </div>
  );
};

const styles = {
  container: { display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '700px', margin: '0 auto', width: '100%' },

  pageHeader: {},

  pageTitle: { fontSize: '22px', fontWeight: '700', color: '#1e293b' },

  pageSubtitle: { fontSize: '13px', color: '#64748b', marginTop: '4px' },

  formWrapper: { background: 'white', borderRadius: '16px', padding: '28px', boxShadow: '0 1px 3px rgba(0,0,0,0.06)', display: 'flex', flexDirection: 'column', gap: '20px' },

  userCard: { display: 'flex', alignItems: 'center', gap: '12px', padding: '14px 16px', background: '#f8fafc', borderRadius: '10px', border: '1px solid #e2e8f0' },

  userAvatar: { width: '40px', height: '40px', borderRadius: '50%', background: '#1e3a5f', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '700', fontSize: '16px', flexShrink: 0 },

  userName: { fontSize: '14px', fontWeight: '600', color: '#1e293b' },

  userRole: { fontSize: '12px', color: '#64748b', marginTop: '2px' },

  successBox: { background: '#f0fdf4', border: '1px solid #bbf7d0', color: '#16a34a', padding: '14px 16px', borderRadius: '8px', fontSize: '14px', fontWeight: '500' },

  errorBox: { background: '#fef2f2', border: '1px solid #fecaca', color: '#dc2626', padding: '14px 16px', borderRadius: '8px', fontSize: '13px' },

  form: { display: 'flex', flexDirection: 'column', gap: '20px' },

  fieldGroup: { display: 'flex', flexDirection: 'column', gap: '6px' },

  label: { fontSize: '13px', fontWeight: '600', color: '#374151' },

  inputWrapper: { position: 'relative', display: 'flex', alignItems: 'center' },

  input: { width: '100%', padding: '11px 40px 11px 14px', border: '1px solid #d1d5db', borderRadius: '8px', fontSize: '14px', outline: 'none', boxSizing: 'border-box', color: '#1e293b' },

  eyeBtn: { position: 'absolute', right: '12px', background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', display: 'flex', alignItems: 'center' },

  errorText: { fontSize: '12px', color: '#dc2626', marginTop: '2px' },

  matchText: { fontSize: '12px', color: '#16a34a', marginTop: '2px', fontWeight: '500' },

  strengthBar: { display: 'flex', alignItems: 'center', gap: '8px', marginTop: '6px' },

  strengthFill: { height: '4px', borderRadius: '2px', transition: 'all 0.3s', flex: 1 },

  strengthLabel: { fontSize: '11px', color: '#64748b', minWidth: '50px' },

  divider: { borderTop: '1px solid #f1f5f9' },

  securityNote: { background: '#fffbeb', border: '1px solid #fde68a', color: '#92400e', padding: '12px 14px', borderRadius: '8px', fontSize: '12px' },

  btnRow: { display: 'flex', justifyContent: 'flex-end', gap: '10px' },

  cancelBtn: { padding: '10px 20px', background: 'white', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '14px', color: '#475569', fontWeight: '600', cursor: 'pointer' },

  submitBtn: { display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px', background: '#1e3a5f', color: 'white', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: '600' },
};

export default ChangePassword;