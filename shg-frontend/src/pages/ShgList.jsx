import { useState, useEffect, useMemo } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import {
 useReactTable,
 getCoreRowModel,
 getSortedRowModel,
 getPaginationRowModel,
 getFilteredRowModel,
 flexRender,
} from '@tanstack/react-table';
import * as XLSX from 'xlsx';
import { saveAS } from 'file-saver';
import {
 Plus, Download, Search, Filter,
 ChevronUp, ChevronDown, ChevronLeft,
 ChevronRight, Eye, Pencil, Trash2
} from 'lucide-react';
import API from '../services/api';
import { getUser, getUserRole, getUserTaluka } from '../utils/auth';
import { useMaster } from '../hooks/useMaster';
import { GRADES } from '../utils/constants';
import { SkeletonRow } from '../components/Skeleton';

const Shglist = () => {
 const navigate = useNavigate();
 const role = getUserRole();
 const userTaluka = getUserTaluka();
 const { talukas, activities } = useMaster();

 const [ data, setData ] = useState([]);
 const [ loading, setLoading ] = useState(true);
 const [ error, setError ] = useState('');
 const [ successMsg, setSuccessMsg ] = useState('');
 const [ globalFilter, setGlobalFilter ] = useState('');
 const [ showFilters, setShowFilters ] = useState(false);
 
const { talukas: activeTalukas } = useMaster();
const isTalukaActive = role === 'Admin' ||
  activeTalukas.some(t => t.name === userTaluka && t.isActive);

 // Filter states
 const [ filters, setFilters ] = useState({
  taluka: '',
  activity: '',
  grade: '',
  bankLinked: '',
 });

 useEffect(() => {
  fetchShgs();
 }, [ filters ]);

 const fetchShgs = async () => {
  setLoading(true);
  try {
   const params = new URLSearchParams();
   if (filters.taluka) params.append('taluka', filters.taluka);
   if (filters.activity) params.append('activity', filters.activity);
   if (filters.grade) params.append('grade', filters.activity);
   if (filters.bankLinked !== '')
    params.append('bankLinked', filters.bankLinked);
   
   const res = await API.get(`/shg?${params.toString()}`);
   setData(res.data);
  } catch (err) {
   setError('Failed to load SHG data.')
  } finally {
   setLoading(false);
  }
 };

 const handleDelete = async (id, name) => {
  if(!window.confirm(`Are you sure you want to delete "${name}"?`)) return;
  try {
   await API.delete(`/shg/${id}`);
   setSuccessMsg(`"${name}" Deleted successfully`);
   setTimeout(() => setSuccessMsg(''), 3000);
   fetchShgs();
  } catch (err) {
   setError(err.response?.data?.message || 'Delete Failed');
   setTimeout(() => setError(''), 3000);
  }
 };

 const handleFilterChange = (key, value) => {
  setFilters(prev => ({ ...prev, [key]: value }));
 };

 const clearFilters = () => {
  setFilters({ taluka: '', activity: '', grade: '', bankLinked: '' });
  setGlobalFilter('');
 };

 const activeFilterCount = Object.values(filters).filter(v => v !== '').length;

 const exportExcel = () => {
  const exportData = table.getFilteredRowModel().rows.map(row => ({
   'SHG Name': row.original.name,
   'Taluka': row.original.taluka,
   'Village': row.original.village,
   'Address': row.original.address,
   'Contact Person': row.original.contactPerson,
   'Contact Phone': row.original.contactPhone,
   'Members': row.original.members,
   'Year Formed': row.original.yearFormed,
   'Activity': row.original.activity,
   'Bank Linked': row.original.bankLinked ? 'Yes' : 'No',
   'Bank Name': row.original.bankName,
   'Account Number': row.original.accountNumber,
   'Loan Amount': row.original.loanAmount,
   'Loan Status': row.original.loanStatus,
   'Grade': row.original.grade,
  }));

  const ws = XLSX.utils.json_to_sheet(exportData);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb,ws, 'SHG List');
  const buf = XLSX.write(wb, { bookType: 'xlsx', type: 'array'});
  saveAS(new Blob([buf], { type: 'application/octet-stream' }),
  `SHG_List_Chandrapur_${new Date().toISOString().slice(0, 10)}.xlsx`);
 };

 // Table columns definition
 const columns = useMemo(() => [
  {
   accessorKey: 'name',
   header: 'SHG Name',
   cell: ({ row }) => (
    <div>
     <div style={styles.shgName}>{row.original.name}</div>
     <div style={styles.shgVillage}>{row.original.village}</div>
    </div>
   ),
  },
  {
   accessorKey: 'taluka',
   header: 'Taluka',
   cell: ({ getValue}) => (
    <span style={styles.talukaBadge}>{getValue()}</span>
   ),
  },
  {
   accessorKey: 'members',
   header: 'Members',
   cell: ({ getValue }) => (
    <div style={styles.centered}>{getValue()}</div>
   ),
  },
  {
   accessorKey: 'activity',
   header: 'Activity',
   cell: ({ getValue }) => (
    <span style={styles.activityBadge}>{getValue()}</span>
   ),
  },
  {
   accessorKey: 'bankLinked',
   header: 'Bank Linked',
   cell: ({ getValue }) => (
    <span style={getValue() ? styles.badgeGreen : styles.badgeGray}>{getValue() ? '✓ Yes' : '✗ No'}</span>
   ),
  },
  {
   accessorKey: 'loanAmount',
   header: 'Loan Amount',
   cell: ({ getValue }) => (
    <div style={styles.centered}>
     { new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,      
     }).format(getValue())}
    </div>
   ),
  },
  {
   accessorKey: 'grade',
   header: 'Grade',
   cell: ({ getValue }) => {
    const grade = getValue();
    const colors = {
     A: { bg: '#f0fdf4', color: '#16a34a' },
     B: { bg: '#eff6ff', color: '#2563eb' },
     C: { bg: '#fff7ed', color: '#f97316' },
     Ungraded: { bg: '#f8fafc', color: '#94a3b8' },
    };
    const c = colors[grade] || colors.Ungraded;
    return (
     <span style={{
      ...styles.gradeBadge,
      background: c.bg,
      color: c.color,
     }}>
      {grade}
     </span>
    );
   },
  },
  {
   id: 'actions',
   header: 'Actions',
   cell: ({ row }) => {
    const shg = row.original;
    const canEdit = role === 'Admin' || (role === 'Officer' && shg.taluka === userTaluka);

    return (
     <div style={styles.actionBtns}>
      <button
       style={styles.btnView}
       onClick={() => navigate(`/shgs/${shg.id}`)}
       title="View Details"
      >
       <Eye size={14} />
      </button>

      { canEdit && (
       <button
        style={styles.btnEdit}
        onClick={() => navigate(`/shgs/edit/${shg.id}`)}
        title="Edit"
       >
        <Pencil size={14} />
       </button>
      )}

      { canEdit && (
       <button
        style={styles.btnDelete}
        onClick={() => handleDelete(shg.id, shg.name)}
        title="Delete"
       >
        <Trash2 size={14} />
       </button>
      )}
     </div>
    );
   },
  },
 ], [ role, userTaluka ]);

 const table = useReactTable({
  data,
  columns,
  state: { globalFilter },
  onGlobalFilterChange: setGlobalFilter,
  getCoreRowModel: getCoreRowModel(),
  getSortedRowModel: getSortedRowModel(),
  getPaginationRowModel: getPaginationRowModel(),
  getFilteredRowModel: getFilteredRowModel(),
  initialState: { pagination: { pageSize: 15 } },
 });

 return (
  <div style={styles.container}>

   {/* Page Header */}
   <div style={styles.pageHeader}>
    <div>
     <h2 style={styles.pageTitle}>SHG Directory</h2>
     <p style={styles.pageSubtitle}>
      { loading ? 'Loading...' : `${data.length} SHGs Found`}
      { role === 'Officer' && ` in {userTaluka} taluka`}
     </p>
    </div>
    <div style={styles.headerActions}>
     {(role === 'Admin' || role === 'Officer') && isTalukaActive && (
      <button style={styles.btnPrimary} onClick={() => navigate('/shgs/add')}>
        <Plus size={16} />
      </button>
     )}
     {role === 'Officer' && !isTalukaActive && (
      <span style={{ padding: '8px 14px', background: '#fef2f2', color: '#dc2626', borderRadius: '8px', fontSize: '13px', fontWeight: '500' }}>
        ⚠️ Your taluka is deactivated
      </span>
     )}
     <button 
      style={styles.btnSecondary}
      onClick={exportExcel}
     >
      <Download size={16} />
      Export Excel
     </button>
    </div>
   </div>

   {/* Messages */}
   { successMsg && <div style={styles.successMsg}>✓ {successMsg}</div>}
   { error && <div style={styles.errorMsg}>⚠ {error}</div>}

   {/* Search and Filter Bar */}
   <div style={styles.filterBar}>
    <div style={styles.searchBox}>
     <Search size={16} style={styles.searchIcon} />
     <input 
      type="text"
      placeholder="Search SHGs by name, village, activity..."
      value={globalFilter}
      onChange={e => setGlobalFilter(e.target.value)}
      style={styles.searchInput}
     />
    </div>

    <button
     style={{
      ...styles.filterToggleBtn,
      background: showFilters || activeFilterCount > 0 ? '#1e3a5f' : 'white',
      color: showFilters || activeFilterCount > 0 ? 'white' : '#475569',
     }}
     onClick={() => setShowFilters(prev => !prev)}
    >
     <Filter size={15} />
     Filters
     { activeFilterCount > 0 && (
      <span style={styles.filterCount}>{activeFilterCount}</span>
     )}
    </button>

    {activeFilterCount > 0 && (
     <button style={styles.clearBtn} onClick={clearFilters}>
      Clear All
     </button>
    )}
   </div>

   {/* Filter Panel */}
   { showFilters && (
    <div style={styles.filterPanel}>
     {/* Taulak filter - hidden for Officers */}
     { role !== 'Officer' && (
      <div style={styles.filterGroup}>
       <label style={styles.filterLabel}>Taluka</label>
       <select
        style={styles.filterSelect}
        value={filters.taluka}
        onChange={e => handleFilterChange('taluka', e.target.value)}
       >
        <option value="">All Talukas</option>
        { talukas.map(t => (
         <option key={t.id} value={t.name}>{t.name}</option>
        ))}
       </select>
      </div>
     )}

     <div style={styles.filterGroup}>
      <label style={styles.filterLabel}>Activity</label>
      <select
       style={styles.filterSelect}
       value={filters.activity}
       onChange={e => handleFilterChange('activity', e.target.value)}
      >
       <option value="">All Activities</option>
       { activities.map(a => (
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
       <option  value="">All Grades</option>
       { GRADES.map(g => (
        <option key={g} value={g}>{ g }</option>
       ))}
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
       <option value="false">not Linked</option>
      </select>
     </div>
    </div>
   )}

   {/* Table */}
   <div style={styles.tableCard}>
    { loading ? (
     <div style={{ padding: '8px' }}>
      {[...Array(8)].map((_,i) => <SkeletonRow key={i} cols={7} />)}
     </div>
    ) : data.length === 0 ? (
     <div style={styles.emptyBox}>
      <div style={styles.emptyIcon}>📋</div>
      <h3 style={styles.emptyTitle}>No SHGs Found</h3>
      <p style={styles.emptySubtitle}>
       { activeFilterCount > 0
         ? 'Try changing or clearing filters'
         : 'No SHGs have been added yet.'
       }
      </p>
      {(role == 'Admin' || role === 'Officer') && (
       <button
        style={styles.btnPrimary}
        onClick={() => navigate('/shgs/add')}
       >
        <Plus size={16} /> Add First SHG
       </button>
      )}
     </div>
    ) : (
     <>

      <div style={styles.tableWrapper}>
       <table style={styles.table}>
        <thead>
         { table.getHeaderGroups().map(hg => (
          <tr key={hg.id}>
           {hg.headers.map(header => (
            <th
             key={header.id}
             style={styles.th}
             onClick={header.column.getToggleSortingHandler()}
            >
             <div style={styles.thContent}>
              { flexRender(
               header.column.columnDef.header,
               header.getContext()
              )}
              { header.column.getIsSorted() === 'asc' && (
               <ChevronUp size={14} />
              )}
              { header.column.getIsSorted() === 'desc' && (
               <ChevronDown size={14} />
              )}
             </div>
            </th>
           ))}
          </tr>
         ))}
        </thead>
        <tbody>
         { table.getRowModel().rows.map((row, i) => (
          <tr
           key={row.id}
           style={i % 2 === 0 ? styles.trEven : styles.trOdd}
          >
           { row.getVisibleCells().map(cell => (
            <td key={cell.id} style={styles.td}>
             { flexRender(
              cell.column.columnDef.cell,
              cell.getContext()
             )}
            </td>
           ))}
          </tr>
         ))}
        </tbody>
       </table>
      </div>

      {/* Pagination */}
      <div style={styles.pagination}>
       <div style={styles.pageInfo}>
        Showing{' '}
        <strong>
         { table.getState().pagination.pageIndex *
           table.getState().pagination.pageSize + 1 }
         {' '}-{' '}
         { Math.min(
          (table.getState().pagination.pageIndex + 1) *
          table.getState().pagination.pageSize,
          table.getFilteredRowModel().rows.length
         )}
        </strong>
        {' '}of{' '}
        <strong>{ table.getFilteredRowModel().rows.length}</strong>
        {' '}SHGs
       </div>

       <div style={styles.pageControls}>
        <button
         style={styles.pageBtn}
         onClick={() => table.previousPage()}
         disabled={!table.getCanPreviousPage()}
        >
         <ChevronLeft size={16} />
        </button>

        { Array.from(
         { length: Math.min(5, table.getPageCount()) },
         (_,i) => {
          const pageIndex = table.getState().pagination.pageIndex;
          const start = Math.max(0, pageIndex - 2);
          const page = start + 1;
          if (page >= table.getPageCount()) return null;
          return (
           <button
            key={page}
            style={{
             ...styles.pageBtn,
             background: page === pageIndex ? '#1e3a5f' : 'white',
             color: page === pageIndex ? 'white' : '#475569',
            }}
            onClick={() => table.setPageIndex(page)}
           >
            { page + 1 }
           </button>
          );
         }
        )}

        <button
         style={styles.pageBtn}
         onClick={() => table.nextPage()}
         disabled={!table.getCanNextPage()}
        >
         <ChevronRight size={16} />
        </button>
       </div>

       <select
        style={styles.pageSizeSelect}
        value={table.getState().pagination.pageSize}
        onChange={e => table.setPageSize(Number(e.target.value))}
       >
        {[10, 15, 25, 50].map(size => (
         <option key={size} value={size}>
          {size} per page
         </option>
        ))}
       </select>
      </div>
     </>
    )}
   </div>

  </div>
 );
};

const styles = {
  container: { display: 'flex', flexDirection: 'column', gap: '20px' },

  pageHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px' },

  pageTitle: { fontSize: '22px', fontWeight: '700', color: '#1e293b' },

  pageSubtitle: { fontSize: '13px', color: '#64748b', marginTop: '4px' },

  headerActions: { display: 'flex', gap: '10px', flexWrap: 'wrap' },

  btnPrimary: { display: 'flex', alignItems: 'center', gap: '6px', padding: '9px 16px', background: '#1e3a5f', color: 'white', border: 'none', borderRadius: '8px', fontSize: '13px', fontWeight: '600', cursor: 'pointer' },

  btnSecondary: { display: 'flex', alignItems: 'center', gap: '6px', padding: '9px 16px', background: 'white', color: '#475569', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '13px', fontWeight: '600', cursor: 'pointer' },

  successMsg: { background: '#f0fdf4', border: '1px solid #bbf7d0', color: '#16a34a', padding: '12px 16px', borderRadius: '8px', fontSize: '13px' },

  errorMsg: { background: '#fef2f2', border: '1px solid #fecaca', color: '#dc2626', padding: '12px 16px', borderRadius: '8px', fontSize: '13px' },

  filterBar: { display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' },

  searchBox: { flex: 1, minWidth: '240px', position: 'relative', display: 'flex', alignItems: 'center' },

  searchIcon: { position: 'absolute', left: '12px', color: '#94a3b8' },

  searchInput: { width: '100%', padding: '9px 12px 9px 36px', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '13px', background: 'white', outline: 'none', boxSizing: 'border-box' },

  filterToggleBtn: { display: 'flex', alignItems: 'center', gap: '6px', padding: '9px 14px', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '13px', fontWeight: '600', cursor: 'pointer' },

  filterCount: { background: '#f97316', color: 'white', borderRadius: '50%', width: '18px', height: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: '700' },

  clearBtn: { padding: '9px 14px', background: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca', borderRadius: '8px', fontSize: '13px', fontWeight: '600', cursor: 'pointer' },

  filterPanel: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px', background: 'white', padding: '16px', borderRadius: '10px', border: '1px solid #e2e8f0' },

  filterGroup: { display: 'flex', flexDirection: 'column', gap: '6px' },

  filterLabel: { fontSize: '12px', fontWeight: '600', color: '#374151' },

  filterSelect: { padding: '8px 10px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '13px', background: 'white', outline: 'none' },

  tableCard: { background: 'white', borderRadius: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.06)', overflow: 'hidden' },

  loadingBox: { padding: '60px', textAlign: 'center', color: '#64748b' },

  emptyBox: { padding: '60px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' },

  emptyIcon: { fontSize: '48px' },

  emptyTitle: { fontSize: '18px', fontWeight: '700', color: '#1e293b' },

  emptySubtitle: { fontSize: '13px', color: '#64748b' },
  tableWrapper: { overflowX: 'auto' },

  table: { width: '100%', borderCollapse: 'collapse', minWidth: '800px' },

  th: { padding: '12px 16px', background: '#1e3a5f', color: 'white', textAlign: 'left', fontSize: '12px', fontWeight: '700', letterSpacing: '0.3px', cursor: 'pointer', whiteSpace: 'nowrap' },

  thContent: { display: 'flex', alignItems: 'center', gap: '4px' },

  trEven: { background: 'white' },

  trOdd: { background: '#f8fafc' },

  td: { padding: '12px 16px', fontSize: '13px', color: '#374151', borderBottom: '1px solid #f1f5f9', verticalAlign: 'middle' },

  shgName: { fontWeight: '600', color: '#1e293b', fontSize: '13px' },

  shgVillage: { fontSize: '11px', color: '#94a3b8', marginTop: '2px' },

  talukaBadge: { background: '#eff6ff', color: '#1d4ed8', padding: '3px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: '600', whiteSpace: 'nowrap' },

  activityBadge: { background: '#fdf4ff', color: '#7c3aed', padding: '3px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: '500' },

  badgeGreen: { background: '#f0fdf4', color: '#16a34a', padding: '3px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: '600' },

  badgeGray: { background: '#f8fafc', color: '#94a3b8', padding: '3px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: '600' },

  gradeBadge: { padding: '3px 10px', borderRadius: '4px', fontSize: '12px', fontWeight: '700' },

  centered: { textAlign: 'center' },

  actionBtns: { display: 'flex', gap: '6px' },

  btnView: { padding: '5px 8px', background: '#eff6ff', color: '#2563eb', border: 'none', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center' },

  btnEdit: { padding: '5px 8px', background: '#f0fdf4', color: '#16a34a', border: 'none', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center' },

  btnDelete: { padding: '5px 8px', background: '#fef2f2', color: '#dc2626', border: 'none', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center' },

  pagination: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 16px', borderTop: '1px solid #f1f5f9', flexWrap: 'wrap', gap: '10px' },

  pageInfo: { fontSize: '13px', color: '#64748b' },

  pageControls: { display: 'flex', gap: '4px' },

  pageBtn: { width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid #e2e8f0', borderRadius: '6px', background: 'white', color: '#475569', cursor: 'pointer', fontSize: '13px', fontWeight: '500' },

  pageSizeSelect: { padding: '6px 10px', border: '1px solid #e2e8f0', borderRadius: '6px', fontSize: '13px', background: 'white' },

};

export default Shglist;