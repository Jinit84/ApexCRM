import React from 'react';
import { Users, CheckCircle, TrendingUp } from 'lucide-react';

export const DashboardStats = ({ stats = {} }) => {
  const { totalLeads = 0, conversionRate = 0, statusCounts = {} } = stats;

  const activeLeadsCount = 
    (statusCounts.New || 0) + 
    (statusCounts.Contacted || 0) + 
    (statusCounts.Qualified || 0);

  // SVG Ring values
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (conversionRate / 100) * circumference;

  // Status mapping for progress bar displays
  const statuses = [
    { label: 'New', count: statusCounts.New || 0, color: 'var(--primary-accent)', styleKey: 'badge-new' },
    { label: 'Contacted', count: statusCounts.Contacted || 0, color: 'rgb(192, 132, 252)', styleKey: 'badge-contacted' },
    { label: 'Qualified', count: statusCounts.Qualified || 0, color: 'rgb(251, 191, 36)', styleKey: 'badge-qualified' },
    { label: 'Converted', count: statusCounts.Converted || 0, color: 'rgb(52, 211, 153)', styleKey: 'badge-converted' },
    { label: 'Lost', count: statusCounts.Lost || 0, color: 'rgb(248, 113, 113)', styleKey: 'badge-lost' }
  ];

  return (
    <div className="dashboard-stats">
      {/* Metric Cards */}
      <div className="kpi-grid">
        {/* Total Leads Card */}
        <div className="stat-card">
          <div className="stat-header">
            <span className="stat-title">Total Leads</span>
            <div className="stat-icon-wrapper">
              <Users className="stat-icon" />
            </div>
          </div>
          <div>
            <div className="stat-value">{totalLeads}</div>
            <div className="stat-subtext">Registered contacts in database</div>
          </div>
        </div>

        {/* Active Pipeline Card */}
        <div className="stat-card">
          <div className="stat-header">
            <span className="stat-title">Active Pipeline</span>
            <div className="stat-icon-wrapper">
              <TrendingUp className="stat-icon" style={{ color: 'rgb(192, 132, 252)' }} />
            </div>
          </div>
          <div>
            <div className="stat-value">{activeLeadsCount}</div>
            <div className="stat-subtext">New, Contacted, & Qualified</div>
          </div>
        </div>

        {/* Converted Leads Card */}
        <div className="stat-card">
          <div className="stat-header">
            <span className="stat-title">Converted Leads</span>
            <div className="stat-icon-wrapper">
              <CheckCircle className="stat-icon" style={{ color: 'rgb(52, 211, 153)' }} />
            </div>
          </div>
          <div>
            <div className="stat-value">{statusCounts.Converted || 0}</div>
            <div className="stat-subtext">Successfully won contracts</div>
          </div>
        </div>
      </div>

      {/* Conversion & Breakdown Panel */}
      <div className="status-breakdown-card">
        <h3 className="breakdown-title">
          Lead Distribution & Conversion
        </h3>
        
        <div className="chart-layout">
          {/* SVG Progress Ring */}
          <div className="svg-ring-container">
            <svg className="svg-ring" width="130" height="130">
              <circle
                className="svg-ring-circle-bg"
                cx="65"
                cy="65"
                r={radius}
              />
              <circle
                className="svg-ring-circle-fg"
                cx="65"
                cy="65"
                r={radius}
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
              />
            </svg>
            <div className="svg-ring-center-text">
              <span className="ring-percent">{conversionRate}%</span>
              <span className="ring-label">Converted</span>
            </div>
          </div>

          {/* Breakdown progress listings */}
          <div className="chart-legend">
            {statuses.map((s) => {
              const percentage = totalLeads > 0 ? ((s.count / totalLeads) * 100).toFixed(0) : 0;
              return (
                <div key={s.label} className="legend-item">
                  <div className="legend-label">
                    <span className="status-dot" style={{ backgroundColor: s.color }}></span>
                    <span>{s.label}</span>
                  </div>
                  <span className="legend-value">{s.count} <span style={{ fontWeight: 400, color: 'var(--text-muted)', fontSize: '11px' }}>({percentage}%)</span></span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
export default DashboardStats;
