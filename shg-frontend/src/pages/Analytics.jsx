import { useState, useEffect } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, Legend,
  PieChart, Pie, Cell, LineChart, Line,
  ResponsiveContainer, CartesianGrid, RadarChart,
  Radar, PolarGrid, PolarAngleAxis
} from 'recharts';
import API from '../services/api';
import { useMaster } from '../hooks/useMaster';
import { CHART_COLORS, GRADE_COLORS, LOAN_STATUS_COLORS } from '../utils/constants';

const Analytics = () => {

  const { talukas } = useMaster();
  const [selectedTaluka, setSelectedTaluka] = useState('');
  const [summary, setSummary] = useState(null);
  const [talukaData, setTalukaData] = useState([]);
  const [activityData, setActivityData] = useState([]);
  const [bankData, setBankData] = useState([]);
  const [yearData, setYearData] = useState([]);
  const [gradeData, setGradeData] = useState([]);
  const [loanStatusData, setLoanStatusData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAll();
  }, [selectedTaluka]);

  const fetchAll = async () => {
    setLoading(true);
    try {

      const params = selectedTaluka ? `?taluka=${encodeURIComponent(selectedTaluka)}` : '';

      const [s, t, a, b, y, g, l] = await Promise.all([
        API.get(`/analytics/summary${params}`),
        API.get(`/analytics/taluka-wise${params}`),
        API.get(`/analytics/activity-wise${params}`),
        API.get(`/analytics/bank-wise${params}`),
        API.get(`/analytics/year-wise${params}`),
        API.get(`/analytics/grade-wise${params}`),
        API.get(`/analytics/loan-status${params}`),
      ]);
      setSummary(s.data);
      setTalukaData(t.data);
      setActivityData(a.data);
      setBankData(b.data);
      setYearData(y.data);
      setGradeData(g.data);
      setLoanStatusData(l.data);
    } catch (err) {
      console.error('Failed to fetch analytics', err);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (val) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(val);

  // Filter taluka data based on selection
  const filteredTalukaData = talukaData;

  // Selected taluka summary
  const selectedTalukaSummary = selectedTaluka
    && talukaData.length > 0 
    ? talukaData[0] 
    : null;

  const gradeChartData = gradeData.map(g => ({
    name: g.grade,
    value: g.count,
  }));

  const loanChartData = loanStatusData.map(l => ({
    name: l.status,
    value: l.count,
    amount: l.totalAmount,
  }));

  const bankLinkData = [
    { name: 'Bank Linked', value: summary?.bankLinkedCount || 0 },
    { name: 'Not Linked', value: summary?.notBankLinked || 0 },
  ];

  if (loading) return (
    <div style={styles.centered}>
      <p style={{ color: '#64748b' }}>Loading analytics...</p>
    </div>
  );

  return (
    <div style={styles.container}>

      {/* Page Header with Filter */}
      <div style={styles.pageHeader}>
        <div>
          <h2 style={styles.pageTitle}>Analytics & Insights</h2>
          <p style={styles.pageSubtitle}>
            Chandrapur District — Comprehensive SHG performance analysis
          </p>
        </div>
        <div style={styles.filterBox}>
          <label style={styles.filterLabel}>Filter by Taluka</label>
          <select
            style={styles.filterSelect}
            value={selectedTaluka}
            onChange={e => setSelectedTaluka(e.target.value)}
          >
            <option value="">All Talukas (District View)</option>
            {talukas.map(t => (
              <option key={t.id} value={t.name}>{t.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Taluka-specific summary when filtered */}
      {selectedTalukaSummary && (
        <div style={styles.talukaSummaryCard}>
          <h3 style={styles.talukaSummaryTitle}>
            📍 {selectedTaluka} Taluka Summary
          </h3>
          <div style={styles.talukaSummaryGrid}>
            <div style={styles.talukaSummaryStat}>
              <div style={styles.talukaSummaryNum}>{selectedTalukaSummary.count}</div>
              <div style={styles.talukaSummaryLabel}>Total SHGs</div>
            </div>
            <div style={styles.talukaSummaryStat}>
              <div style={styles.talukaSummaryNum}>
                {selectedTalukaSummary.members?.toLocaleString('en-IN')}
              </div>
              <div style={styles.talukaSummaryLabel}>Total Members</div>
            </div>
            <div style={styles.talukaSummaryStat}>
              <div style={styles.talukaSummaryNum}>{selectedTalukaSummary.bankLinked}</div>
              <div style={styles.talukaSummaryLabel}>Bank Linked</div>
            </div>
            <div style={styles.talukaSummaryStat}>
              <div style={styles.talukaSummaryNum}>
                {formatCurrency(selectedTalukaSummary.totalLoan)}
              </div>
              <div style={styles.talukaSummaryLabel}>Total Loan</div>
            </div>
          </div>
        </div>
      )}

      {/* Row 1 — Taluka Comparison */}
      <div style={styles.fullWidthCard}>
        <div style={styles.cardHeader}>
          <h3 style={styles.cardTitle}>Taluka-wise SHG Distribution</h3>
          <span style={styles.cardSubtitle}>
            Number of SHGs and members per taluka
          </span>
        </div>
        <ResponsiveContainer width="100%" height={320}>
          <BarChart
            data={filteredTalukaData}
            margin={{ top: 10, right: 20, left: 0, bottom: 80 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis
              dataKey="taluka"
              tick={{ fontSize: 11 }}
              angle={-45}
              textAnchor="end"
              interval={0}
            />
            <YAxis yAxisId="left" tick={{ fontSize: 11 }} />
            <YAxis
              yAxisId="right"
              orientation="right"
              tick={{ fontSize: 11 }}
            />
            <Tooltip
              contentStyle={{ borderRadius: '8px', fontSize: '13px' }}
            />
            <Legend verticalAlign="top" />
            <Bar
              yAxisId="left"
              dataKey="count"
              name="SHG Count"
              fill="#1e3a5f"
              radius={[4, 4, 0, 0]}
            />
            <Bar
              yAxisId="right"
              dataKey="bankLinked"
              name="Bank Linked"
              fill="#16a34a"
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Row 2 — Activity and Grade */}
      <div style={styles.twoCol}>

        {/* Activity Distribution */}
        <div style={styles.chartCard}>
          <div style={styles.cardHeader}>
            <h3 style={styles.cardTitle}>Activity / Product Distribution</h3>
            <span style={styles.cardSubtitle}>
              Top activities across all SHGs
            </span>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart
              data={activityData.slice(0, 10)}
              layout="vertical"
              margin={{ top: 5, right: 20, left: 100, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis type="number" tick={{ fontSize: 11 }} />
              <YAxis
                type="category"
                dataKey="activity"
                tick={{ fontSize: 11 }}
                width={100}
              />
              <Tooltip
                formatter={(val) => [val, 'SHGs']}
                contentStyle={{ borderRadius: '8px', fontSize: '13px' }}
              />
              <Bar
                dataKey="count"
                radius={[0, 4, 4, 0]}
              >
                {activityData.slice(0, 10).map((_, index) => (
                  <Cell
                    key={index}
                    fill={CHART_COLORS[index % CHART_COLORS.length]}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Grade Distribution */}
        <div style={styles.chartCard}>
          <div style={styles.cardHeader}>
            <h3 style={styles.cardTitle}>SHG Grade Distribution</h3>
            <span style={styles.cardSubtitle}>
              Performance grading breakdown
            </span>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={gradeChartData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={100}
                label={({ name, value, percent }) =>
                  percent > 0.05 ? `${name}: ${value}` : ''
                }
              >
                {gradeChartData.map((entry, index) => (
                  <Cell
                    key={index}
                    fill={GRADE_COLORS[entry.name] || '#94a3b8'}
                  />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{ borderRadius: '8px', fontSize: '13px' }}
              />
              <Legend />
            </PieChart>
          </ResponsiveContainer>

          {/* Grade Legend with counts */}
          <div style={styles.gradeLegend}>
            {gradeChartData.map((g, i) => (
              <div key={i} style={styles.gradeLegendItem}>
                <div style={{
                  ...styles.gradeDot,
                  background: GRADE_COLORS[g.name] || '#94a3b8'
                }} />
                <span style={styles.gradeLegendLabel}>{g.name}</span>
                <span style={styles.gradeLegendCount}>{g.value} SHGs</span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Row 3 — Bank Analysis */}
      <div style={styles.twoCol}>

        {/* Bank Linkage Donut */}
        <div style={styles.chartCard}>
          <div style={styles.cardHeader}>
            <h3 style={styles.cardTitle}>Bank Linkage Status</h3>
            <span style={styles.cardSubtitle}>
              Percentage of SHGs linked to banks
            </span>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={bankLinkData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={70}
                outerRadius={110}
                label={({ name, percent }) =>
                  `${name}: ${(percent * 100).toFixed(0)}%`
                }
              >
                <Cell fill="#16a34a" />
                <Cell fill="#e2e8f0" />
              </Pie>
              <Tooltip
                contentStyle={{ borderRadius: '8px', fontSize: '13px' }}
              />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
          <div style={styles.centeredStat}>
            <div style={styles.centeredStatNum}>
              {summary ? Math.round((summary.bankLinkedCount / summary.totalShgs) * 100) : 0}%
            </div>
            <div style={styles.centeredStatLabel}>Bank Linkage Rate</div>
          </div>
        </div>

        {/* Loan Status */}
        <div style={styles.chartCard}>
          <div style={styles.cardHeader}>
            <h3 style={styles.cardTitle}>Loan Status Distribution</h3>
            <span style={styles.cardSubtitle}>
              Active, repaid, and no-loan SHGs
            </span>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={loanChartData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={110}
                label={({ name, value, percent }) =>
                  percent > 0.05 ? `${name}: ${value}` : ''
                }
              >
                {loanChartData.map((entry, index) => (
                  <Cell
                    key={index}
                    fill={LOAN_STATUS_COLORS[entry.name] || '#94a3b8'}
                  />
                ))}
              </Pie>
              <Tooltip
                formatter={(val, name) => [val, name]}
                contentStyle={{ borderRadius: '8px', fontSize: '13px' }}
              />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

      </div>

      {/* Row 4 — Bank-wise Loans + Year Trend */}
      <div style={styles.twoCol}>

        {/* Bank-wise Loan */}
        <div style={styles.chartCard}>
          <div style={styles.cardHeader}>
            <h3 style={styles.cardTitle}>Bank-wise Loan Distribution</h3>
            <span style={styles.cardSubtitle}>
              Total loan amount sanctioned per bank
            </span>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart
              data={bankData}
              margin={{ top: 5, right: 10, left: 20, bottom: 80 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis
                dataKey="bank"
                tick={{ fontSize: 10 }}
                angle={-45}
                textAnchor="end"
                interval={0}
              />
              <YAxis
                tick={{ fontSize: 11 }}
                tickFormatter={(v) => `₹${(v / 100000).toFixed(0)}L`}
              />
              <Tooltip
                formatter={(val) => [formatCurrency(val), 'Total Loan']}
                contentStyle={{ borderRadius: '8px', fontSize: '13px' }}
              />
              <Bar dataKey="totalLoan" fill="#7c3aed" radius={[4, 4, 0, 0]}>
                {bankData.map((_, index) => (
                  <Cell
                    key={index}
                    fill={CHART_COLORS[index % CHART_COLORS.length]}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Year-wise Growth */}
        <div style={styles.chartCard}>
          <div style={styles.cardHeader}>
            <h3 style={styles.cardTitle}>SHG Formation Trend</h3>
            <span style={styles.cardSubtitle}>
              Year-wise growth of SHG formation
            </span>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart
              data={yearData}
              margin={{ top: 5, right: 20, left: 0, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="year" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip
                formatter={(val) => [val, 'SHGs Formed']}
                contentStyle={{ borderRadius: '8px', fontSize: '13px' }}
              />
              <Line
                type="monotone"
                dataKey="count"
                stroke="#f97316"
                strokeWidth={2.5}
                dot={{ fill: '#f97316', r: 4 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

      </div>

      {/* Detailed Taluka Table */}
      <div style={styles.fullWidthCard}>
        <div style={styles.cardHeader}>
          <h3 style={styles.cardTitle}>Taluka-wise Detailed Report</h3>
          <span style={styles.cardSubtitle}>
            Complete breakdown of all metrics per taluka
          </span>
        </div>
        <div style={styles.tableWrapper}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>#</th>
                <th style={styles.th}>Taluka</th>
                <th style={styles.th}>Total SHGs</th>
                <th style={styles.th}>Total Members</th>
                <th style={styles.th}>Bank Linked</th>
                <th style={styles.th}>Not Linked</th>
                <th style={styles.th}>Bank Linkage %</th>
                <th style={styles.th}>Total Loan Amount</th>
              </tr>
            </thead>
            <tbody>
              {talukaData.map((row, i) => {
                const linkagePercent = row.count > 0
                  ? Math.round((row.bankLinked / row.count) * 100)
                  : 0;
                return (
                  <tr
                    key={i}
                    style={{
                      background: selectedTaluka === row.taluka
                        ? '#eff6ff'
                        : i % 2 === 0 ? 'white' : '#f8fafc'
                    }}
                  >
                    <td style={styles.td}>{i + 1}</td>
                    <td style={{ ...styles.td, fontWeight: '600' }}>
                      {row.taluka}
                    </td>
                    <td style={styles.td}>{row.count}</td>
                    <td style={styles.td}>
                      {row.members?.toLocaleString('en-IN')}
                    </td>
                    <td style={styles.td}>
                      <span style={styles.badgeGreen}>{row.bankLinked}</span>
                    </td>
                    <td style={styles.td}>
                      <span style={styles.badgeGray}>
                        {row.count - row.bankLinked}
                      </span>
                    </td>
                    <td style={styles.td}>
                      <div style={styles.progressBar}>
                        <div style={{
                          ...styles.progressFill,
                          width: `${linkagePercent}%`,
                          background: linkagePercent >= 75
                            ? '#16a34a'
                            : linkagePercent >= 50
                              ? '#f97316'
                              : '#dc2626',
                        }} />
                        <span style={styles.progressLabel}>
                          {linkagePercent}%
                        </span>
                      </div>
                    </td>
                    <td style={styles.td}>
                      {formatCurrency(row.totalLoan)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
            {/* Totals row */}
            <tfoot>
              <tr style={styles.totalRow}>
                <td style={styles.totalTd} colSpan={2}>District Total</td>
                <td style={styles.totalTd}>{summary?.totalShgs || 0}</td>
                <td style={styles.totalTd}>
                  {(summary?.totalMembers || 0).toLocaleString('en-IN')}
                </td>
                <td style={styles.totalTd}>{summary?.bankLinkedCount || 0}</td>
                <td style={styles.totalTd}>{summary?.notBankLinked || 0}</td>
                <td style={styles.totalTd}>
                  {summary
                    ? Math.round((summary.bankLinkedCount / summary.totalShgs) * 100)
                    : 0}%
                </td>
                <td style={styles.totalTd}>
                  {formatCurrency(summary?.totalLoanAmount || 0)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

    </div>
  );
};

const styles = {
 container: { display: 'flex', flexDirection: 'column', gap: '24px' },

 centered: { display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' },

 pageHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '16px' },

 pageTitle: { fontSize: '22px', fontWeight: '700', color: '#1e293b' },
 
 pageSubtitle: { fontSize: '13px', color: '#64748b', marginTop: '4px' },
 
 filterBox: { display: 'flex', flexDirection: 'column', gap: '6px' },
 
 filterLabel: { fontSize: '12px', fontWeight: '600', color: '#374151' },
 
 filterSelect: { padding: '9px 14px', border: '1px solid #d1d5db', borderRadius: '8px', fontSize: '13px', background: 'white', outline: 'none', minWidth: '220px' },
 
 talukaSummaryCard: { background: 'linear-gradient(135deg, #1e3a5f, #1d4ed8)', borderRadius: '12px', padding: '20px 24px', color: 'white' },
 
 talukaSummaryTitle: { fontSize: '16px', fontWeight: '700', marginBottom: '16px' },
 
 talukaSummaryGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '16px' },
 
 talukaSummaryStat: { textAlign: 'center' },
  talukaSummaryNum: { fontSize: '28px', fontWeight: '800', color: 'white' },
 
 talukaSummaryLabel: { fontSize: '12px', color: '#93c5fd', marginTop: '4px' },
 
 fullWidthCard: { background: 'white', borderRadius: '12px', padding: '20px', boxShadow: '0 1px 3px rgba(0,0,0,0.06)' },
 
 twoCol: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(460px, 1fr))', gap: '20px' },
 
 chartCard: { background: 'white', borderRadius: '12px', padding: '20px', boxShadow: '0 1px 3px rgba(0,0,0,0.06)' },
 
 cardHeader: { marginBottom: '16px' },
  cardTitle: { fontSize: '15px', fontWeight: '700', color: '#1e293b' },
 
 cardSubtitle: { fontSize: '12px', color: '#94a3b8' },
 
 gradeLegend: { display: 'flex', flexWrap: 'wrap', gap: '12px', marginTop: '12px', paddingTop: '12px', borderTop: '1px solid #f1f5f9' },
 
 gradeLegendItem: { display: 'flex', alignItems: 'center', gap: '6px' },
 
 gradeDot: { width: '10px', height: '10px', borderRadius: '50%' },
 
 gradeLegendLabel: { fontSize: '12px', color: '#64748b' },
 
 gradeLegendCount: { fontSize: '12px', fontWeight: '600', color: '#1e293b' },
 
 centeredStat: { textAlign: 'center', marginTop: '12px', paddingTop: '12px', borderTop: '1px solid #f1f5f9' },
 
 centeredStatNum: { fontSize: '28px', fontWeight: '800', color: '#16a34a' },
 
 centeredStatLabel: { fontSize: '12px', color: '#64748b', marginTop: '2px' },
 
 tableWrapper: { overflowX: 'auto', marginTop: '12px' },
 
 table: { width: '100%', borderCollapse: 'collapse', minWidth: '700px' },
 
 th: { padding: '12px 16px', background: '#1e3a5f', color: 'white', textAlign: 'left', fontSize: '12px', fontWeight: '700', letterSpacing: '0.3px' },
 
 td: { padding: '12px 16px', fontSize: '13px', color: '#374151', borderBottom: '1px solid #f1f5f9' },
 
 badgeGreen: { background: '#f0fdf4', color: '#16a34a', padding: '2px 8px', borderRadius: '4px', fontSize: 
 '12px', fontWeight: '600' },
 
 badgeGray: { background: '#f8fafc', color: '#94a3b8', padding: '2px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: '600' },
 
 progressBar: { display: 'flex', alignItems: 'center', gap: '8px' },
 
 progressFill: { height: '6px', borderRadius: '3px', minWidth: '4px', maxWidth: '80px', transition: 'width 0.3s' },
 
 progressLabel: { fontSize: '12px', fontWeight: '600', color: '#374151', minWidth: '32px' },
 
 totalRow: { background: '#1e3a5f' },
 
 totalTd: { padding: '12px 16px', fontSize: '13px', color: 'white', fontWeight: '700' },
};

export default Analytics;