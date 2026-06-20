import React from 'react';
import { 
  FileText, Calendar, Download, Printer, 
  TrendingUp, Award, AlertOctagon, Users
} from 'lucide-react';
import type { Claim, AuditLog } from '../db/mockDb';

interface AnalyticsProps {
  claims: Claim[];
  auditLogs: AuditLog[];
  onExportCSV: () => void;
}

export const Analytics: React.FC<AnalyticsProps> = ({
  claims,
  auditLogs,
  onExportCSV
}) => {
  // 1. Claim status counts
  const approved = claims.filter(c => c.status === 'Approved').length;
  const expired = claims.filter(c => c.status === 'Expired').length;
  const total = claims.length;

  // 2. Risk analysis counts
  let highRisk = 0;
  let medRisk = 0;
  let lowRisk = 0;
  
  // Categorized warnings count
  let missingReferencesCount = 0;
  let prohibitedKeywordsCount = 0;
  let missingLinksCount = 0;
  let coconutOilConflicts = 0;

  claims.forEach(c => {
    if (c.riskLevel === 'high') highRisk++;
    else if (c.riskLevel === 'medium') medRisk++;
    else lowRisk++;

    c.warnings.forEach(w => {
      const lower = w.toLowerCase();
      if (lower.includes('reference')) missingReferencesCount++;
      if (lower.includes('prohibited') || lower.includes('medical') || lower.includes('curative')) prohibitedKeywordsCount++;
      if (lower.includes('link') || lower.includes('url')) missingLinksCount++;
      if (lower.includes('coconut')) coconutOilConflicts++;
    });
  });

  // 3. Product metrics
  const oilTypes = ['Groundnut Oil', 'Sesame Oil', 'Coconut Oil', 'Sunflower Oil'] as const;
  const productPerformance = oilTypes.map(oil => {
    const oilClaims = claims.filter(c => c.productName === oil);
    const approvedCount = oilClaims.filter(c => c.status === 'Approved').length;
    const totalCount = oilClaims.length;
    const avgScore = oilClaims.length > 0
      ? Math.round(oilClaims.reduce((sum, c) => sum + c.confidenceScore, 0) / oilClaims.length)
      : 100;
    
    let riskLabel = 'Low';
    let riskColor = 'var(--success)';
    if (avgScore < 60) { riskLabel = 'High'; riskColor = 'var(--danger)'; }
    else if (avgScore < 85) { riskLabel = 'Medium'; riskColor = 'var(--warning)'; }

    return {
      name: oil,
      total: totalCount,
      approved: approvedCount,
      score: avgScore,
      riskLabel,
      riskColor
    };
  });

  // 4. Operator productivity (number of audit logs per operator)
  const operatorMap: { [name: string]: { count: number, role: string } } = {};
  auditLogs.forEach(log => {
    if (!operatorMap[log.userName]) {
      operatorMap[log.userName] = { count: 0, role: log.userRole };
    }
    operatorMap[log.userName].count++;
  });
  const operators = Object.keys(operatorMap).map(name => ({
    name,
    actions: operatorMap[name].count,
    role: operatorMap[name].role
  })).sort((a, b) => b.actions - a.actions);

  // SVG Line Chart coordinates for Monthly Review trends (Mocked)
  // X: Jan - Jun. Y: Score or Count
  const monthlyData = [
    { month: 'Jan', count: 2, score: 90 },
    { month: 'Feb', count: 3, score: 85 },
    { month: 'Mar', count: 4, score: 88 },
    { month: 'Apr', count: 5, score: 91 },
    { month: 'May', count: 6, score: 79 },
    { month: 'Jun', count: claims.length, score: Math.round(claims.reduce((s, c) => s + c.confidenceScore, 0) / claims.length) || 80 }
  ];

  // Draw SVG points
  const chartWidth = 500;
  const chartHeight = 150;
  const padding = 30;
  
  const points = monthlyData.map((d, i) => {
    const x = padding + (i * (chartWidth - 2 * padding)) / (monthlyData.length - 1);
    // score 0 - 100 mapped to chartHeight - padding
    const y = chartHeight - padding - ((d.score - 40) * (chartHeight - 2 * padding)) / 60; // 40-100 scale
    return { x, y, month: d.month, score: d.score };
  });

  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="page-container printable-report-page">
      {/* Header section */}
      <div className="analytics-header no-print">
        <div>
          <h1>Reports & Analytics</h1>
          <p className="subtitle">Enterprise compliance analytics, risk matrices, and product reviews.</p>
        </div>
        <div className="analytics-actions">
          <button className="btn btn-secondary" onClick={handlePrint}>
            <Printer size={16} /> Print Report
          </button>
          <button className="btn btn-primary" onClick={onExportCSV}>
            <Download size={16} /> Export Registry
          </button>
        </div>
      </div>

      {/* Print only title banner */}
      <div className="print-only audit-print-title">
        <h1>ARVI EDIBLES COMPLIANCE PERFORMANCE REPORT</h1>
        <p>Generated: {new Date().toLocaleDateString()} | Compliance Rating: {Math.round(claims.reduce((s,c) => s+c.confidenceScore, 0)/claims.length) || 100}%</p>
      </div>

      {/* Analytics Summary Cards */}
      <div className="analytics-summary-grid">
        <div className="card summary-box">
          <div className="summary-icon bg-success-light text-success">
            <Award size={20} />
          </div>
          <div className="summary-info">
            <span className="label">Compliance Score</span>
            <h3>{Math.round(claims.reduce((s,c) => s+c.confidenceScore, 0)/claims.length) || 100}%</h3>
            <span className="desc">FSSAI Standard safety benchmark</span>
          </div>
        </div>

        <div className="card summary-box">
          <div className="summary-icon bg-info-light text-info">
            <FileText size={20} />
          </div>
          <div className="summary-info">
            <span className="label">Approved Claims Ratio</span>
            <h3>{total > 0 ? Math.round((approved / total) * 100) : 0}%</h3>
            <span className="desc">{approved} of {total} claims signed off</span>
          </div>
        </div>

        <div className="card summary-box">
          <div className="summary-icon bg-danger-light text-danger">
            <AlertOctagon size={20} />
          </div>
          <div className="summary-info">
            <span className="label">High Risk Violations</span>
            <h3>{highRisk}</h3>
            <span className="desc">Curative or uncertified copy drafts</span>
          </div>
        </div>

        <div className="card summary-box">
          <div className="summary-icon bg-warning-light text-warning">
            <Calendar size={20} />
          </div>
          <div className="summary-info">
            <span className="label">Expired Reviews</span>
            <h3>{expired}</h3>
            <span className="desc">Awaiting re-validation audits</span>
          </div>
        </div>
      </div>

      {/* Charts section */}
      <div className="analytics-charts-grid">
        {/* Trend chart */}
        <div className="card analytics-chart-card">
          <div className="chart-title-flex">
            <h3>Compliance Score Trends</h3>
            <span className="badge badge-under-review"><TrendingUp size={12} /> H1 2026</span>
          </div>
          <p className="chart-sub">Monthly average safety index (Jan - Jun)</p>

          <div className="trend-svg-container">
            <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="trend-svg">
              {/* Grid Lines */}
              <line x1={padding} y1={padding} x2={chartWidth - padding} y2={padding} stroke="var(--border-color)" strokeDasharray="3 3" />
              <line x1={padding} y1={chartHeight / 2} x2={chartWidth - padding} y2={chartHeight / 2} stroke="var(--border-color)" strokeDasharray="3 3" />
              <line x1={padding} y1={chartHeight - padding} x2={chartWidth - padding} y2={chartHeight - padding} stroke="var(--border-color)" />

              {/* Line path */}
              <path d={linePath} fill="none" stroke="var(--primary)" strokeWidth="3" strokeLinecap="round" />

              {/* Data points */}
              {points.map((p, idx) => (
                <g key={idx}>
                  <circle cx={p.x} cy={p.y} r="5" fill="var(--bg-secondary)" stroke="var(--primary)" strokeWidth="3" />
                  {/* Tooltip score text */}
                  <text x={p.x} y={p.y - 10} textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--text-primary)">
                    {p.score}%
                  </text>
                  {/* X Axis labels */}
                  <text x={p.x} y={chartHeight - 10} textAnchor="middle" fontSize="10" fontWeight="600" fill="var(--text-secondary)">
                    {p.month}
                  </text>
                </g>
              ))}
            </svg>
          </div>
        </div>

        {/* Product safety analysis */}
        <div className="card analytics-chart-card">
          <h3>Oil Type Performance Registry</h3>
          <p className="chart-sub">Safety indexing and claim distributions across Arvi brand product range</p>
          
          <table className="performance-table">
            <thead>
              <tr>
                <th>Oil Name</th>
                <th className="text-center">Claims</th>
                <th className="text-center">Approved</th>
                <th className="text-center">Avg Score</th>
                <th>Risk Rating</th>
              </tr>
            </thead>
            <tbody>
              {productPerformance.map((p, idx) => (
                <tr key={idx}>
                  <td><strong>{p.name}</strong></td>
                  <td className="text-center">{p.total}</td>
                  <td className="text-center">{p.approved}</td>
                  <td className="text-center font-bold">{p.score}%</td>
                  <td>
                    <span className="performance-risk-indicator" style={{ color: p.riskColor, fontWeight: 700 }}>
                      ● {p.riskLabel}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bottom rows: Risk and Operator */}
      <div className="analytics-details-grid">
        {/* Risk Analysis Card */}
        <div className="card details-panel">
          <div className="details-header">
            <AlertOctagon size={18} className="text-danger" />
            <h3>Regulatory Risk Analysis</h3>
          </div>
          <p className="details-sub">Distribution of warnings triggered by the Compliance Verification Engine</p>

          <div className="warning-breakdown-list">
            <div className="warning-breakdown-item">
              <span className="warn-title">Prohibited Medical / Curative Claims</span>
              <div className="warn-meter-row">
                <div className="warn-meter"><div className="warn-meter-fill bg-danger" style={{ width: `${Math.min(100, prohibitedKeywordsCount * 25)}%` }} /></div>
                <span className="warn-count">{prohibitedKeywordsCount} instances</span>
              </div>
            </div>

            <div className="warning-breakdown-item">
              <span className="warn-title">Missing Peer-Reviewed References</span>
              <div className="warn-meter-row">
                <div className="warn-meter"><div className="warn-meter-fill bg-warning" style={{ width: `${Math.min(100, missingReferencesCount * 20)}%` }} /></div>
                <span className="warn-count">{missingReferencesCount} instances</span>
              </div>
            </div>

            <div className="warning-breakdown-item">
              <span className="warn-title">Missing Autoritative Source Links (PubMed/DOI)</span>
              <div className="warn-meter-row">
                <div className="warn-meter"><div className="warn-meter-fill bg-info" style={{ width: `${Math.min(100, missingLinksCount * 20)}%` }} /></div>
                <span className="warn-count">{missingLinksCount} instances</span>
              </div>
            </div>

            <div className="warning-breakdown-item">
              <span className="warn-title">Saturated Fat / Coconut Oil Heart Conflicts</span>
              <div className="warn-meter-row">
                <div className="warn-meter"><div className="warn-meter-fill bg-danger" style={{ width: `${Math.min(100, coconutOilConflicts * 30)}%` }} /></div>
                <span className="warn-count">{coconutOilConflicts} instances</span>
              </div>
            </div>
          </div>
        </div>

        {/* Team Productivity Card */}
        <div className="card details-panel">
          <div className="details-header">
            <Users size={18} className="text-primary" />
            <h3>Team Action Audit Metrics</h3>
          </div>
          <p className="details-sub">Workload contribution of verified compliance logs by operator</p>

          <table className="productivity-table">
            <thead>
              <tr>
                <th>Operator Name</th>
                <th>Role</th>
                <th className="text-center">Actions Logged</th>
              </tr>
            </thead>
            <tbody>
              {operators.map((op, idx) => (
                <tr key={idx}>
                  <td><strong>{op.name}</strong></td>
                  <td className="text-capitalize">{op.role}</td>
                  <td className="text-center font-bold">{op.actions}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <style>{`
        .analytics-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 2rem;
        }

        .analytics-actions {
          display: flex;
          gap: 0.75rem;
        }

        /* Summary box row */
        .analytics-summary-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
          gap: 1.5rem;
          margin-bottom: 2rem;
        }

        .summary-box {
          display: flex;
          align-items: center;
          gap: 1.25rem;
        }

        .summary-icon {
          padding: 0.75rem;
          border-radius: var(--radius-sm);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .summary-info {
          display: flex;
          flex-direction: column;
        }

        .summary-info .label {
          font-size: 0.7rem;
          font-weight: 700;
          color: var(--text-muted);
          text-transform: uppercase;
        }

        .summary-info h3 {
          font-size: 1.5rem;
          font-weight: 800;
          line-height: 1.1;
          margin: 0.125rem 0;
        }

        .summary-info .desc {
          font-size: 0.72rem;
          color: var(--text-secondary);
        }

        /* Charts grid */
        .analytics-charts-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1.5rem;
          margin-bottom: 2rem;
        }

        .analytics-chart-card h3 {
          font-size: 1rem;
          font-weight: 700;
        }

        .chart-title-flex {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .chart-sub {
          font-size: 0.75rem;
          color: var(--text-secondary);
          margin-bottom: 1.25rem;
        }

        /* SVG Line Graph styles */
        .trend-svg-container {
          padding: 0.5rem 0;
        }

        .trend-svg {
          width: 100%;
          height: auto;
          overflow: visible;
        }

        /* Performance Table */
        .performance-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 0.8125rem;
          text-align: left;
        }

        .performance-table th, .performance-table td {
          padding: 0.75rem 0.5rem;
          border-bottom: 1px solid var(--border-color);
        }

        .performance-table th {
          color: var(--text-secondary);
          font-weight: 700;
          font-size: 0.7rem;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .performance-risk-indicator {
          font-size: 0.8125rem;
        }

        /* Details section grids */
        .analytics-details-grid {
          display: grid;
          grid-template-columns: 1.1fr 0.9fr;
          gap: 1.5rem;
        }

        .details-panel {
          display: flex;
          flex-direction: column;
        }

        .details-header {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          margin-bottom: 0.25rem;
        }

        .details-header h3 {
          font-size: 1rem;
          font-weight: 700;
        }

        .details-sub {
          font-size: 0.75rem;
          color: var(--text-secondary);
          margin-bottom: 1.5rem;
        }

        /* Warning Breakdown meters */
        .warning-breakdown-list {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .warning-breakdown-item {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
        }

        .warn-title {
          font-size: 0.8125rem;
          font-weight: 600;
          color: var(--text-primary);
        }

        .warn-meter-row {
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .warn-meter {
          flex-grow: 1;
          height: 6px;
          background-color: var(--border-color);
          border-radius: 3px;
          overflow: hidden;
        }

        .warn-meter-fill {
          height: 100%;
          border-radius: 3px;
        }

        .bg-danger { background-color: var(--danger); }
        .bg-warning { background-color: var(--warning); }
        .bg-info { background-color: var(--info); }

        .warn-count {
          font-size: 0.75rem;
          font-weight: 700;
          color: var(--text-secondary);
          width: 80px;
          text-align: right;
        }

        /* Productivity table */
        .productivity-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 0.8125rem;
        }

        .productivity-table th, .productivity-table td {
          padding: 0.75rem 0.5rem;
          border-bottom: 1px solid var(--border-color);
          text-align: left;
        }

        .productivity-table th {
          color: var(--text-secondary);
          font-weight: 700;
          font-size: 0.7rem;
          text-transform: uppercase;
        }

        .text-capitalize {
          text-transform: capitalize;
        }

        @media (max-width: 1024px) {
          .analytics-charts-grid, .analytics-details-grid {
            grid-template-columns: 1fr;
          }
        }

        @media print {
          .no-print {
            display: none !important;
          }
          
          body {
            background: #ffffff !important;
            color: #000000 !important;
          }

          .app-container {
            grid-template-columns: 1fr !important;
          }

          .main-content {
            height: auto !important;
            overflow: visible !important;
          }

          .page-container {
            padding: 0 !important;
            margin: 0 !important;
            max-width: 100% !important;
          }

          .card {
            border: none !important;
            box-shadow: none !important;
            padding: 1.5rem 0 !important;
            border-bottom: 1px solid #e5e7eb !important;
          }
          
          .analytics-summary-grid {
            grid-template-columns: 1fr 1fr 1fr 1fr !important;
            gap: 1rem !important;
            margin-bottom: 2rem !important;
          }

          .analytics-charts-grid {
            grid-template-columns: 1fr 1fr !important;
            gap: 1.5rem !important;
          }

          .analytics-details-grid {
            grid-template-columns: 1.1fr 0.9fr !important;
            gap: 1.5rem !important;
          }

          .print-only {
            display: block !important;
          }
        }
      `}</style>
    </div>
  );
};
