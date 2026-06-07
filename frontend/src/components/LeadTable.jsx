import React from 'react';
import { Eye, Edit3, Trash2, ArrowUpDown, Inbox } from 'lucide-react';

export const LeadTable = ({ 
  leads = [], 
  totalLeads = 0, 
  totalPages = 1, 
  currentPage = 1, 
  limit = 10,
  sortBy = 'createdAt', 
  order = 'desc',
  onSort,
  onPageChange,
  onLimitChange,
  onEdit,
  onDelete,
  onInspect
}) => {
  
  const handleSortClick = (field) => {
    onSort(field);
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'New': return <span className="badge badge-new"><span className="status-dot"></span>New</span>;
      case 'Contacted': return <span className="badge badge-contacted"><span className="status-dot"></span>Contacted</span>;
      case 'Qualified': return <span className="badge badge-qualified"><span className="status-dot"></span>Qualified</span>;
      case 'Converted': return <span className="badge badge-converted"><span className="status-dot"></span>Converted</span>;
      case 'Lost': return <span className="badge badge-lost"><span className="status-dot"></span>Lost</span>;
      default: return <span className="badge">{status}</span>;
    }
  };

  // Calculate row indexes for info label
  const fromIndex = totalLeads === 0 ? 0 : (currentPage - 1) * limit + 1;
  const toIndex = Math.min(currentPage * limit, totalLeads);

  // Generate page numbers array to render
  const pageNumbers = [];
  for (let i = 1; i <= totalPages; i++) {
    pageNumbers.push(i);
  }

  return (
    <div className="table-container">
      {leads.length === 0 ? (
        <div className="table-empty">
          <Inbox className="empty-icon" />
          <h3>No Leads Found</h3>
          <p>Try refining your search queries or adding a new lead profile.</p>
        </div>
      ) : (
        <>
          <div style={{ overflowX: 'auto' }}>
            <table className="leads-table">
              <thead>
                <tr>
                  <th onClick={() => handleSortClick('name')}>
                    <div className="th-content">
                      Name <ArrowUpDown size={14} />
                    </div>
                  </th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th onClick={() => handleSortClick('company')}>
                    <div className="th-content">
                      Company <ArrowUpDown size={14} />
                    </div>
                  </th>
                  <th onClick={() => handleSortClick('status')}>
                    <div className="th-content">
                      Status <ArrowUpDown size={14} />
                    </div>
                  </th>
                  <th onClick={() => handleSortClick('createdAt')}>
                    <div className="th-content">
                      Created Date <ArrowUpDown size={14} />
                    </div>
                  </th>
                  <th style={{ cursor: 'default' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {leads.map((lead) => (
                  <tr key={lead._id}>
                    <td>
                      <strong style={{ display: 'block', fontWeight: 600 }}>{lead.name}</strong>
                    </td>
                    <td>{lead.email}</td>
                    <td style={{ whiteSpace: 'nowrap' }}>{lead.phone}</td>
                    <td>{lead.company}</td>
                    <td>{getStatusBadge(lead.status)}</td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      {new Date(lead.createdAt).toLocaleDateString(undefined, {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric'
                      })}
                    </td>
                    <td>
                      <div className="action-cell">
                        <button 
                          className="btn-table-action" 
                          onClick={() => onInspect(lead)} 
                          title="Inspect Notes"
                        >
                          <Eye size={16} />
                        </button>
                        <button 
                          className="btn-table-action" 
                          onClick={() => onEdit(lead)} 
                          title="Edit Details"
                        >
                          <Edit3 size={16} />
                        </button>
                        <button 
                          className="btn-table-action delete" 
                          onClick={() => onDelete(lead)} 
                          title="Delete Lead"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          <div className="pagination-panel">
            <div className="page-info">
              Showing <strong>{fromIndex}</strong> to <strong>{toIndex}</strong> of <strong>{totalLeads}</strong> leads
            </div>
            
            <div className="pagination-buttons">
              {/* Limit Selector */}
              <select
                className="select-custom"
                style={{ padding: '6px 28px 6px 10px', fontSize: '12px', borderRadios: '6px' }}
                value={limit}
                onChange={(e) => onLimitChange(Number(e.target.value))}
              >
                <option value={5}>5 per page</option>
                <option value={10}>10 per page</option>
                <option value={25}>25 per page</option>
                <option value={50}>50 per page</option>
              </select>

              <button 
                className="btn-page" 
                onClick={() => onPageChange(currentPage - 1)}
                disabled={currentPage === 1}
              >
                Prev
              </button>

              {pageNumbers.map((num) => (
                <button
                  key={num}
                  className={`btn-page ${currentPage === num ? 'active' : ''}`}
                  onClick={() => onPageChange(num)}
                >
                  {num}
                </button>
              ))}

              <button 
                className="btn-page" 
                onClick={() => onPageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
              >
                Next
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
export default LeadTable;
