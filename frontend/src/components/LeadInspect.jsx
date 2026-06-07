import React from 'react';
import { X, Calendar, Phone, Mail, Building, Tag } from 'lucide-react';

export const LeadInspect = ({ lead, onClose }) => {
  if (!lead) return null;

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

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="drawer-container" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <h2 className="drawer-title">Inspect Lead Details</h2>
          <button className="btn-icon" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className="drawer-body">
          <div className="inspect-grid">
            
            {/* Name */}
            <div className="inspect-item">
              <div className="inspect-label">Name</div>
              <div className="inspect-value">{lead.name}</div>
            </div>

            {/* Email */}
            <div className="inspect-item">
              <div className="inspect-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Mail size={12} /> Email Address
              </div>
              <div className="inspect-value">
                <a href={`mailto:${lead.email}`} style={{ color: 'var(--primary-accent)', textDecoration: 'none' }}>
                  {lead.email}
                </a>
              </div>
            </div>

            {/* Phone */}
            <div className="inspect-item">
              <div className="inspect-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Phone size={12} /> Phone Number
              </div>
              <div className="inspect-value">{lead.phone}</div>
            </div>

            {/* Company */}
            <div className="inspect-item">
              <div className="inspect-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Building size={12} /> Company Name
              </div>
              <div className="inspect-value">{lead.company}</div>
            </div>

            {/* Status */}
            <div className="inspect-item">
              <div className="inspect-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Tag size={12} /> Status
              </div>
              <div style={{ marginTop: '4px' }}>
                {getStatusBadge(lead.status)}
              </div>
            </div>

            {/* Created Date */}
            <div className="inspect-item">
              <div className="inspect-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Calendar size={12} /> Registered On
              </div>
              <div className="inspect-value">
                {new Date(lead.createdAt).toLocaleString(undefined, {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </div>
            </div>

            {/* Lead Creator */}
            <div className="inspect-item">
              <div className="inspect-label">Lead Creator</div>
              <div className="inspect-value" style={{ fontFamily: 'monospace', fontSize: '13px' }}>
                {lead.createdBy ? `User (${lead.createdBy})` : 'Legacy / System'}
              </div>
            </div>

            {/* Last Updated */}
            <div className="inspect-item">
              <div className="inspect-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Calendar size={12} /> Last Updated
              </div>
              <div className="inspect-value">
                {new Date(lead.updatedAt || lead.createdAt).toLocaleString(undefined, {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </div>
            </div>

            {/* Notes */}
            <div className="inspect-item" style={{ borderBottom: 'none' }}>
              <div className="inspect-label">Follow-up Notes</div>
              <div className="inspect-notes-box">
                {lead.notes ? (
                  lead.notes.split('\n').map((para, i) => (
                    <p key={i} style={{ marginBottom: i < lead.notes.split('\n').length - 1 ? '12px' : '0' }}>
                      {para}
                    </p>
                  ))
                ) : (
                  <span style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>
                    No notes recorded for this lead.
                  </span>
                )}
              </div>
            </div>

          </div>
        </div>

        <div className="drawer-footer">
          <button className="btn btn-secondary" onClick={onClose} style={{ width: '100%' }}>
            Close Details Drawer
          </button>
        </div>
      </div>
    </div>
  );
};
export default LeadInspect;
