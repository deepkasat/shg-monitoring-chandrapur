import { useState, useEffect } from 'react';
import { Plus, Power, Trash2 } from 'lucide-react';
import API from '../services/api';

const TABS = ['Talukas', 'Activities', 'Banks'];

const MasterData = () => {
  const [activeTab, setActiveTab] = useState('Talukas');
  const [talukas, setTalukas] = useState([]);
  const [activities, setActivities] = useState([]);
  const [banks, setBanks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [successMsg, setSuccessMsg] = useState('');
  const [error, setError] = useState('');

  // Add forms
  const [newTaluka, setNewTaluka] = useState('');
  const [newActivity, setNewActivity] = useState({ name: '', description: '' });
  const [newBank, setNewBank] = useState({ name: '', branchName: '' });

  // Show add form toggles
  const [showAddTaluka, setShowAddTaluka] = useState(false);
  const [showAddActivity, setShowAddActivity] = useState(false);
  const [showAddBank, setShowAddBank] = useState(false);

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [t, a, b] = await Promise.all([
        API.get('/master/talukas/all').catch(() => API.get('/master/talukas')),
        API.get('/master/activities/all').catch(() => API.get('/master/activities')),
        API.get('/master/banks/all'),
      ]);
      setTalukas(t.data);
      setActivities(a.data);
      setBanks(b.data);
    } catch (err) {
      setError('Failed to load master data');
    } finally {
      setLoading(false);
    }
  };

  const showSuccess = (msg) => {
    setSuccessMsg(msg);
    setError('');
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  const showError = (msg) => {
    setError(msg);
    setTimeout(() => setError(''), 3000);
  };

  // ── Taluka handlers ──
  const handleAddTaluka = async (e) => {
    e.preventDefault();
    if (!newTaluka.trim()) return;
    try {
      await API.post('/master/talukas', { name: newTaluka.trim(), isActive: true });
      showSuccess(`Taluka "${newTaluka}" added successfully`);
      setNewTaluka('');
      setShowAddTaluka(false);
      fetchAll();
    } catch (err) {
      showError(err.response?.data?.message || 'Failed to add taluka');
    }
  };

  const handleToggleTaluka = async (taluka) => {
    try {
      await API.put(`/master/talukas/${taluka.id}/toggle`);
      showSuccess(`Taluka "${taluka.name}" ${taluka.isActive ? 'deactivated' : 'activated'}`);
      fetchAll();
    } catch (err) {
      showError('Failed to toggle taluka');
    }
  };

  // ── Activity handlers ──
  const handleAddActivity = async (e) => {
    e.preventDefault();
    if (!newActivity.name.trim()) return;
    try {
      await API.post('/master/activities', { ...newActivity, isActive: true });
      showSuccess(`Activity "${newActivity.name}" added successfully`);
      setNewActivity({ name: '', description: '' });
      setShowAddActivity(false);
      fetchAll();
    } catch (err) {
      showError(err.response?.data?.message || 'Failed to add activity');
    }
  };

  const handleToggleActivity = async (activity) => {
    try {
      await API.put(`/master/activities/${activity.id}/toggle`);
      showSuccess(`Activity "${activity.name}" ${activity.isActive ? 'deactivated' : 'activated'}`);
      fetchAll();
    } catch (err) {
      showError('Failed to toggle activity');
    }
  };

  // ── Bank handlers ──
  const handleAddBank = async (e) => {
    e.preventDefault();
    if (!newBank.name.trim()) return;
    try {
      await API.post('/master/banks', { ...newBank, isActive: true });
      showSuccess(`Bank "${newBank.name}" added successfully`);
      setNewBank({ name: '', branchName: '' });
      setShowAddBank(false);
      fetchAll();
    } catch (err) {
      showError(err.response?.data?.message || 'Failed to add bank');
    }
  };

  const handleToggleBank = async (bank) => {
    try {
      await API.put(`/master/banks/${bank.id}/toggle`);
      showSuccess(`Bank "${bank.name}" ${bank.isActive ? 'deactivated' : 'activated'}`);
      fetchAll();
    } catch (err) {
      showError('Failed to toggle bank');
    }
  };

  const handleDeleteBank = async (bank) => {
    if (!window.confirm(`Delete "${bank.name}"? This cannot be undone.`)) return;
    try {
      await API.delete(`/master/banks/${bank.id}`);
      showSuccess(`Bank "${bank.name}" deleted`);
      fetchAll();
    } catch (err) {
      showError('Failed to delete bank');
    }
  };

  return (
    <div style={styles.container}>

      {/* Header */}
      <div>
        <h2 style={styles.pageTitle}>Master Data</h2>
        <p style={styles.pageSubtitle}>
          Manage Talukas, Activities, and Banks used across the system
        </p>
      </div>

      {/* Messages */}
      {successMsg && <div style={styles.successMsg}>✓ {successMsg}</div>}
      {error && <div style={styles.errorMsg}>⚠ {error}</div>}

      {/* Tabs */}
      <div style={styles.tabBar}>
        {TABS.map(tab => (
          <button
            key={tab}
            style={{
              ...styles.tab,
              background: activeTab === tab ? '#1e3a5f' : 'white',
              color: activeTab === tab ? 'white' : '#475569',
              borderBottom: activeTab === tab ? '3px solid #f97316' : '3px solid transparent',
            }}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
            <span style={{
              ...styles.tabCount,
              background: activeTab === tab ? 'rgba(255,255,255,0.2)' : '#f1f5f9',
              color: activeTab === tab ? 'white' : '#64748b',
            }}>
              {tab === 'Talukas' ? talukas.length
                : tab === 'Activities' ? activities.length
                  : banks.length}
            </span>
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div style={styles.tabContent}>

        {/* ── TALUKAS TAB ── */}
        {activeTab === 'Talukas' && (
          <>
            <div style={styles.tabHeader}>
              <p style={styles.tabDesc}>
                Talukas are geographical divisions. Deactivated talukas won't appear in dropdowns.
              </p>
              <button
                style={styles.btnAdd}
                onClick={() => setShowAddTaluka(!showAddTaluka)}
              >
                <Plus size={15} />
                Add Taluka
              </button>
            </div>

            {showAddTaluka && (
              <form onSubmit={handleAddTaluka} style={styles.addForm}>
                <input
                  style={styles.addInput}
                  placeholder="Enter taluka name"
                  value={newTaluka}
                  onChange={e => setNewTaluka(e.target.value)}
                  autoFocus
                  required
                />
                <button type="submit" style={styles.btnSave}>Save</button>
                <button type="button" style={styles.btnCancel}
                  onClick={() => { setShowAddTaluka(false); setNewTaluka(''); }}>
                  Cancel
                </button>
              </form>
            )}

            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>#</th>
                  <th style={styles.th}>Taluka Name</th>
                  <th style={styles.th}>Status</th>
                  <th style={styles.th}>Action</th>
                </tr>
              </thead>
              <tbody>
                {talukas.map((t, i) => (
                  <tr key={t.id} style={i % 2 === 0 ? styles.trEven : styles.trOdd}>
                    <td style={styles.td}>{i + 1}</td>
                    <td style={{ ...styles.td, fontWeight: '600' }}>{t.name}</td>
                    <td style={styles.td}>
                      <span style={t.isActive ? styles.badgeActive : styles.badgeInactive}>
                        {t.isActive ? '● Active' : '● Inactive'}
                      </span>
                    </td>
                    <td style={styles.td}>
                      <button
                        style={{
                          ...styles.btnToggle,
                          background: t.isActive ? '#fef2f2' : '#f0fdf4',
                          color: t.isActive ? '#dc2626' : '#16a34a',
                        }}
                        onClick={() => handleToggleTaluka(t)}
                      >
                        <Power size={13} />
                        {t.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}

        {/* ── ACTIVITIES TAB ── */}
        {activeTab === 'Activities' && (
          <>
            <div style={styles.tabHeader}>
              <p style={styles.tabDesc}>
                Activities represent the primary work of each SHG. Deactivated activities won't appear in dropdowns.
              </p>
              <button
                style={styles.btnAdd}
                onClick={() => setShowAddActivity(!showAddActivity)}
              >
                <Plus size={15} />
                Add Activity
              </button>
            </div>

            {showAddActivity && (
              <form onSubmit={handleAddActivity} style={styles.addFormWide}>
                <input
                  style={styles.addInput}
                  placeholder="Activity name (e.g. Mushroom Cultivation)"
                  value={newActivity.name}
                  onChange={e => setNewActivity(prev => ({ ...prev, name: e.target.value }))}
                  autoFocus
                  required
                />
                <input
                  style={styles.addInput}
                  placeholder="Short description (optional)"
                  value={newActivity.description}
                  onChange={e => setNewActivity(prev => ({ ...prev, description: e.target.value }))}
                />
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button type="submit" style={styles.btnSave}>Save</button>
                  <button type="button" style={styles.btnCancel}
                    onClick={() => { setShowAddActivity(false); setNewActivity({ name: '', description: '' }); }}>
                    Cancel
                  </button>
                </div>
              </form>
            )}

            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>#</th>
                  <th style={styles.th}>Activity Name</th>
                  <th style={styles.th}>Description</th>
                  <th style={styles.th}>Status</th>
                  <th style={styles.th}>Action</th>
                </tr>
              </thead>
              <tbody>
                {activities.map((a, i) => (
                  <tr key={a.id} style={i % 2 === 0 ? styles.trEven : styles.trOdd}>
                    <td style={styles.td}>{i + 1}</td>
                    <td style={{ ...styles.td, fontWeight: '600' }}>{a.name}</td>
                    <td style={{ ...styles.td, color: '#64748b' }}>{a.description || '—'}</td>
                    <td style={styles.td}>
                      <span style={a.isActive ? styles.badgeActive : styles.badgeInactive}>
                        {a.isActive ? '● Active' : '● Inactive'}
                      </span>
                    </td>
                    <td style={styles.td}>
                      <button
                        style={{
                          ...styles.btnToggle,
                          background: a.isActive ? '#fef2f2' : '#f0fdf4',
                          color: a.isActive ? '#dc2626' : '#16a34a',
                        }}
                        onClick={() => handleToggleActivity(a)}
                      >
                        <Power size={13} />
                        {a.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}

        {/* ── BANKS TAB ── */}
        {activeTab === 'Banks' && (
          <>
            <div style={styles.tabHeader}>
              <p style={styles.tabDesc}>
                Banks available for SHG bank linkage. Banks can be added, toggled, or deleted.
              </p>
              <button
                style={styles.btnAdd}
                onClick={() => setShowAddBank(!showAddBank)}
              >
                <Plus size={15} />
                Add Bank
              </button>
            </div>

            {showAddBank && (
              <form onSubmit={handleAddBank} style={styles.addFormWide}>
                <input
                  style={styles.addInput}
                  placeholder="Bank name (e.g. Bank of Maharashtra)"
                  value={newBank.name}
                  onChange={e => setNewBank(prev => ({ ...prev, name: e.target.value }))}
                  autoFocus
                  required
                />
                <input
                  style={styles.addInput}
                  placeholder="Branch name (optional)"
                  value={newBank.branchName}
                  onChange={e => setNewBank(prev => ({ ...prev, branchName: e.target.value }))}
                />
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button type="submit" style={styles.btnSave}>Save</button>
                  <button type="button" style={styles.btnCancel}
                    onClick={() => { setShowAddBank(false); setNewBank({ name: '', branchName: '' }); }}>
                    Cancel
                  </button>
                </div>
              </form>
            )}

            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>#</th>
                  <th style={styles.th}>Bank Name</th>
                  <th style={styles.th}>Branch</th>
                  <th style={styles.th}>Status</th>
                  <th style={styles.th}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {banks.map((b, i) => (
                  <tr key={b.id} style={i % 2 === 0 ? styles.trEven : styles.trOdd}>
                    <td style={styles.td}>{i + 1}</td>
                    <td style={{ ...styles.td, fontWeight: '600' }}>{b.name}</td>
                    <td style={{ ...styles.td, color: '#64748b' }}>{b.branchName || '—'}</td>
                    <td style={styles.td}>
                      <span style={b.isActive ? styles.badgeActive : styles.badgeInactive}>
                        {b.isActive ? '● Active' : '● Inactive'}
                      </span>
                    </td>
                    <td style={styles.td}>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <button
                          style={{
                            ...styles.btnToggle,
                            background: b.isActive ? '#fef2f2' : '#f0fdf4',
                            color: b.isActive ? '#dc2626' : '#16a34a',
                          }}
                          onClick={() => handleToggleBank(b)}
                        >
                          <Power size={13} />
                          {b.isActive ? 'Deactivate' : 'Activate'}
                        </button>
                        <button
                          style={styles.btnDelete}
                          onClick={() => handleDeleteBank(b)}
                          title="Delete Bank"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}

      </div>
    </div>
  );
};

const styles = {
  container: { display: 'flex', flexDirection: 'column', gap: '20px' },

  pageTitle: { fontSize: '22px', fontWeight: '700', color: '#1e293b' },

  pageSubtitle: { fontSize: '13px', color: '#64748b', marginTop: '4px' },

  successMsg: { background: '#f0fdf4', border: '1px solid #bbf7d0', color: '#16a34a', padding: '12px 16px', borderRadius: '8px', fontSize: '13px' },

  errorMsg: { background: '#fef2f2', border: '1px solid #fecaca', color: '#dc2626', padding: '12px 16px', borderRadius: '8px', fontSize: '13px' },

  tabBar: { display: 'flex', gap: '4px', background: 'white', padding: '6px', borderRadius: '10px', boxShadow: '0 1px 3px rgba(0,0,0,0.06)', width: 'fit-content' },

  tab: { display: 'flex', alignItems: 'center', gap: '8px', padding: '9px 20px', borderRadius: '7px', border: 'none', fontSize: '13px', fontWeight: '600', cursor: 'pointer', transition: 'all 0.15s' },

  tabCount: { padding: '2px 7px', borderRadius: '10px', fontSize: '11px', fontWeight: '700' },

  tabContent: { background: 'white', borderRadius: '12px', padding: '20px', boxShadow: '0 1px 3px rgba(0,0,0,0.06)' },

  tabHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' },

  tabDesc: { fontSize: '13px', color: '#64748b', flex: 1 },

  btnAdd: { display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 14px', background: '#1e3a5f', color: 'white', border: 'none', borderRadius: '8px', fontSize: '13px', fontWeight: '600', cursor: 'pointer' },

  addForm: { display: 'flex', gap: '8px', marginBottom: '16px', flexWrap: 'wrap' },

  addFormWide: { display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '16px', maxWidth: '500px' },

  addInput: { padding: '9px 12px', border: '1px solid #d1d5db', borderRadius: '7px', fontSize: '13px', outline: 'none', flex: 1, minWidth: '200px' },

  btnSave: { padding: '9px 16px', background: '#16a34a', color: 'white', border: 'none', borderRadius: '7px', fontSize: '13px', fontWeight: '600', cursor: 'pointer' },

  btnCancel: { padding: '9px 16px', background: 'white', color: '#475569', border: '1px solid #e2e8f0', borderRadius: '7px', fontSize: '13px', fontWeight: '600', cursor: 'pointer' },

  table: { width: '100%', borderCollapse: 'collapse' },

  th: { padding: '11px 14px', background: '#1e3a5f', color: 'white', textAlign: 'left', fontSize: '12px', fontWeight: '700' },

  trEven: { background: 'white' },

  trOdd: { background: '#f8fafc' },

  td: { padding: '11px 14px', fontSize: '13px', color: '#374151', borderBottom: '1px solid #f1f5f9' },
  badgeActive: { color: '#16a34a', fontSize: '12px', fontWeight: '600' },

  badgeInactive: { color: '#dc2626', fontSize: '12px', fontWeight: '600' },

  btnToggle: { display: 'flex', alignItems: 'center', gap: '4px', padding: '5px 10px', border: 'none', borderRadius: '6px', fontSize: '12px', fontWeight: '600', cursor: 'pointer' },
  
  btnDelete: { padding: '5px 8px', background: '#fef2f2', color: '#dc2626', border: 'none', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center' },
};

export default MasterData;