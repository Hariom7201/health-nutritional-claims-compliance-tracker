import React, { useState, useMemo } from 'react';
import { Search, Printer, FileDown, ArrowUpDown } from 'lucide-react';
import type { AuditLog, User } from '../db/mockDb';

interface AuditCenterProps {
  auditLogs: AuditLog[];
  currentUser: User;
  onExportLogsCSV: () => void;
}

export const AuditCenter: React.FC<AuditCenterProps> = ({
  auditLogs,
  currentUser,
  onExportLogsCSV
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterAction, setFilterAction] = useState<string>('All');
  const [filterRole, setFilterRole] = useState<string>('All');
  
  // Sort direction
  const [sortAsc, setSortAsc] = useState(false); // Default: newest first (descending)

  const processedLogs = useMemo(() => {
    let result = [...auditLogs];

    // Search filter
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(
        log => log.userName.toLowerCase().includes(term) ||
               log.claimTitle.toLowerCase().includes(term) ||
               log.action.toLowerCase().includes(term) ||
               (log.details && log.details.toLowerCase().includes(term))
      );
    }

    // Action filter
    if (filterAction !== 'All') {
      result = result.filter(log => log.action === filterAction);
    }

    // Role filter
    if (filterRole !== 'All') {
      result = result.filter(log => log.userRole === filterRole);
    }

    // Sort order
    result.sort((a, b) => {
      const timeA = new Date(a.timestamp).getTime();
      const timeB = new Date(b.timestamp).getTime();
      return sortAsc ? timeA - timeB : timeB - timeA;
    });

    return result;
  }, [auditLogs, searchTerm, filterAction, filterRole, sortAsc]);

  const handlePrint = () => {
    window.print();
  };

  const getRoleBadgeClass = (role: string) => {
    switch (role) {
      case 'admin': return 'role-admin';
      case 'compliance': return 'role-compliance';
      case 'marketing': return 'role-marketing';
      case 'management': return 'role-management';
      default: return '';
    }
  };

  const getActionBadgeClass = (action: string) => {
    switch (action) {
      case 'Created Claim': return 'action-create';
      case 'Updated Claim': return 'action-update';
      case 'Status Transition': return 'action-transition';
      case 'Auto-Verified': return 'action-verify';
      default: return 'action-system';
    }
  };

  return (
    <div className="page-container printable-audit-page">
      {/* Title block */}
      <div className="audit-header no-print">
        <div>
          <h1>Audit Center</h1>
          <p className="subtitle">Inspection-ready compliance logs documenting history, status changes, and operator details.</p>
        </div>
        <div className="audit-actions">
          <button className="btn btn-secondary" onClick={handlePrint}>
            <Printer size={16} /> Print Audit Trail
          </button>
          <button className="btn btn-secondary" onClick={onExportLogsCSV}>
            <FileDown size={16} /> Export Logs (CSV)
          </button>
        </div>
      </div>

      {/* Print-only title */}
      <div className="print-only audit-print-title">
        <h1>ARVI EDIBLES COMPLIANCE AUDIT TRAIL</h1>
        <p>Generated on: {new Date().toLocaleString()} | Requested by: {currentUser.name} ({currentUser.role})</p>
        <p className="print-disclaimer">CONFIDENTIAL - FOR INTERNAL COMPLIANCE AND REGULATORY INSPECTION PURPOSES ONLY</p>
      </div>

      {/* Filter bar */}
      <div className="card audit-control-bar no-print">
        <div className="audit-filters">
          <div className="filter-search-input">
            <Search size={18} className="search-icon" />
            <input 
              type="text" 
              placeholder="Search audit trail..."
              className="search-input"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="filter-select-group">
            <select 
              value={filterAction} 
              onChange={e => setFilterAction(e.target.value)}
              className="form-select"
            >
              <option value="All">All Actions</option>
              <option value="Created Claim">Created Claim</option>
              <option value="Updated Claim">Updated Claim</option>
              <option value="Status Transition">Status Transition</option>
              <option value="Auto-Verified">Auto-Verified</option>
              <option value="Bulk Action">Bulk Action</option>
              <option value="Deleted Claim">Deleted Claim</option>
            </select>

            <select 
              value={filterRole} 
              onChange={e => setFilterRole(e.target.value)}
              className="form-select"
            >
              <option value="All">All Roles</option>
              <option value="admin">Administrator</option>
              <option value="compliance">Compliance Officer</option>
              <option value="marketing">Marketing Team</option>
              <option value="management">Management</option>
            </select>
          </div>
        </div>

        <button 
          className="btn btn-secondary sort-toggle-btn"
          onClick={() => setSortAsc(!sortAsc)}
        >
          <ArrowUpDown size={14} /> 
          <span>{sortAsc ? 'Oldest First' : 'Newest First'}</span>
        </button>
      </div>

      {/* Audit list container */}
      <div className="card table-container">
        <table className="audit-table">
          <thead>
            <tr>
              <th>Timestamp</th>
              <th>Operator</th>
              <th>Action Type</th>
              <th>Target Claim Title</th>
              <th>Detailed History Notes</th>
            </tr>
          </thead>
          <tbody>
            {processedLogs.length === 0 ? (
              <tr>
                <td colSpan={5} className="text-center text-muted">
                  No matching audit logs found.
                </td>
              </tr>
            ) : (
              processedLogs.map(log => (
                <tr key={log.id}>
                  <td className="time-col">
                    <div className="date-str">{new Date(log.timestamp).toLocaleDateString()}</div>
                    <div className="time-str">
                      {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                    </div>
                  </td>
                  <td className="operator-col">
                    <div className="operator-name">{log.userName}</div>
                    <span className={`operator-role-badge ${getRoleBadgeClass(log.userRole)}`}>
                      {log.userRole}
                    </span>
                  </td>
                  <td className="action-col">
                    <span className={`action-badge ${getActionBadgeClass(log.action)}`}>
                      {log.action}
                    </span>
                  </td>
                  <td className="target-col">
                    <div className="claim-id-text">{log.claimId.toUpperCase()}</div>
                    <div className="claim-title-text">{log.claimTitle}</div>
                  </td>
                  <td className="notes-col">
                    {log.details ? (
                      <span className="log-details-text">"{log.details}"</span>
                    ) : (
                      <span className="text-muted">—</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <style>{`
        .audit-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 2rem;
        }

        .audit-actions {
          display: flex;
          gap: 0.75rem;
        }

        .audit-control-bar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 1rem;
          margin-bottom: 1.5rem;
          gap: 1.5rem;
        }

        .audit-filters {
          display: flex;
          align-items: center;
          gap: 1.25rem;
          flex-grow: 1;
        }

        .filter-search-input {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          background-color: var(--bg-primary);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-sm);
          padding: 0.5rem 0.875rem;
          width: 280px;
        }

        .filter-select-group {
          display: flex;
          gap: 0.75rem;
        }

        .sort-toggle-btn {
          gap: 0.375rem;
        }

        /* Audit table styling */
        .audit-table {
          width: 100%;
          border-collapse: collapse;
          text-align: left;
          font-size: 0.8125rem;
        }

        .audit-table th, .audit-table td {
          padding: 0.875rem 1rem;
          border-bottom: 1px solid var(--border-color);
        }

        .audit-table th {
          background-color: var(--bg-primary);
          color: var(--text-secondary);
          font-weight: 700;
          font-size: 0.75rem;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .time-col {
          width: 110px;
          white-space: nowrap;
        }

        .date-str {
          font-weight: 600;
          color: var(--text-primary);
        }

        .time-str {
          font-size: 0.7rem;
          color: var(--text-muted);
        }

        .operator-col {
          width: 140px;
        }

        .operator-name {
          font-weight: 600;
          color: var(--text-primary);
          margin-bottom: 0.125rem;
        }

        .operator-role-badge {
          font-size: 0.65rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.025em;
          padding: 0.125rem 0.375rem;
          border-radius: 4px;
        }

        .operator-role-badge.role-admin { background-color: rgba(34, 197, 94, 0.15); color: var(--success); }
        .operator-role-badge.role-compliance { background-color: rgba(56, 189, 248, 0.15); color: var(--info); }
        .operator-role-badge.role-marketing { background-color: rgba(251, 191, 36, 0.15); color: var(--warning); }
        .operator-role-badge.role-management { background-color: rgba(168, 85, 247, 0.15); color: #a855f7; }

        .action-col {
          width: 130px;
        }

        .action-badge {
          font-size: 0.7rem;
          font-weight: 700;
          padding: 0.25rem 0.5rem;
          border-radius: 12px;
          text-transform: uppercase;
        }

        .action-badge.action-create { background-color: #ecfdf5; color: #10b981; }
        .action-badge.action-update { background-color: #eff6ff; color: #3b82f6; }
        .action-badge.action-transition { background-color: #fffbeb; color: #f59e0b; }
        .action-badge.action-verify { background-color: #ecfeff; color: #06b6d4; }
        .action-badge.action-system { background-color: #f3f4f6; color: #6b7280; }

        .target-col {
          max-width: 200px;
        }

        .claim-id-text {
          font-size: 0.7rem;
          font-weight: 700;
          color: var(--text-muted);
        }

        .claim-title-text {
          font-weight: 600;
          color: var(--text-primary);
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .notes-col {
          max-width: 300px;
        }

        .log-details-text {
          font-style: italic;
          color: var(--text-secondary);
        }

        /* PRINT STYLING */
        .print-only {
          display: none;
        }

        @media print {
          body {
            background: #ffffff !important;
            color: #000000 !important;
          }
          
          .no-print, .sidebar, .top-header, .audit-control-bar {
            display: none !important;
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
            padding: 0 !important;
          }

          .table-container {
            overflow: visible !important;
          }

          .audit-table th {
            background-color: #f3f4f6 !important;
            color: #000000 !important;
            border-bottom: 2px solid #000000 !important;
          }

          .audit-table td {
            border-bottom: 1px solid #e5e7eb !important;
            color: #000000 !important;
          }

          .print-only {
            display: block !important;
          }

          .audit-print-title {
            margin-bottom: 2rem;
            text-align: center;
            border-bottom: 2px double #000000;
            padding-bottom: 1rem;
          }

          .audit-print-title h1 {
            font-size: 1.75rem;
            margin-bottom: 0.5rem;
          }

          .print-disclaimer {
            font-weight: 700;
            color: red;
            margin-top: 0.5rem;
            font-size: 0.8rem;
          }
        }
      `}</style>
    </div>
  );
};
