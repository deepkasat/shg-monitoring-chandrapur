import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';
import API from '../services/api';
import { getUserRole, getUserTaluka } from '../utils/auth';
import { useMaster } from '../hooks/useMaster';
import { GRADES, LOAN_STATUSES } from '../utils/constants';

const INITIAL_FORM = {
  name: '',
  taluka: '',
  village: '',
  address: '',
  contactPerson: '',
  contactPhone: '',
  members: '',
  yearFormed: '',
  activity: '',
  bankLinked: false,
  bankName: '',
  accountNumber: '',
  loanAmount: 0,
  loanStatus: 'None',
  grade: 'Ungraded',
};

const AddShg = () => {
  const navigate = useNavigate();
  const role = getUserRole();
  const userTaluka = getUserTaluka();
  const { talukas, activities, banks, loading: masterLoading } = useMaster();

  const [form, setForm] = useState({
    ...INITIAL_FORM,
    taluka: role === 'Officer' ? userTaluka || '' : '',
  });

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState('');

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    // Clear error on change
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
    // Reset bank fields if bank linked unchecked
    if (name === 'bankLinked' && !checked) {
      setForm(prev => ({
        ...prev,
        bankLinked: false,
        bankName: '',
        accountNumber: '',
        loanAmount: 0,
        loanStatus: 'None',
      }));
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!form.name.trim()) 
     newErrors.name = 'SHG name is required';

    if (!form.taluka) 
     newErrors.taluka = 'Taluka is required';

    if (!form.village.trim()) 
     newErrors.village = 'Village is required';

    if (!form.contactPerson.trim()) 
     newErrors.contactPerson = 'Contact person is required';

    if (!form.contactPhone.trim()) 
     newErrors.contactPhone = 'Contact phone is required';    
    if (form.contactPhone && !/^[6-9]\d{9}$/.test(form.contactPhone))
      newErrors.contactPhone = 'Enter valid 10-digit mobile number';

    if (!form.members || form.members < 1)
      newErrors.members = 'Members must be at least 1';

    if (!form.yearFormed || form.yearFormed < 1990 || form.yearFormed > new Date().getFullYear())
      newErrors.yearFormed = `Year must be between 1990 and ${new Date().getFullYear()}`;

    if (!form.activity) 
     newErrors.activity = 'Activity is required';

    if (form.bankLinked && !form.bankName)
      newErrors.bankName = 'Bank name is required when bank linked';

    if (form.bankLinked && form.loanAmount < 0)
      newErrors.loanAmount = 'Loan amount cannot be negative';

    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      // Scroll to top to see errors
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        ...form,
        members: parseInt(form.members),
        yearFormed: parseInt(form.yearFormed),
        loanAmount: parseFloat(form.loanAmount) || 0,
      };

      const res = await API.post('/shg', payload);
      navigate(`/shgs/${res.data.id}`);
    } catch (err) {
      setApiError(err.response?.data?.message || 'Failed to add SHG. Please try again.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSubmitting(false);
    }
  };

  if (masterLoading) return (
    <div style={styles.centered}>
      <p style={{ color: '#64748b' }}>Loading form data...</p>
    </div>
  );

  return (
    <div style={styles.container}>

      {/* Top Bar */}
      <div style={styles.topBar}>
        <button style={styles.backBtn} onClick={() => navigate('/shgs')}>
          <ArrowLeft size={16} />
          Back to SHG List
        </button>
      </div>

      {/* Form Card */}
      <div style={styles.formCard}>

        <div style={styles.formHeader}>
          <h2 style={styles.formTitle}>Add New SHG</h2>
          <p style={styles.formSubtitle}>
            Fill in all required fields marked with *
          </p>
        </div>

        {apiError && (
          <div style={styles.apiError}>⚠️ {apiError}</div>
        )}

        <form onSubmit={handleSubmit}>

          {/* Section 1 — Basic Information */}
          <div style={styles.section}>
            <h3 style={styles.sectionTitle}>📋 Basic Information</h3>
            <div style={styles.grid2}>

              <FormField
                label="SHG Name"
                required
                error={errors.name}
              >
                <input
                  name="name"
                  style={fieldStyle(errors.name)}
                  placeholder="Enter SHG name"
                  value={form.name}
                  onChange={handleChange}
                />
              </FormField>

              <FormField
                label="Taluka"
                required
                error={errors.taluka}
              >
                {role === 'Officer' ? (
                  <input
                    style={{ ...fieldStyle(), background: '#f8fafc', color: '#64748b' }}
                    value={userTaluka || ''}
                    disabled
                  />
                ) : (
                  <select
                    name="taluka"
                    style={fieldStyle(errors.taluka)}
                    value={form.taluka}
                    onChange={handleChange}
                  >
                    <option value="">Select Taluka</option>
                    {talukas.map(t => (
                      <option key={t.id} value={t.name}>{t.name}</option>
                    ))}
                  </select>
                )}
              </FormField>

              <FormField
                label="Village"
                required
                error={errors.village}
              >
                <input
                  name="village"
                  style={fieldStyle(errors.village)}
                  placeholder="Enter village name"
                  value={form.village}
                  onChange={handleChange}
                />
              </FormField>

              <FormField
                label="Year Formed"
                required
                error={errors.yearFormed}
              >
                <input
                  name="yearFormed"
                  type="number"
                  style={fieldStyle(errors.yearFormed)}
                  placeholder="e.g. 2015"
                  value={form.yearFormed}
                  onChange={handleChange}
                  min="1990"
                  max={new Date().getFullYear()}
                />
              </FormField>

              <FormField
                label="Address"
                error={errors.address}
                fullWidth
              >
                <textarea
                  name="address"
                  style={{ ...fieldStyle(errors.address), resize: 'vertical', minHeight: '80px' }}
                  placeholder="Enter full address"
                  value={form.address}
                  onChange={handleChange}
                />
              </FormField>

            </div>
          </div>

          {/* Section 2 — Contact Information */}
          <div style={styles.section}>
            <h3 style={styles.sectionTitle}>📞 Contact Information</h3>
            <div style={styles.grid2}>

              <FormField
                label="Contact Person"
                required
                error={errors.contactPerson}
              >
                <input
                  name="contactPerson"
                  style={fieldStyle(errors.contactPerson)}
                  placeholder="Name of president/contact"
                  value={form.contactPerson}
                  onChange={handleChange}
                />
              </FormField>

              <FormField
                label="Contact Phone"
                required
                error={errors.contactPhone}
              >
                <input
                  name="contactPhone"
                  type="tel"
                  style={fieldStyle(errors.contactPhone)}
                  placeholder="10-digit mobile number"
                  value={form.contactPhone}
                  onChange={handleChange}
                  maxLength={10}
                />
              </FormField>

            </div>
          </div>

          {/* Section 3 — Members & Activity */}
          <div style={styles.section}>
            <h3 style={styles.sectionTitle}>👥 Members & Activity</h3>
            <div style={styles.grid2}>

              <FormField
                label="Number of Members"
                required
                error={errors.members}
              >
                <input
                  name="members"
                  type="number"
                  style={fieldStyle(errors.members)}
                  placeholder="Total women members"
                  value={form.members}
                  onChange={handleChange}
                  min="1"
                />
              </FormField>

              <FormField
                label="Primary Activity"
                required
                error={errors.activity}
              >
                <select
                  name="activity"
                  style={fieldStyle(errors.activity)}
                  value={form.activity}
                  onChange={handleChange}
                >
                  <option value="">Select Activity</option>
                  {activities.map(a => (
                    <option key={a.id} value={a.name}>{a.name}</option>
                  ))}
                </select>
              </FormField>

              <FormField label="Grade" error={errors.grade}>
                <select
                  name="grade"
                  style={fieldStyle()}
                  value={form.grade}
                  onChange={handleChange}
                >
                  {GRADES.map(g => (
                    <option key={g} value={g}>{g}</option>
                  ))}
                </select>
              </FormField>

            </div>
          </div>

          {/* Section 4 — Financial Information */}
          <div style={styles.section}>
            <h3 style={styles.sectionTitle}>🏦 Financial Information</h3>

            {/* Bank Linked Checkbox */}
            <div style={styles.checkboxRow}>
              <input
                type="checkbox"
                name="bankLinked"
                id="bankLinked"
                checked={form.bankLinked}
                onChange={handleChange}
                style={styles.checkbox}
              />
              <label htmlFor="bankLinked" style={styles.checkboxLabel}>
                This SHG is linked to a bank account
              </label>
            </div>

            {form.bankLinked && (
              <div style={{ ...styles.grid2, marginTop: '16px' }}>

                <FormField
                  label="Bank Name"
                  required
                  error={errors.bankName}
                >
                  <select
                    name="bankName"
                    style={fieldStyle(errors.bankName)}
                    value={form.bankName}
                    onChange={handleChange}
                  >
                    <option value="">Select Bank</option>
                    {banks.map(b => (
                      <option key={b.id} value={b.name}>{b.name}</option>
                    ))}
                  </select>
                </FormField>

                <FormField
                  label="Account Number"
                  error={errors.accountNumber}
                >
                  <input
                    name="accountNumber"
                    style={fieldStyle(errors.accountNumber)}
                    placeholder="Bank account number"
                    value={form.accountNumber}
                    onChange={handleChange}
                  />
                </FormField>

                <FormField
                  label="Loan Amount (₹)"
                  error={errors.loanAmount}
                >
                  <input
                    name="loanAmount"
                    type="number"
                    style={fieldStyle(errors.loanAmount)}
                    placeholder="Total loan sanctioned"
                    value={form.loanAmount}
                    onChange={handleChange}
                    min="0"
                  />
                </FormField>

                <FormField
                  label="Loan Status"
                  error={errors.loanStatus}
                >
                  <select
                    name="loanStatus"
                    style={fieldStyle()}
                    value={form.loanStatus}
                    onChange={handleChange}
                  >
                    {LOAN_STATUSES.map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </FormField>

              </div>
            )}
          </div>

          {/* Submit Buttons */}
          <div style={styles.submitRow}>
            <button
              type="button"
              style={styles.cancelBtn}
              onClick={() => navigate('/shgs')}
              disabled={submitting}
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
              <Save size={16} />
              {submitting ? 'Saving...' : 'Save SHG'}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};

// Reusable form field wrapper
const FormField = ({ label, required, error, children, fullWidth }) => (
  <div style={{ gridColumn: fullWidth ? '1 / -1' : 'auto' }}>
    <label style={labelStyle}>
      {label}
      {required && <span style={{ color: '#dc2626' }}> *</span>}
    </label>
    {children}
    {error && <p style={errorStyle}>{error}</p>}
  </div>
);

const labelStyle = {
  display: 'block',
  fontSize: '13px',
  fontWeight: '600',
  color: '#374151',
  marginBottom: '6px',
};

const errorStyle = {
  fontSize: '12px',
  color: '#dc2626',
  marginTop: '4px',
};

const fieldStyle = (error) => ({
  width: '100%',
  padding: '10px 12px',
  border: `1px solid ${error ? '#fca5a5' : '#d1d5db'}`,
  borderRadius: '8px',
  fontSize: '13px',
  background: error ? '#fff5f5' : 'white',
  outline: 'none',
  boxSizing: 'border-box',
  color: '#1e293b',
});

const styles = {
  container: { display: 'flex', flexDirection: 'column', gap: '20px' },

  centered: { display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '300px' },

  topBar: { display: 'flex', alignItems: 'center' },

  backBtn: { display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 14px', background: 'white', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '13px', color: '#475569', fontWeight: '500', cursor: 'pointer' },

  formCard: { background: 'white', borderRadius: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.06)', overflow: 'hidden' },

  formHeader: { padding: '24px 28px', borderBottom: '1px solid #f1f5f9', background: 'linear-gradient(135deg, #1e3a5f, #1d4ed8)' },

  formTitle: { fontSize: '20px', fontWeight: '700', color: 'white' },

  formSubtitle: { fontSize: '13px', color: '#bfdbfe', marginTop: '4px' },

  apiError: { margin: '20px 28px 0', background: '#fef2f2', border: '1px solid #fecaca', color: '#dc2626', padding: '12px 16px', borderRadius: '8px', fontSize: '13px' },

  section: { padding: '24px 28px', borderBottom: '1px solid #f8fafc' },

  sectionTitle: { fontSize: '15px', fontWeight: '700', color: '#1e3a5f', marginBottom: '20px', paddingBottom: '10px', borderBottom: '2px solid #eff6ff' },

  grid2: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '20px' },

  checkboxRow: { display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 16px', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' },

  checkbox: { width: '18px', height: '18px', cursor: 'pointer' },

  checkboxLabel: { fontSize: '14px', fontWeight: '500', color: '#374151', cursor: 'pointer' },

  submitRow: { display: 'flex', justifyContent: 'flex-end', gap: '12px', padding: '20px 28px' },

  cancelBtn: { padding: '10px 20px', background: 'white', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '14px', color: '#475569', fontWeight: '600', cursor: 'pointer' },

  submitBtn: { display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 24px', background: '#1e3a5f', color: 'white', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: '600' },
  
};

export default AddShg;