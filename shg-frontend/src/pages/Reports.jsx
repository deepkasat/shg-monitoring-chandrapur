import { useState, useEffect } from 'react';
import { Printer, Download, FileText } from 'lucide-react';
import API from '../services/api';
import { useMaster } from '../hooks/useMaster';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

const Reports = () => {
  const { talukas, activities } = useMaster();
  const [shgs, setShgs] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  const [filters, setFilters] = useState({
    taluka: '',
    activity: '',
    grade: '',
    bankLinked: '',
  });

  useEffect(() => {
    fetchData();
  }, [filters]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();

      if (filters.taluka) 
       params.append('taluka', filters.taluka);

      if (filters.activity) 
       params.append('activity', filters.activity);

      if (filters.grade) 
       params.append('grade', filters.grade);

      if (filters.bankLinked !== '') 
       params.append('bankLinked', filters.bankLinked);

      const summaryParams = filters.taluka ? `?taluka=${encodeURIComponent(filters.taluka)}` : '';

      const [shgRes, summaryRes] = await Promise.all([
        API.get(`/shg?${params.toString()}`),
        API.get(`/analytics/summary${summaryParams}`),
      ]);

      setShgs(shgRes.data);
      setSummary(summaryRes.data);
    } catch (err) {
      console.error('Failed to load report data', err);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setFilters({ taluka: '', activity: '', grade: '', bankLinked: '' });
  };

  const activeFilterCount = Object.values(filters).filter(v => v !== '').length;

  const formatCurrency = (val) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(val);

  const handlePrint = () => window.print();

  const exportExcel = () => {
    const exportData = shgs.map((s, i) => ({
      'Sr. No.': i + 1,
      'SHG Name': s.name,
      'Taluka': s.taluka,
      'Village': s.village,
      'Members': s.members,
      'Year Formed': s.yearFormed,
      'Activity': s.activity,
      'Contact Person': s.contactPerson,
      'Contact Phone': s.contactPhone,
      'Bank Linked': s.bankLinked ? 'Yes' : 'No',
      'Bank Name': s.bankName,
      'Loan Amount': s.loanAmount,
      'Loan Status': s.loanStatus,
      'Grade': s.grade,
    }));

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'SHG Report');
    const buf = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    saveAs(new Blob([buf], { type: 'application/octet-stream' }),
      `SHG_Report_Chandrapur_${new Date().toISOString().slice(0, 10)}.xlsx`);
  };

  const reportDate = new Date().toLocaleDateString('en-IN', {
    day: 'numeric', month: 'long', year: 'numeric'
  });

  return (
    <div style={styles.container}>

      {/* Print-only styles */}
      <style>{`
        @media print {
          .no-print { display: none !important; }
          .print-area { box-shadow: none !important; padding: 0 !important; }
          body { background: white !important; }
        }
      `}</style>

      {/* Controls — hidden on print */}
      <div className="no-print" style={styles.controlsBar}>
        <div>
          <h2 style={styles.pageTitle}>Reports</h2>
          <p style={styles.pageSubtitle}>
            Generate printable SHG reports for official use
          </p>
        </div>
        <div style={styles.controlBtns}>
          <button style={styles.btnSecondary} onClick={exportExcel}>
            <Download size={16} />
            Export Excel
          </button>
          <button style={styles.btnPrimary} onClick={handlePrint}>
            <Printer size={16} />
            Print Report
          </button>
        </div>
      </div>

      {/* Filters — hidden on print */}
      <div className="no-print" style={styles.filterPanel}>
        <div style={styles.filterGroup}>
          <label style={styles.filterLabel}>Taluka</label>
          <select
            style={styles.filterSelect}
            value={filters.taluka}
            onChange={e => handleFilterChange('taluka', e.target.value)}
          >
            <option value="">All Talukas</option>
            {talukas.map(t => (
              <option key={t.id} value={t.name}>{t.name}</option>
            ))}
          </select>
        </div>

        <div style={styles.filterGroup}>
          <label style={styles.filterLabel}>Activity</label>
          <select
            style={styles.filterSelect}
            value={filters.activity}
            onChange={e => handleFilterChange('activity', e.target.value)}
          >
            <option value="">All Activities</option>
            {activities.map(a => (
              <option key={a.id} value={a.name}>{a.name}</option>
            ))}
          </select>
        </div>

        <div style={styles.filterGroup}>
          <label style={styles.filterLabel}>Grade</label>
          <select
            style={styles.filterSelect}
            value={filters.grade}
            onChange={e => handleFilterChange('grade', e.target.value)}
          >
            <option value="">All Grades</option>
            <option value="A">Grade A</option>
            <option value="B">Grade B</option>
            <option value="C">Grade C</option>
            <option value="Ungraded">Ungraded</option>
          </select>
        </div>

        <div style={styles.filterGroup}>
          <label style={styles.filterLabel}>Bank Linked</label>
          <select
            style={styles.filterSelect}
            value={filters.bankLinked}
            onChange={e => handleFilterChange('bankLinked', e.target.value)}
          >
            <option value="">All</option>
            <option value="true">Bank Linked</option>
            <option value="false">Not Linked</option>
          </select>
        </div>

        {activeFilterCount > 0 && (
          <button style={styles.clearBtn} onClick={clearFilters}>
            Clear Filters ({activeFilterCount})
          </button>
        )}
      </div>

      {/* PRINTABLE REPORT AREA */}
      <div className="print-area" style={styles.reportCard}>

        {/* Official Letterhead */}
        <div style={styles.letterhead}>
          <div style={styles.letterheadIcon}>🏛️</div>
          <div style={styles.letterheadText}>
            <h1 style={styles.letterheadTitle}>Government of Maharashtra</h1>
            <h2 style={styles.letterheadSubtitle}>
              District SHG Monitoring System — Chandrapur
            </h2>
          </div>
        </div>

        <div style={styles.reportMeta}>
          <div>
            <strong>Report Generated:</strong> {reportDate}
          </div>
          <div>
            <strong>Scope:</strong> {filters.taluka || 'All Talukas (District-wide)'}
          </div>
        </div>

        <hr style={styles.divider} />

        {/* Summary Section */}
        {loading ? (
          <p style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
            Loading report data...
          </p>
        ) : (
          <>
            <h3 style={styles.sectionTitle}>
              <FileText size={16} style={{ marginRight: '6px', verticalAlign: 'middle' }} />
              Executive Summary
            </h3>

            <div style={styles.summaryGrid}>
              <SummaryBox label="Total SHGs" value={summary?.totalShgs || 0} />
              <SummaryBox
                label="Total Members"
                value={(summary?.totalMembers || 0).toLocaleString('en-IN')}
              />
              <SummaryBox label="Bank Linked" value={summary?.bankLinkedCount || 0} />
              <SummaryBox
                label="Total Loan Disbursed"
                value={formatCurrency(summary?.totalLoanAmount || 0)}
              />
              <SummaryBox label="Grade A SHGs" value={summary?.gradeA || 0} />
              <SummaryBox label="Active Loans" value={summary?.activeLoans || 0} />
            </div>

            <h3 style={{ ...styles.sectionTitle, marginTop: '32px' }}>
              Detailed SHG Records ({shgs.length} found)
            </h3>

            <table style={styles.reportTable}>
              <thead>
                <tr>
                  <th style={styles.th}>#</th>
                  <th style={styles.th}>SHG Name</th>
                  <th style={styles.th}>Taluka</th>
                  <th style={styles.th}>Village</th>
                  <th style={styles.th}>Members</th>
                  <th style={styles.th}>Activity</th>
                  <th style={styles.th}>Contact</th>
                  <th style={styles.th}>Bank Linked</th>
                  <th style={styles.th}>Loan Amount</th>
                  <th style={styles.th}>Grade</th>
                </tr>
              </thead>
              <tbody>
                {shgs.map((s, i) => (
                  <tr key={s.id} style={i % 2 === 0 ? styles.trEven : styles.trOdd}>
                    <td style={styles.td}>{i + 1}</td>
                    <td style={{ ...styles.td, fontWeight: '600' }}>{s.name}</td>
                    <td style={styles.td}>{s.taluka}</td>
                    <td style={styles.td}>{s.village}</td>
                    <td style={styles.td}>{s.members}</td>
                    <td style={styles.td}>{s.activity}</td>
                    <td style={styles.td}>{s.contactPhone}</td>
                    <td style={styles.td}>{s.bankLinked ? 'Yes' : 'No'}</td>
                    <td style={styles.td}>{formatCurrency(s.loanAmount)}</td>
                    <td style={styles.td}>{s.grade}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {shgs.length === 0 && (
              <p style={{ textAlign: 'center', padding: '30px', color: '#94a3b8' }}>
                No records found for selected filters.
              </p>
            )}

            {/* Signature Block — for official use */}
            <div style={styles.signatureBlock}>
              <div style={styles.signatureLine}>
                <div style={styles.sigSpace} />
                <p style={styles.sigLabel}>Prepared By</p>
              </div>
              <div style={styles.signatureLine}>
                <div style={styles.sigSpace} />
                <p style={styles.sigLabel}>Verified By (Block Officer)</p>
              </div>
              <div style={styles.signatureLine}>
                <div style={styles.sigSpace} />
                <p style={styles.sigLabel}>Approved By (District Collector)</p>
              </div>
            </div>

            <p style={styles.footerNote}>
              This is a system-generated report from the District SHG Monitoring System, Chandrapur.
            </p>
          </>
        )}

      </div>

    </div>
  );
};

const SummaryBox = ({ label, value }) => (
  <div style={summaryBoxStyles.box}>
    <div style={summaryBoxStyles.value}>{value}</div>
    <div style={summaryBoxStyles.label}>{label}</div>
  </div>
);

const summaryBoxStyles = {
  box: { background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '16px', textAlign: 'center' },
  
  value: { fontSize: '22px', fontWeight: '800', color: '#1e3a5f' },
  
  label: { fontSize: '11px', color: '#64748b', marginTop: '4px' },
};

const styles = {
  container: { display: 'flex', flexDirection: 'column', gap: '20px' },

  controlsBar: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px' },

  pageTitle: { fontSize: '22px', fontWeight: '700', color: '#1e293b' },

  pageSubtitle: { fontSize: '13px', color: '#64748b', marginTop: '4px' },

  controlBtns: { display: 'flex', gap: '10px' },

  btnPrimary: { display: 'flex', alignItems: 'center', gap: '6px', padding: '9px 16px', background: '#1e3a5f', color: 'white', border: 'none', borderRadius: '8px', fontSize: '13px', fontWeight: '600', cursor: 'pointer' },

  btnSecondary: { display: 'flex', alignItems: 'center', gap: '6px', padding: '9px 16px', background: 'white', color: '#475569', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '13px', fontWeight: '600', cursor: 'pointer' },

  filterPanel: { display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'flex-end', background: 'white', padding: '16px', borderRadius: '10px', border: '1px solid #e2e8f0' },

  filterGroup: { display: 'flex', flexDirection: 'column', gap: '6px', minWidth: '160px' },

  filterLabel: { fontSize: '12px', fontWeight: '600', color: '#374151' },

  filterSelect: { padding: '8px 10px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '13px', background: 'white' },

  clearBtn: { padding: '8px 14px', background: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca', borderRadius: '6px', fontSize: '13px', fontWeight: '600', cursor: 'pointer', height: 'fit-content' },

  reportCard: { background: 'white', borderRadius: '12px', padding: '40px', boxShadow: '0 1px 3px rgba(0,0,0,0.06)' },

  letterhead: { display: 'flex', alignItems: 'center', gap: '16px', paddingBottom: '20px' },

  letterheadIcon: { fontSize: '48px' },

  letterheadText: {},

  letterheadTitle: { fontSize: '20px', fontWeight: '800', color: '#1e3a5f' },

  letterheadSubtitle: { fontSize: '14px', color: '#64748b', marginTop: '4px' },

  reportMeta: { display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: '#475569', flexWrap: 'wrap', gap: '8px' },

  divider: { border: 'none', borderTop: '2px solid #1e3a5f', margin: '20px 0' },

  sectionTitle: { fontSize: '16px', fontWeight: '700', color: '#1e3a5f', marginBottom: '16px' },

  summaryGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '12px' },

  reportTable: { width: '100%', borderCollapse: 'collapse', marginTop: '12px', fontSize: '12px' },

  th: { padding: '10px 12px', background: '#1e3a5f', color: 'white', textAlign: 'left', fontSize: '11px', fontWeight: '700' },

  trEven: { background: 'white' },

  trOdd: { background: '#f8fafc' },

  td: { padding: '10px 12px', borderBottom: '1px solid #f1f5f9', color: '#374151' },

  signatureBlock: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px', marginTop: '60px' },

  signatureLine: { textAlign: 'center' },

  sigSpace: { borderTop: '1px solid #94a3b8', marginBottom: '8px', height: '40px' },

  sigLabel: { fontSize: '12px', color: '#64748b', fontWeight: '600' },

  footerNote: { textAlign: 'center', fontSize: '11px', color: '#94a3b8', marginTop: '30px', fontStyle: 'italic' },
  
};

export default Reports;