import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
 BarChart, Bar, XAxis, YAxis, Tooltip, Legend,
 PieChart, Pie, Cell, LineChart, Line,
 ResponsiveContainer, CartesianGrid
} from 'recharts';
import { Users, IndianRupee, Building2, MapPin, TrendingUp, Award } from "lucide-react";
import API from "../services/api";
import { getUser } from "../utils/auth";
import { CHART_COLORS, GRADE_COLORS } from '../utils/constants';
import { useMaster } from '../hooks/useMaster';
import { SkeletonCard, SkeletonChart, SkeletonTable } from "../components/Skeleton";

const Dashboard = () => {
 const [ summary, setSummary ] = useState(null);
 const [ talukaData, setTalukaData ] = useState([]);
 const [ activityData, setActivityData ] = useState([]);
 const [ bankData, setBankData ] = useState([]);
 const [ yearData, setYearData ] = useState([]);
 const [ gradeData, setGradeData ] = useState([]);
 const [ loading, setLoading ] = useState(true);

 const user = getUser();
 const [selectedTaluka, setSelectedTaluka] = useState('');
 const { talukas } = useMaster();

 useEffect(() => {
  fetchAll();
 }, [selectedTaluka]);

 const fetchAll = async() => {
  try {
   const params = selectedTaluka ? `?taluka=${encodeURIComponent(selectedTaluka)}` : '';
   const [s, t, a, b, y, g] = await Promise.all([
    API.get(`/analytics/summary${params}`),
    API.get(`/analytics/taluka-wise${params}`),
    API.get(`/analytics/activity-wise${params}`),
    API.get(`/analytics/bank-wise${params}`),
    API.get(`/analytics/year-wise${params}`),
    API.get(`/analytics/grade-wise${params}`),
   ]);
   setSummary(s.data);
   setTalukaData(t.data);
   setActivityData(a.data);
   setBankData(b.data);
   setYearData(y.data);
   setGradeData(g.data);
  } catch (err) {
   console.error('Failed to fetch dashboard data', err);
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

 if(loading) {
  return (
    <div style={styles.container}>
      {/* Hero skeleton */}
      <div style={{ background: '#1e3a5f', borderRadius: '16px', padding: '36px', height: '180px' }} />

      {/* KPI Skeletons */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
        {[...Array(6)].map((_,i) => <SkeletonCard key={i} />)}
      </div>

      {/* chart Skeletons */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
        <SkeletonChart />
        <SkeletonChart />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
        <SkeletonChart />
        <SkeletonChart />
      </div>

      <SkeletonTable />
    </div>
  );
 }

 const bankLinkedPercent = summary
  ? Math.round((summary.bankLinkedCount / summary.totalShgs) * 100) 
  : 0; 

 const kpiCards = [
  {
   label: 'Total SHGs',
   value: summary?.totalShgs || 0,
   icon: <Building2 size={22} />,
   color: '#1e3a5f',
   bg: '#eff6ff',
  },
  {
   label: 'Total Members',
   value: (summary?.totalMembers || 0).toLocaleString('en-IN'),
   icon: <Users size={22} />,
   color: '#16a34a',
   bg: '#f0fdf4',
   sub: 'Women empowered',
  },
  {
   label: 'Total Loan Amount',
   value: formatCurrency(summary?.totalLoanAmount || 0),
   icon: <IndianRupee size={22} />,
   color: '#f97316',
   bg: '#fff7ed',
  },
  {
   label: 'Bank Linked',
   value: `${summary?.bankLinkedCount || 0}`,
   icon: <Building2 size={22} />,
   color: '#7c3aed',
   bg: '#f5f3ff',
   sub: `${bankLinkedPercent}% of total SHGs`,
  },
  {
   label: 'Talukas Covered',
   value: summary?.talukasCovered || 0,
   icon: <MapPin size={22} />,
   color: '#0891b2',
   bg: '#ecfeff',
   sub: 'out of 15 talukas',
  },
  {
   label: 'Grade A SHGs',
   value: summary?.gradeA || 0,
   icon: <Award size={22} />,
   color: '#16a34a',
   bg: '#f0fdf4',
   sub: 'Top performing SHGs',
  },
 ];

 // Bank-linked vs Not for pie chart
 const bankLinkData = [
  { name: 'Bank Linked', value: summary?.bankLinkedCount || 0 },
  { name: 'Not Linked', value: summary?.notBankLinked|| 0 },
 ];

 // Grade data for pie chart
 const gradeChartData = gradeData.map(g => ({
  name: g.grade,
  value: g.count,
 }));

 const EmptyChart = ({ message = 'No data available' }) => (
  <div style={{
    height: '240px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    color: '#94a3b8',
    gap: '8px',
  }}>
    <div style={{ fontSize: '32px' }}>📊</div>
    <p style={{ fontSize: '13px', fontWeight: '500' }}>{message}</p>
    <p style={{ fontSize: '12px' }}>Add SHGs to see analytics</p>
  </div>
 );

 return (
  <div style={styles.container}>

   {/* Hero Banner */}
   <div style={styles.hero}>
    <div style={styles.heroContent}>
     <h1 style={styles.heroTitle}>
      District SHG Monitoring System
     </h1>
     <p style={styles.heroSubtitle}>
      chandrapur District, Maharashtra — Real-time monitoring of Self Help Groups across all 15 talukas
     </p>
     {(!user || user.role === 'GeneralUser') && (
      <Link to="/shgs" style={styles.heroBtn}>
       View All SHGs → 
      </Link>
     )}
     {(user?.role === 'Admin' || user?.role === 'Officer') && (() => {
      const isTalukaActive = user.role === 'Admin' ||
        talukas.some(t => t.name === user.taluka && t.isActive);
        return(
          <div style={styles.heroBtns}>
            <Link to="/shgs" style={styles.heroBtn}>View All SHGs</Link>
            { isTalukaActive && (
              <Link to="/shgs/add" style={styles.heroBtnSecondary}>+ Add new SHG</Link>
            ) }
            { !isTalukaActive && user.role === 'Officer' && (
              <span style={styles.talukaDeactivatedMsg}>
                ⚠️ Your taluka is deactivated
              </span>
            ) }
          </div>
        );
     })()}
     {/* Taluka filter - visible to all */}
     <div style={styles.heroFilter}>
      <select
        style={styles.heroFilterSelect}
        value={selectedTaluka}
        onChange={e => setSelectedTaluka(e.target.value)}
      >
        <option value="">📊 All Talukas — District View</option>
        {talukas.map(t => (
          <option key={t.id} value={t.name}>📍 {t.name}</option>
        ))}
      </select>
      { selectedTaluka && (
        <button
          style={styles.clearFilterBtn}
          onClick={() => setSelectedTaluka('')}
        >
          ✕ Clear Filter
        </button>
      ) }
     </div>
    </div>
    <div style={styles.heroStats}>
     <div style={styles.heroStat}>
      <div style={styles.heroStatNum}>{summary?.totalShgs || 0}</div>
      <div style={styles.heroStatLabel}>Active SHGs</div>
     </div>
     <div style={styles.heroStatDivider} />
     <div style={styles.heroStat}>
      <div style={styles.heroStatNum}>
       {(summary?.totalMembers || 0).toLocaleString('en-IN')}
      </div>
      <div style={styles.heroStatLabel}>Women Members</div>
     </div>
     <div style={styles.heroStatDivider} />
     <div style={styles.heroStat}>
      <div style={styles.heroStatNum}>15</div>
      <div style={styles.heroStatLabel}>Talukas</div>
     </div>
    </div>
   </div>

   {/* KPI Cards */}
   <div style={styles.kpiGrid}>
    {kpiCards.map((card, i) => (
     <div key={i} style={{ ...styles.kpiCard, borderTop: `4px solid ${card.color}` }}>
      <div style={{ ...styles.kpiIcon, background: card.bg, color: card.color}}>
       {card.icon}
      </div>
      <div style={styles.kpiContent}>
       <div style={styles.kpiLabel}>{card.label}</div>
       <div style={{ ...styles.kpiValue, color: card.color }}>{card.value}</div>
       {card.sub && <div style={styles.kpiSub}>{card.sub}</div>}
      </div>
     </div>
    ))}
   </div>

   {/* Charts Row 1 */}
   <div style={styles.chartsRow}>

    {/* Taluka-wise Bar Chart */}
    <div style={styles.chartCard}>
     <div style={styles.chartHeader}>
      <h3 style={styles.chartTitle}>SHGs by Talukas</h3>
      <span style={styles.chartSubtitle}>Distribution across 15 talukas</span>
     </div>
     {talukaData.length === 0 ? <EmptyChart message="No     talukas data available" /> : (
      <ResponsiveContainer width="100%" height={280}>
      <BarChart data={talukaData} margin={{ top: 5, right: 10, left: 0, bottom: 60 }}>
       <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
       <XAxis 
        dataKey="taluka"
        tick={{ fontSize: 11 }}
        angle={-45}
        textAnchor="end"
        interval={0}
       />
       <YAxis tick={{ fontSize:11 }}/>
       <Tooltip
        formatter={(val) => [val, 'SHGs']}
        contentStyle={{ borderRadius: '8px', fontSize: '13px' }}
       />
       <Bar dataKey="count" fill="#1e3a5f" radius={[4, 4, 0, 0]} />
      </BarChart>
     </ResponsiveContainer>
     )}
    </div>

    {/* Activity-wise Pie Chart */}
    <div style={styles.chartCard}>
     <div style={styles.chartHeader}>
      <h3 style={styles.chartTitle}>Activities / Products</h3>
      <span style={styles.chartSubtitle}>SHG Distribution by activity type</span>
     </div>
     {activityData.length === 0 ? <EmptyChart message="No Activity Data Available" /> : (
      <ResponsiveContainer width="100%" height={280}>
      <PieChart>
       <Pie
        data={activityData}
        dataKey="count"
        nameKey="activity"
        cx="50%"
        cy="50%"
        outerRadius={100}
        label={({ activity, percent }) =>
          percent > 0.05 ? 
         `${activity} (${(percent * 100).toFixed(0)}%)` : ''
        }
        labelLine={false}
       >
        {activityData.map((_, index) => (
         <Cell
          key={index}
          fill={CHART_COLORS[index % CHART_COLORS.length]}
         />
        ))}
       </Pie>
       <Tooltip 
        formatter={(val, name) => [val, name]}
        contentStyle={{ borderRadius: '8px', fontSize: '13px'}}
       />
      </PieChart>
     </ResponsiveContainer>
     )}
    </div>

   </div>

   {/* Charts Row 2 */}
   <div style={styles.chartsRow}>

    {/* Year-wise Line Chart */}
    <div style={styles.chartCard}>
     <div style={styles.chartHeader}>
      <h3 style={styles.chartTitle}>SHG Formation Overs Years</h3>
      <span style={styles.chartSubtitle}>Growth trend of SHG Formation</span>
     </div>
     {yearData.length === 0 ? <EmptyChart message="No Year data available" /> : (
      <ResponsiveContainer width="100%" height={280}>
      <LineChart data={yearData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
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
     )}
    </div>

    {/* Bank Linked Pie Chart */}
    <div style={styles.chartCard}>
     <div style={styles.chartHeader}>
      <h3 style={styles.chartTitle}>Bank Linkage Status</h3>
      <span style={styles.chartSubtitle}>Percentage of Bank-Linked SHGs</span>
     </div>
     {(bankLinkData[0].value === 0 && bankLinkData[1].value === 0) ? <EmptyChart message="No Bank Linkage data available" /> : (
      <ResponsiveContainer width="100%" height={280}>
      <PieChart>
       <Pie
        data={bankLinkData}
        dataKey="value"
        nameKey="name"
        cx="50%"
        cy="50%"
        innerRadius={60}
        outerRadius={100}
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
     )}
    </div>

   </div>

   {/* Charts Row 3 */}
   <div style={styles.chartsRow}>

    {/* Bank-wise Loan Bar Chart */}
    <div style={styles.chartCard}>
     <div style={styles.chartHeader}>
      <h3 style={styles.chartTitle}>Loan Distribution by Bank</h3>
      <span style={styles.chartSubtitle}>Total Loan Amount per Bank</span>
     </div>
     {bankData.length === 0 ? <EmptyChart message="No Bank Loan data available" /> : (
      <ResponsiveContainer width="100%" height={280}>
      <BarChart data={bankData} margin={{ top: 5, right: 10, left: 20, bottom: 60 }}>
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
       <Bar dataKey="totalLoan" fill="#7c3aed" radius={[4, 4, 0, 0]} />
      </BarChart>
     </ResponsiveContainer>
     )}
    </div>

    {/* Grade Distribution Pie */}
    <div style={styles.chartCard}>
     <div style={styles.chartHeader}>
      <h3 style={styles.chartTitle}>SHG Grade Distribution</h3>
      <span style={styles.chartSubtitle}>Performance grading of SHGs</span>
     </div>
     {gradeChartData.length === 0 ? <EmptyChart message="No Grade wise classification of SHG available" /> : (
      <ResponsiveContainer width="100%" height={280}>
      <PieChart >
       <Pie
        data={gradeChartData}
        dataKey="value"
        nameKey="name"
        cx="50%"
        cy="50%"
        outerRadius={85}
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
     )}
    </div>

   </div>

   {/* Taluka Summary Table */}
   <div style={styles.tableCard}>
    <div style={styles.chartHeader}>
     <h3 style={styles.chartTitle}>Taluka-wise Summary</h3>
     <span style={styles.chartSubtitle}>Detailed breakdown by Taluka</span>
    </div>
    <div style={styles.tableWrapper}>
     <table style={styles.table}>
      <thead>
       <tr style={styles.thead}>
        <th style={styles.th}>Taluka</th>
        <th style={styles.th}>Total SHGs</th>
        <th style={styles.th}>Total Members</th>
        <th style={styles.th}>Bank Linked</th>
        <th style={styles.th}>Total Loan</th>
       </tr>
      </thead>
      <tbody>
       {talukaData.map((row, i) => (
        <tr key={i} style={i % 2 === 0 ? styles.trEven : styles.trOdd}>
         <td style={styles.td}>{row.taluka}</td>
         <td style={{ ...styles.td, fontWeight: '600' }}>{row.count}</td>
         <td style={styles.td}>{row.members?.toLocaleString('en-IN')}</td>
         <td style={styles.td}>
          <span style={{
           background: '#f0fdf4',
           color: '#16a34a',
           padding: '2px 8px',
           borderRadius: '4px',
           fontSize: '12px',
           fontWeight: '600'
          }}>
           {row.bankLinked}
          </span>
         </td>
         <td style={styles.td}>{formatCurrency(row.totalLoan)}</td>
        </tr>
       ))}
      </tbody>
     </table>
    </div>
   </div>

  </div>  
 );
};


const styles = {
 container: { display: 'flex', flexDirection: 'column', gap: '24px' },
 loadingContainer: { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '400px' },
 loadingSpinner: { fontSize: '48px', marginBottom:   '16px' },
 loadingText: { color: '#64748b', fontSize: '16px' },
 hero: {
  background: 'linear-gradient(135deg, #1e3a5f 0%, #1d4ed8 100%)',
  borderRadius: '16px',
  padding: '36px',
  color: 'white',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  gap: '24px',
  flexWrap: 'wrap',
 },

 heroContent: { flex: 1 },

 heroTitle: { fontSize: '24px', fontWeight: '800', marginBottom: '10px', lineHeight: 1.3 },

 heroSubtitle: { fontSize: '14px', color: '#bfdbfe', marginBottom: '20px', lineHeight: 1.6 },

 heroBtns: { display: 'flex', gap: '12px', flexWrap: 'wrap' },

 heroBtn: {
  display: 'inline-block',
  padding: '10px 20px',
  background: '#f97316',
  color: 'white',
  borderRadius: '8px',
  fontSize: '14px',
  fontWeight: '600',
 },

 heroBtnSecondary: {
  display: 'inline-block',
  padding: '10px 20px',
  background: 'rgba(255,255,255,0.15)',
  color: 'white',
  borderRadius: '8px',
  fontSize: '14px',
  fontWeight: '600',
  border: '1px solid rgba(255,255,255,0.3)',
 },

 heroStats: { display: 'flex', alignItems: 'center', gap: '24px', flexShrink: 0 },

 heroStat: { textAlign: 'center' },

 heroStatNum: { fontSize: '36px', fontWeight: '800', color: 'white' },

 heroStatLabel: { fontSize: '12px', color: '#93c5fd', marginTop: '4px' },

 heroStatDivider: { width: '1px', height: '50px', background: 'rgba(255,255,255,0.2)' },

 kpiGrid: {
  display: 'grid',
  gridTemplateColumns: 'repeat(3, 1fr)',
  gap: '16px',
 },

 kpiCard: {
  background: 'white',
  borderRadius: '12px',
  padding: '20px',
  display: 'flex',
  alignItems: 'center',
  gap: '16px',
  boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
 },

 kpiIcon: {
  width: '48px',
  height: '48px',
  borderRadius: '10px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
 },

 kpiContent: { flex: 1, minWidth: 0 },

 kpiLabel: { fontSize: '12px', color: '#64748b', fontWeight: '500', marginBottom: '4px' },

 kpiValue: { fontSize: '22px', fontWeight: '800', lineHeight: 1.2 },

 kpiSub: { fontSize: '11px', color: '#94a3b8', marginTop: '2px' },

 chartsRow: { 
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(500px, 1fr))',
  gap: '20px',
 },

 chartCard: {
  background: 'white',
  borderRadius: '12px',
  padding: '20px',
  boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
 },

 chartHeader: { marginBottom: '16px' },

 chartTitle: { fontSize: '15px', fontWeight: '700', color: '#1e293b' },

 chartSubtitle: { fontSize: '12px', color: '#94a3b8' },

 tableCard: {
  background: 'white',
  borderRadius: '12px',
  padding: '20px',
  boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
 },

 tableWrapper: { overflowX: 'auto', marginTop: '12px' },

 table: { width: '100%', borderCollapse: 'collapse' },

 thead: { background: '#1e3a5f' },

 th: { padding: '12px 16px', textAlign: 'left', fontSize: '12px', fontWeight: '700', color: 'white', letterSpacing: '0.5px' },

 trEven: { background: 'white' },

 trOdd: { background: '#f8fafc' },

 td: { padding: '12px 16px', fontSize: '13px', color: '#374151', borderBottom: '1px solid #f1f5f9' },

 talukaDeactivatedMsg: { background: 'rgba(220,38,38,0.2)', color: '#fca5a5', padding: '8px 14px', borderRadius: '8px', fontSize: '13px', fontWeight: '500' },

 heroFilter: { display: 'flex', alignItems: 'center', gap: '10px', marginTop: '16px', flexWrap: 'wrap' },

heroFilterSelect: { padding: '8px 14px', borderRadius: '8px', border: 'none', fontSize: '13px', fontWeight: '500', background: 'white', color: '#1e293b', outline: 'none', cursor: 'pointer', minWidth: '220px' },

clearFilterBtn: { padding: '8px 12px', background: 'rgba(255,255,255,0.2)', color: 'white', border: '1px solid rgba(255,255,255,0.3)', borderRadius: '8px', fontSize: '12px', cursor: 'pointer', fontWeight: '600' },
};

export default Dashboard;