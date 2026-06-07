import React, { useState, useEffect, useRef } from 'react';
import { Plus, Sun, Moon, Search, RefreshCw } from 'lucide-react';
import DashboardStats from './components/DashboardStats';
import LeadTable from './components/LeadTable';
import LeadForm from './components/LeadForm';
import LeadInspect from './components/LeadInspect';
import DeleteConfirmModal from './components/DeleteConfirmModal';
import { ToastContainer } from './components/Toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './components/Login';
import './styles/App.css';

const API_BASE_URL = 'http://localhost:5000/api/leads';

const AppContent = () => {
  const { user, token, loading: authLoading, logout } = useAuth();

  // App UI/Theme State
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');
  
  // Modals & Sidebars State
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingLead, setEditingLead] = useState(null);
  const [inspectingLead, setInspectingLead] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Deletion Confirmation & Toast Notification States
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deletingLeadTarget, setDeletingLeadTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [toasts, setToasts] = useState([]);

  // Backend Data Sync State
  const [leads, setLeads] = useState([]);
  const [stats, setStats] = useState({
    totalLeads: 0,
    statusCounts: { New: 0, Contacted: 0, Qualified: 0, Converted: 0, Lost: 0 },
    conversionRate: 0,
    recentActivity: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filtered Leads Totals & Pages State for accurate pagination
  const [totalLeadsCount, setTotalLeadsCount] = useState(0);
  const [totalPagesCount, setTotalPagesCount] = useState(1);

  // Table Filters & Pagination State
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [order, setOrder] = useState('desc');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  // Ref for debouncing search inputs
  const searchTimeoutRef = useRef(null);

  // Initialize and persist theme
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  // Debounce search text
  useEffect(() => {
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }
    
    searchTimeoutRef.current = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1); // Reset to first page when filtering
    }, 400);

    return () => clearTimeout(searchTimeoutRef.current);
  }, [search]);

  // Fetch Leads whenever filters, sorts, pages, or token change
  useEffect(() => {
    if (token) {
      fetchLeads();
    }
  }, [debouncedSearch, statusFilter, sortBy, order, page, limit, startDate, endDate, token]);

  // Fetch Stats on mount, token change, or data modifications
  useEffect(() => {
    if (token) {
      fetchStats();
    }
  }, [token]);

  const fetchLeads = async () => {
    setLoading(true);
    setError(null);
    try {
      const queryParams = new URLSearchParams({
        search: debouncedSearch,
        status: statusFilter,
        sortBy,
        order,
        page,
        limit,
        startDate,
        endDate
      }).toString();

      const response = await fetch(`${API_BASE_URL}?${queryParams}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      
      if (response.ok && data.success) {
        setLeads(data.leads);
        setTotalLeadsCount(data.totalLeads);
        setTotalPagesCount(data.totalPages);
      } else {
        throw new Error(data.message || 'Failed to fetch leads database.');
      }
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/stats`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      if (response.ok && data.success) {
        setStats(data.data);
      }
    } catch (err) {
      console.error('Error fetching stats:', err);
    }
  };

  // Toast notification handlers
  const showToast = (message, type = 'success') => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
  };

  const handleCloseToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const handleSaveLead = async (formData) => {
    setIsSubmitting(true);
    try {
      let url = API_BASE_URL;
      let method = 'POST';

      if (editingLead) {
        url = `${API_BASE_URL}/${editingLead._id}`;
        method = 'PUT';
      }

      const response = await fetch(url, {
        method,
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });
      const data = await response.json();

      if (response.ok && data.success) {
        // Refresh tables and stats
        fetchLeads();
        fetchStats();
        // Reset states
        setIsFormOpen(false);
        setEditingLead(null);
        showToast(editingLead ? 'Lead updated successfully' : 'Lead created successfully', 'success');
      } else {
        // Throw error payload so the form component can map field messages
        throw data;
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // Custom Confirm Delete Handlers
  const handleRequestDelete = (lead) => {
    setDeletingLeadTarget(lead);
    setDeleteError('');
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!deletingLeadTarget) return;
    setIsDeleting(true);
    setDeleteError('');
    try {
      const response = await fetch(`${API_BASE_URL}/${deletingLeadTarget._id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();

      if (response.ok && data.success) {
        fetchLeads();
        fetchStats();
        setIsDeleteModalOpen(false);
        setDeletingLeadTarget(null);
        showToast('Lead deleted successfully', 'success');
      } else {
        throw new Error(data.message || 'Unable to delete lead. Please try again.');
      }
    } catch (err) {
      console.error(err);
      setDeleteError('Unable to delete lead. Please try again.');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleSort = (field) => {
    if (sortBy === field) {
      setOrder(order === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setOrder('asc');
    }
    setPage(1); // reset to page 1 on sorting
  };

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  if (authLoading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', flexDirection: 'column', gap: '16px', background: 'var(--bg-app)' }}>
        <RefreshCw size={48} className="stat-icon" style={{ animation: 'spin 1.5s linear infinite', color: 'var(--primary-accent)' }} />
        <p style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>Verifying secure session...</p>
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  return (
    <div className="app-container">
      {/* Header */}
      <header className="app-header">
        <div className="brand">
          <svg className="brand-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
            <path d="M16 3.13a4 4 0 0 1 0 7.75" />
          </svg>
          <h1>ApexCRM</h1>
        </div>
        
        <div className="header-actions">
          {/* User profile avatar and details */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginRight: '8px', borderRight: '1px solid var(--border-color)', paddingRight: '16px' }}>
            <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'var(--primary-accent)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', fontWeight: 700 }}>
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', textAlign: 'left' }}>
              <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)', lineHeight: '1.2' }}>{user.name}</span>
              <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Authenticated User</span>
            </div>
          </div>

          {/* Light/Dark Toggle */}
          <button className="btn-icon" onClick={toggleTheme} title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} mode`}>
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          
          {/* Refresh Data */}
          <button className="btn-icon" onClick={() => { fetchLeads(); fetchStats(); }} title="Refresh Database">
            <RefreshCw size={18} />
          </button>
          
          {/* Add New Lead */}
          <button className="btn btn-primary" onClick={() => { setEditingLead(null); setIsFormOpen(true); }}>
            <Plus size={16} /> Add New Lead
          </button>

          {/* Log Out */}
          <button className="btn btn-secondary" onClick={logout} style={{ padding: '8px 12px', fontSize: '12px' }} title="Log Out">
            Log Out
          </button>
        </div>
      </header>

      {/* KPI Dashboard stats */}
      <DashboardStats stats={stats} />

      {/* Database Controls (Filter & Search) */}
      <div className="filter-bar">
        <div className="search-wrapper">
          <Search className="search-icon" />
          <input
            type="text"
            className="search-input"
            placeholder="Search leads by name, email, or company..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="filter-controls">
          {/* Date range filter */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>From:</span>
            <input
              type="date"
              className="input-date"
              value={startDate}
              onChange={(e) => { setStartDate(e.target.value); setPage(1); }}
            />
            <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>To:</span>
            <input
              type="date"
              className="input-date"
              value={endDate}
              onChange={(e) => { setPage(1); setEndDate(e.target.value); }}
            />
            {(startDate || endDate) && (
              <button
                className="btn btn-secondary"
                style={{ padding: '8px 12px', minWidth: 'auto', fontSize: '12px' }}
                onClick={() => { setStartDate(''); setEndDate(''); setPage(1); }}
              >
                Clear
              </button>
            )}
          </div>

          {/* Status Filter */}
          <select
            className="select-custom"
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
          >
            <option value="">All Statuses</option>
            <option value="New">Status: New</option>
            <option value="Contacted">Status: Contacted</option>
            <option value="Qualified">Status: Qualified</option>
            <option value="Converted">Status: Converted</option>
            <option value="Lost">Status: Lost</option>
          </select>
        </div>
      </div>

      {/* Main CRM Grid table */}
      {error ? (
        <div style={{ textAlign: 'center', padding: '40px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', borderRadius: '12px', color: '#ef4444' }}>
          <h3>Data Fetch Error</h3>
          <p>{error}</p>
        </div>
      ) : loading && leads.length === 0 ? (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '300px', flexDirection: 'column', gap: '16px' }}>
          <RefreshCw size={36} className="stat-icon" style={{ animation: 'spin 1.5s linear infinite' }} />
          <p style={{ color: 'var(--text-secondary)' }}>Syncing CRM database...</p>
        </div>
      ) : (
        <LeadTable
          leads={leads}
          totalLeads={totalLeadsCount}
          totalPages={totalPagesCount}
          currentPage={page}
          limit={limit}
          sortBy={sortBy}
          order={order}
          onSort={handleSort}
          onPageChange={setPage}
          onLimitChange={(newLimit) => { setLimit(newLimit); setPage(1); }}
          onEdit={(lead) => { setEditingLead(lead); setIsFormOpen(true); }}
          onDelete={handleRequestDelete}
          onInspect={(lead) => setInspectingLead(lead)}
        />
      )}

      {/* slide-over form modal */}
      {isFormOpen && (
        <LeadForm
          lead={editingLead}
          onClose={() => { setIsFormOpen(false); setEditingLead(null); }}
          onSave={handleSaveLead}
          isSubmitting={isSubmitting}
        />
      )}

      {/* slide-over inspect drawer */}
      {inspectingLead && (
        <LeadInspect
          lead={inspectingLead}
          onClose={() => setInspectingLead(null)}
        />
      )}

      {/* Custom Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => { if (!isDeleting) setIsDeleteModalOpen(false); }}
        onConfirm={handleConfirmDelete}
        leadName={deletingLeadTarget?.name || ''}
        companyName={deletingLeadTarget?.company || ''}
        isDeleting={isDeleting}
        error={deleteError}
      />

      {/* Toast Notification Container */}
      <ToastContainer toasts={toasts} onClose={handleCloseToast} />
    </div>
  );
};

export const App = () => (
  <AuthProvider>
    <AppContent />
  </AuthProvider>
);

export default App;
