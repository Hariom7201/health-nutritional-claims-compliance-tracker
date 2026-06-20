import React from 'react';
import { 
  FileText, CheckCircle, Clock, AlertOctagon, Calendar, ArrowRight, 
  Download, Plus, RefreshCw, AlertTriangle
} from 'lucide-react';
import type { Claim, AuditLog, User } from '../db/mockDb';

interface DashboardProps {
  claims: Claim[];
  auditLogs: AuditLog[];
  currentUser: User;
  onNavigate: (tab: string) => void;
  onOpenCreateModal: () => void;
  onRunAutoVerifyAll: () => void;
  onSelectClaim: (claim: Claim) => void;
  onExportCSV: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  claims,
  auditLogs,
  currentUser,
  onNavigate,
  onOpenCreateModal,
  onRunAutoVerifyAll,
  onSelectClaim,
  onExportCSV
}) => {
  // Calculations
  const totalClaims = claims.length;
  const approvedClaims = claims.filter(c => c.status === 'Approved').length;
  const pendingClaims = claims.filter(c => c.status === 'Under Review').length;
  const rejectedClaims = claims.filter(c => c.status === 'Rejected').length;
  const expiredClaims = claims.filter(c => c.status === 'Expired').length;
  const draftClaims = claims.filter(c => c.status === 'Draft').length;

  // Organization Compliance Score: average score of all active (non-draft) claims
  const nonDraftClaims = claims.filter(c => c.status !== 'Draft');
  const avgScore = nonDraftClaims.length > 0
    ? Math.round(nonDraftClaims.reduce((sum, c) => sum + c.confidenceScore, 0) / nonDraftClaims.length)
    : 100;

  // Product oil statistics
  const oilTypes = ['Groundnut Oil', 'Sesame Oil', 'Coconut Oil', 'Sunflower Oil'] as const;
  const oilStats = oilTypes.map(oil => {
    const oilClaims = claims.filter(c => c.productName === oil);
    const approvedCount = oilClaims.filter(c => c.status === 'Approved').length;
    const totalCount = oilClaims.length;
    const avgOilScore = oilClaims.length > 0
      ? Math.round(oilClaims.reduce((sum, c) => sum + c.confidenceScore, 0) / oilClaims.length)
      : 0;
    return { name: oil, total: totalCount, approved: approvedCount, score: avgOilScore };
  });

  // Recent activity: last 4 audit logs
  const recentActivity = auditLogs.slice(0, 4);

  // Deadlines: claims with status Expired or expiring soon
  const deadlines = claims
    .filter(c => c.status === 'Expired' || c.status === 'Under Review')
    .slice(0, 3);

  // SVG Chart: Donut Chart Angles
  const statusCounts = [approvedClaims, pendingClaims, rejectedClaims, expiredClaims, draftClaims];
  const statusLabels = ['Approved', 'Under Review', 'Rejected', 'Expired', 'Draft'];
  const statusColors = ['var(--success)', 'var(--warning)', 'var(--danger)', '#6b7280', 'var(--text-muted)'];
  
  const sumCounts = statusCounts.reduce((a, b) => a + b, 0);
  
  // Create cumulative percentage arrays for SVG rendering
  let accumulatedPercent = 0;
  const donutSlices = statusCounts.map((count, index) => {
    if (sumCounts === 0) return null;
    const percentage = count / sumCounts;
    const startPercent = accumulatedPercent;
    accumulatedPercent += percentage;
    
    // Convert percentage to coordinates
    const getCoordinatesForPercent = (percent: number) => {
      const x = Math.cos(2 * Math.PI * percent - Math.PI / 2);
      const y = Math.sin(2 * Math.PI * percent - Math.PI / 2);
      return [x, y];
    };
    
    const [startX, startY] = getCoordinatesForPercent(startPercent);
    const [endX, endY] = getCoordinatesForPercent(accumulatedPercent);
    
    const largeArcFlag = percentage > 0.5 ? 1 : 0;
    
    // Path string
    const radius = 80;
    const pathData = count === sumCounts 
      ? `M 0 -${radius} A ${radius} ${radius} 0 1 1 -0.01 -${radius} Z` 
      : `M 0 0 L ${startX * radius} ${startY * radius} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${endX * radius} ${endY * radius} Z`;
      
    return {
      pathData,
      color: statusColors[index],
      label: statusLabels[index],
      count,
      percent: Math.round(percentage * 100)
    };
  }).filter(Boolean);

  const getComplianceHealthColor = (score: number) => {
    if (score >= 85) return 'var(--success)';
    if (score >= 60) return 'var(--warning)';
    return 'var(--danger)';
  };

  const isReadOnly = currentUser.role === 'management';

  return (
    <div className="page-container">
      {/* Title Header */}
      <div className="dashboard-title-bar">
        <div>
          <h1>Compliance Dashboard</h1>
          <p className="subtitle">Real-time health & nutritional claim audits for Arvi Edibles cooking oils.</p>
        </div>
        <div className="dashboard-actions">
          {!isReadOnly && (
            <button className="btn btn-primary" onClick={onOpenCreateModal}>
              <Plus size={16} /> Add New Claim
            </button>
          )}
          {!isReadOnly && (
            <button className="btn btn-secondary" onClick={onRunAutoVerifyAll}>
              <RefreshCw size={16} /> Run Auto-Verify
            </button>
          )}
          <button className="btn btn-secondary" onClick={onExportCSV}>
            <Download size={16} /> Export Registry
          </button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="metrics-grid">
        <div className="card metric-card">
          <div className="metric-icon bg-info-light">
            <FileText className="text-info" size={24} />
          </div>
          <div className="metric-info">
            <h4>Total Claims</h4>
            <h2>{totalClaims}</h2>
            <span className="metric-footer">Across 4 oil categories</span>
          </div>
        </div>

        <div className="card metric-card">
          <div className="metric-icon bg-success-light">
            <CheckCircle className="text-success" size={24} />
          </div>
          <div className="metric-info">
            <h4>Approved</h4>
            <h2>{approvedClaims}</h2>
            <span className="metric-footer success-text">
              {totalClaims > 0 ? Math.round((approvedClaims / totalClaims) * 100) : 0}% compliance rate
            </span>
          </div>
        </div>

        <div className="card metric-card">
          <div className="metric-icon bg-warning-light">
            <Clock className="text-warning" size={24} />
          </div>
          <div className="metric-info">
            <h4>Pending Review</h4>
            <h2>{pendingClaims}</h2>
            <span className="metric-footer warning-text">Awaiting officer action</span>
          </div>
        </div>

        <div className="card metric-card">
          <div className="metric-icon bg-danger-light">
            <AlertOctagon className="text-danger" size={24} />
          </div>
          <div className="metric-info">
            <h4>Rejected Claims</h4>
            <h2>{rejectedClaims}</h2>
            <span className="metric-footer danger-text">Requires immediate revision</span>
          </div>
        </div>

        <div className="card score-card">
          <div className="score-dial-wrapper">
            <svg width="100" height="100" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="40"
                fill="transparent"
                stroke="var(--border-color)"
                strokeWidth="8"
              />
              <circle
                cx="50"
                cy="50"
                r="40"
                fill="transparent"
                stroke={getComplianceHealthColor(avgScore)}
                strokeWidth="8"
                strokeDasharray={`${2 * Math.PI * 40}`}
                strokeDashoffset={`${2 * Math.PI * 40 * (1 - avgScore / 100)}`}
                strokeLinecap="round"
                transform="rotate(-90 50 50)"
                style={{ transition: 'stroke-dashoffset 0.8s ease' }}
              />
              <text
                x="50"
                y="55"
                textAnchor="middle"
                fontSize="22"
                fontWeight="800"
                fill="var(--text-primary)"
              >
                {avgScore}
              </text>
            </svg>
          </div>
          <div className="score-info">
            <h4>Compliance Score</h4>
            <p>Overall safety rating of active claims</p>
            <span className="score-label" style={{ backgroundColor: getComplianceHealthColor(avgScore) + '1a', color: getComplianceHealthColor(avgScore) }}>
              {avgScore >= 85 ? 'Excellent' : avgScore >= 60 ? 'Moderate Risk' : 'Critical Action Required'}
            </span>
          </div>
        </div>
      </div>

      {/* Main Grid: Charts and Feed */}
      <div className="dashboard-grid">
        {/* Left Side: Charts */}
        <div className="dashboard-charts-column">
          <div className="card chart-card">
            <div className="chart-header">
              <h3>Claim Status Distribution</h3>
              <p>Breakdown of labels and statements by workflow stage</p>
            </div>
            
            <div className="donut-chart-container">
              <div className="donut-svg-wrapper">
                <svg width="200" height="200" viewBox="-100 -100 200 200">
                  {donutSlices.map((slice: any, i) => (
                    <path
                      key={i}
                      d={slice.pathData}
                      fill={slice.color}
                      className="donut-slice"
                      style={{ transformOrigin: '0 0' }}
                    />
                  ))}
                  {/* Center hole for donut effect */}
                  <circle cx="0" cy="0" r="50" fill="var(--bg-secondary)" />
                </svg>
              </div>
              <div className="chart-legend">
                {donutSlices.map((slice: any, i) => (
                  <div key={i} className="legend-item">
                    <span className="legend-dot" style={{ backgroundColor: slice.color }} />
                    <span className="legend-label">{slice.label}</span>
                    <span className="legend-value">{slice.count} ({slice.percent}%)</span>
                  </div>
                ))}
                {sumCounts === 0 && <div className="legend-empty">No claims seeded.</div>}
              </div>
            </div>
          </div>

          <div className="card chart-card">
            <div className="chart-header">
              <h3>Product Oil Compliance</h3>
              <p>Average safety index and claim volume by product type</p>
            </div>
            
            <div className="bar-chart-container">
              {oilStats.map((oil, idx) => (
                <div key={idx} className="bar-chart-row">
                  <div className="bar-label-info">
                    <span className="bar-title">{oil.name}</span>
                    <span className="bar-meta">{oil.approved}/{oil.total} Approved</span>
                  </div>
                  <div className="bar-track-wrapper">
                    <div className="bar-track">
                      <div
                        className="bar-fill"
                        style={{
                          width: `${oil.score}%`,
                          backgroundColor: getComplianceHealthColor(oil.score)
                        }}
                      />
                    </div>
                    <span className="bar-score">{oil.score}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Side: Feed & Deadlines */}
        <div className="dashboard-feed-column">
          {/* Upcoming Deadlines */}
          <div className="card feed-card">
            <div className="card-header-flex">
              <h3>Reviews Requiring Attention</h3>
              <button className="text-link" onClick={() => onNavigate('repository')}>
                View Repository <ArrowRight size={14} />
              </button>
            </div>
            
            <div className="deadlines-list">
              {deadlines.length === 0 ? (
                <div className="empty-feed">
                  <p>No expiring claims require attention.</p>
                </div>
              ) : (
                deadlines.map((claim) => (
                  <div key={claim.id} className="deadline-item" onClick={() => onSelectClaim(claim)}>
                    <div className="deadline-badge-wrapper">
                      {claim.status === 'Expired' ? (
                        <span className="deadline-icon bg-danger-light text-danger">
                          <AlertTriangle size={16} />
                        </span>
                      ) : (
                        <span className="deadline-icon bg-warning-light text-warning">
                          <Calendar size={16} />
                        </span>
                      )}
                    </div>
                    <div className="deadline-info">
                      <h4>{claim.title}</h4>
                      <p>{claim.productName} • {claim.productCategory}</p>
                      <span className="deadline-date text-danger">
                        {claim.status === 'Expired' 
                          ? 'Review Expired' 
                          : `Expires: ${new Date(claim.expiryDate).toLocaleDateString()}`}
                      </span>
                    </div>
                    <div className="deadline-action">
                      <span className="badge badge-risk-high">{claim.confidenceScore}%</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Recent Activity */}
          <div className="card feed-card">
            <div className="card-header-flex">
              <h3>Recent Audit History</h3>
              <button className="text-link" onClick={() => onNavigate('audit')}>
                View Audit Center <ArrowRight size={14} />
              </button>
            </div>
            
            <div className="activity-list">
              {recentActivity.length === 0 ? (
                <div className="empty-feed">
                  <p>No activity logs found.</p>
                </div>
              ) : (
                recentActivity.map((log) => (
                  <div key={log.id} className="activity-item">
                    <div className="activity-line" />
                    <div className="activity-dot" />
                    <div className="activity-info">
                      <div className="activity-meta">
                        <strong>{log.userName}</strong> ({log.userRole})
                        <span className="activity-time">
                          {new Date(log.timestamp).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="activity-desc">
                        {log.action} on <strong>{log.claimTitle}</strong>
                      </p>
                      {log.details && <p className="activity-details">"{log.details}"</p>}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .dashboard-title-bar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 2rem;
        }

        .subtitle {
          color: var(--text-secondary);
          font-size: 0.875rem;
          margin-top: 0.25rem;
        }

        .dashboard-actions {
          display: flex;
          gap: 0.75rem;
        }

        /* Metrics Grid */
        .metrics-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)) 340px;
          gap: 1.5rem;
          margin-bottom: 2rem;
        }

        .metric-card {
          display: flex;
          gap: 1.25rem;
          align-items: center;
        }

        .metric-icon {
          padding: 0.75rem;
          border-radius: var(--radius-sm);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .bg-info-light { background-color: var(--info-light); }
        .text-info { color: var(--info); }
        
        .bg-success-light { background-color: var(--success-light); }
        .text-success { color: var(--success); }

        .bg-warning-light { background-color: var(--warning-light); }
        .text-warning { color: var(--warning); }

        .bg-danger-light { background-color: var(--danger-light); }
        .text-danger { color: var(--danger); }

        .metric-info h4 {
          font-size: 0.75rem;
          font-weight: 700;
          color: var(--text-muted);
          text-transform: uppercase;
          margin-bottom: 0.25rem;
        }

        .metric-info h2 {
          font-size: 1.75rem;
          font-weight: 800;
          line-height: 1.1;
        }

        .metric-footer {
          font-size: 0.75rem;
          color: var(--text-secondary);
          margin-top: 0.25rem;
          display: block;
        }

        .success-text { color: var(--success); font-weight: 600; }
        .warning-text { color: var(--warning); font-weight: 600; }
        .danger-text { color: var(--danger); font-weight: 600; }

        /* Score Card dial */
        .score-card {
          display: flex;
          align-items: center;
          gap: 1.5rem;
          border: 1px solid var(--border-color);
          background: linear-gradient(135deg, var(--bg-secondary), var(--bg-primary));
        }

        .score-dial-wrapper {
          position: relative;
          flex-shrink: 0;
        }

        .score-info {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
        }

        .score-info h4 {
          font-size: 0.875rem;
          font-weight: 700;
          color: var(--text-primary);
        }

        .score-info p {
          font-size: 0.75rem;
          color: var(--text-secondary);
          line-height: 1.3;
        }

        .score-label {
          font-size: 0.7rem;
          font-weight: 700;
          padding: 0.125rem 0.5rem;
          border-radius: 4px;
          width: max-content;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          margin-top: 0.25rem;
        }

        /* Dashboard Grid Layout */
        .dashboard-grid {
          display: grid;
          grid-template-columns: 1.1fr 0.9fr;
          gap: 1.5rem;
        }

        .dashboard-charts-column, .dashboard-feed-column {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        /* Charts styling */
        .chart-card {
          display: flex;
          flex-direction: column;
        }

        .chart-header {
          margin-bottom: 1.5rem;
          border-bottom: 1px solid var(--border-color);
          padding-bottom: 0.75rem;
        }

        .chart-header h3 {
          font-size: 1rem;
          font-weight: 700;
        }

        .chart-header p {
          font-size: 0.75rem;
          color: var(--text-secondary);
          margin-top: 0.125rem;
        }

        /* Donut SVG style */
        .donut-chart-container {
          display: flex;
          align-items: center;
          justify-content: space-around;
          gap: 1rem;
          flex-grow: 1;
        }

        .donut-slice {
          transition: transform 0.2s ease;
          cursor: pointer;
        }

        .donut-slice:hover {
          transform: scale(1.05);
        }

        .chart-legend {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .legend-item {
          display: flex;
          align-items: center;
          gap: 0.625rem;
          font-size: 0.8125rem;
        }

        .legend-dot {
          width: 10px;
          height: 10px;
          border-radius: 50%;
        }

        .legend-label {
          color: var(--text-secondary);
          min-width: 100px;
        }

        .legend-value {
          font-weight: 700;
          color: var(--text-primary);
        }

        .legend-empty {
          color: var(--text-muted);
          font-size: 0.75rem;
        }

        /* Horizontal Bar Chart */
        .bar-chart-container {
          display: flex;
          flex-direction: column;
          gap: 1.125rem;
          padding: 0.25rem 0;
        }

        .bar-chart-row {
          display: flex;
          flex-direction: column;
          gap: 0.375rem;
        }

        .bar-label-info {
          display: flex;
          justify-content: space-between;
          font-size: 0.8125rem;
        }

        .bar-title {
          font-weight: 600;
          color: var(--text-primary);
        }

        .bar-meta {
          font-size: 0.75rem;
          color: var(--text-muted);
        }

        .bar-track-wrapper {
          display: flex;
          align-items: center;
          gap: 0.875rem;
        }

        .bar-track {
          flex-grow: 1;
          height: 8px;
          background-color: var(--border-color);
          border-radius: 4px;
          overflow: hidden;
        }

        .bar-fill {
          height: 100%;
          border-radius: 4px;
          transition: width 0.8s cubic-bezier(0.16, 1, 0.3, 1);
        }

        .bar-score {
          font-size: 0.75rem;
          font-weight: 700;
          width: 32px;
          text-align: right;
          color: var(--text-primary);
        }

        /* Feeds and lists */
        .card-header-flex {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1.25rem;
          border-bottom: 1px solid var(--border-color);
          padding-bottom: 0.75rem;
        }

        .card-header-flex h3 {
          font-size: 1rem;
          font-weight: 700;
        }

        .text-link {
          background: transparent;
          border: none;
          color: var(--primary);
          font-size: 0.75rem;
          font-weight: 600;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 0.25rem;
        }

        .text-link:hover {
          text-decoration: underline;
        }

        .deadlines-list {
          display: flex;
          flex-direction: column;
          gap: 0.875rem;
        }

        .deadline-item {
          display: flex;
          align-items: center;
          gap: 0.875rem;
          padding: 0.75rem;
          border: 1px solid var(--border-color);
          border-radius: var(--radius-sm);
          cursor: pointer;
          transition: border-color 0.2s ease, background-color 0.2s ease;
        }

        .deadline-item:hover {
          border-color: var(--primary-border);
          background-color: var(--bg-primary);
        }

        .deadline-badge-wrapper {
          flex-shrink: 0;
        }

        .deadline-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 0.5rem;
          border-radius: 50%;
        }

        .deadline-info {
          flex-grow: 1;
        }

        .deadline-info h4 {
          font-size: 0.8125rem;
          font-weight: 600;
          color: var(--text-primary);
        }

        .deadline-info p {
          font-size: 0.75rem;
          color: var(--text-secondary);
        }

        .deadline-date {
          font-size: 0.7rem;
          font-weight: 600;
          display: block;
          margin-top: 0.125rem;
        }

        .deadline-action {
          flex-shrink: 0;
        }

        .activity-list {
          display: flex;
          flex-direction: column;
          gap: 1.125rem;
          padding-left: 0.5rem;
          position: relative;
        }

        .activity-item {
          display: flex;
          position: relative;
          gap: 1rem;
        }

        .activity-line {
          position: absolute;
          left: 4px;
          top: 12px;
          bottom: -22px;
          width: 2px;
          background-color: var(--border-color);
        }

        .activity-item:last-child .activity-line {
          display: none;
        }

        .activity-dot {
          width: 10px;
          height: 10px;
          border-radius: 50%;
          background-color: var(--primary);
          border: 2px solid var(--bg-secondary);
          margin-top: 0.25rem;
          z-index: 2;
          box-shadow: 0 0 0 2px var(--primary-border);
        }

        .activity-info {
          flex-grow: 1;
        }

        .activity-meta {
          font-size: 0.75rem;
          color: var(--text-secondary);
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 0.125rem;
        }

        .activity-time {
          color: var(--text-muted);
        }

        .activity-desc {
          font-size: 0.8125rem;
          color: var(--text-primary);
        }

        .activity-details {
          font-size: 0.75rem;
          color: var(--text-muted);
          font-style: italic;
          background-color: var(--bg-primary);
          padding: 0.25rem 0.5rem;
          border-radius: 4px;
          margin-top: 0.25rem;
          border-left: 2px solid var(--border-color);
        }

        .empty-feed {
          text-align: center;
          padding: 2rem;
          color: var(--text-muted);
          font-size: 0.75rem;
        }

        @media (max-width: 1024px) {
          .dashboard-grid {
            grid-template-columns: 1fr;
          }
          .metrics-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};
