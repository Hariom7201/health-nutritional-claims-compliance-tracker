import React, { useState, useMemo } from 'react';
import { 
  Grid, List, ArrowUpDown, ShieldAlert, FileSpreadsheet, Eye, Plus, ArrowRight
} from 'lucide-react';
import type { Claim, ClaimStatus, User } from '../db/mockDb';

interface RepositoryProps {
  claims: Claim[];
  currentUser: User;
  onSelectClaim: (claim: Claim) => void;
  onOpenCreateModal: () => void;
  onBulkVerify: (ids: string[]) => void;
  onBulkChangeStatus: (ids: string[], newStatus: ClaimStatus) => void;
  onExportCSV: (ids?: string[]) => void;
  searchTerm: string;
  setSearchTerm: (term: string) => void;
}

export const Repository: React.FC<RepositoryProps> = ({
  claims,
  currentUser,
  onSelectClaim,
  onOpenCreateModal,
  onBulkVerify,
  onBulkChangeStatus,
  onExportCSV,
  searchTerm,
  setSearchTerm
}) => {
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');
  
  // Filter states
  const [filterProduct, setFilterProduct] = useState<string>('All');
  const [filterStatus, setFilterStatus] = useState<string>('All');
  const [filterRisk, setFilterRisk] = useState<string>('All');
  const [filterCategory, setFilterCategory] = useState<string>('All');
  
  // Sort states
  const [sortBy, setSortBy] = useState<'title' | 'score' | 'reviewDate'>('title');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  
  // Selection states
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Reset selected checkboxes on filter change
  const clearSelection = () => setSelectedIds([]);

  // Compute filtered & sorted claims
  const processedClaims = useMemo(() => {
    let result = [...claims];

    // 1. Search Query
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(
        c => c.title.toLowerCase().includes(term) ||
             c.statement.toLowerCase().includes(term) ||
             c.productName.toLowerCase().includes(term) ||
             (c.references && c.references.toLowerCase().includes(term))
      );
    }

    // 2. Product Name Filter
    if (filterProduct !== 'All') {
      result = result.filter(c => c.productName === filterProduct);
    }

    // 3. Status Filter
    if (filterStatus !== 'All') {
      result = result.filter(c => c.status === filterStatus);
    }

    // 4. Risk Level Filter
    if (filterRisk !== 'All') {
      result = result.filter(c => c.riskLevel === filterRisk);
    }

    // 5. Claim Category Filter
    if (filterCategory !== 'All') {
      result = result.filter(c => c.claimCategory === filterCategory);
    }

    // 6. Sort
    result.sort((a, b) => {
      let comparison = 0;
      if (sortBy === 'title') {
        comparison = a.title.localeCompare(b.title);
      } else if (sortBy === 'score') {
        comparison = a.confidenceScore - b.confidenceScore;
      } else if (sortBy === 'reviewDate') {
        const dateA = a.reviewDate ? new Date(a.reviewDate).getTime() : 0;
        const dateB = b.reviewDate ? new Date(b.reviewDate).getTime() : 0;
        comparison = dateA - dateB;
      }
      return sortOrder === 'asc' ? comparison : -comparison;
    });

    return result;
  }, [claims, searchTerm, filterProduct, filterStatus, filterRisk, filterCategory, sortBy, sortOrder]);

  // Bulk Actions
  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedIds(processedClaims.map(c => c.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectOne = (id: string) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const toggleSort = (field: 'title' | 'score' | 'reviewDate') => {
    if (sortBy === field) {
      setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  const getStatusBadgeClass = (status: ClaimStatus) => {
    switch (status) {
      case 'Draft': return 'badge-draft';
      case 'Under Review': return 'badge-under-review';
      case 'Approved': return 'badge-approved';
      case 'Rejected': return 'badge-rejected';
      case 'Expired': return 'badge-expired';
      default: return 'badge-archived';
    }
  };

  const getRiskBadgeClass = (risk: string) => {
    switch (risk) {
      case 'low': return 'badge-risk-low';
      case 'medium': return 'badge-risk-medium';
      case 'high': return 'badge-risk-high';
      default: return '';
    }
  };

  const isReadOnly = currentUser.role === 'management';
  const isMarketing = currentUser.role === 'marketing';
  const isCompliance = currentUser.role === 'compliance' || currentUser.role === 'admin';

  return (
    <div className="page-container">
      {/* Header section */}
      <div className="repo-header">
        <div>
          <h1>Claims Repository</h1>
          <p className="subtitle">Audit and manage packaging copy, marketing statements, and label claims.</p>
        </div>
        {!isReadOnly && (
          <button className="btn btn-primary" onClick={onOpenCreateModal}>
            <Plus size={16} /> Submit New Claim
          </button>
        )}
      </div>

      {/* Filter and Control Bar */}
      <div className="card repo-control-bar">
        <div className="filters-grid">
          <div className="filter-item">
            <label>Product</label>
            <select 
              value={filterProduct} 
              onChange={e => { setFilterProduct(e.target.value); clearSelection(); }}
              className="form-select"
            >
              <option value="All">All Oils</option>
              <option value="Groundnut Oil">Groundnut Oil</option>
              <option value="Sesame Oil">Sesame Oil</option>
              <option value="Coconut Oil">Coconut Oil</option>
              <option value="Sunflower Oil">Sunflower Oil</option>
            </select>
          </div>

          <div className="filter-item">
            <label>Status</label>
            <select 
              value={filterStatus} 
              onChange={e => { setFilterStatus(e.target.value); clearSelection(); }}
              className="form-select"
            >
              <option value="All">All Statuses</option>
              <option value="Draft">Draft</option>
              <option value="Under Review">Under Review</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
              <option value="Expired">Expired</option>
              <option value="Archived">Archived</option>
            </select>
          </div>

          <div className="filter-item">
            <label>Risk Rating</label>
            <select 
              value={filterRisk} 
              onChange={e => { setFilterRisk(e.target.value); clearSelection(); }}
              className="form-select"
            >
              <option value="All">All Risks</option>
              <option value="low">Low Risk</option>
              <option value="medium">Medium Risk</option>
              <option value="high">High Risk</option>
            </select>
          </div>

          <div className="filter-item">
            <label>Claim Category</label>
            <select 
              value={filterCategory} 
              onChange={e => { setFilterCategory(e.target.value); clearSelection(); }}
              className="form-select"
            >
              <option value="All">All Categories</option>
              <option value="Health Claim">Health Claim</option>
              <option value="Nutritional Claim">Nutritional Claim</option>
              <option value="Composition Claim">Composition Claim</option>
              <option value="Process Claim">Process Claim</option>
            </select>
          </div>
        </div>

        <div className="view-and-sort">
          <div className="view-toggle">
            <button 
              className={`view-btn ${viewMode === 'table' ? 'active' : ''}`}
              onClick={() => setViewMode('table')}
              title="Table View"
            >
              <List size={18} />
            </button>
            <button 
              className={`view-btn ${viewMode === 'grid' ? 'active' : ''}`}
              onClick={() => setViewMode('grid')}
              title="Grid View"
            >
              <Grid size={18} />
            </button>
          </div>
        </div>
      </div>

      {/* Bulk Actions Floating Bar */}
      {selectedIds.length > 0 && (
        <div className="bulk-actions-bar animate-slide-up">
          <div className="selected-count">
            <strong>{selectedIds.length}</strong> items selected
          </div>
          <div className="bulk-buttons">
            {!isReadOnly && (
              <button 
                className="btn btn-secondary" 
                onClick={() => { onBulkVerify(selectedIds); clearSelection(); }}
              >
                Auto-Verify Selected
              </button>
            )}
            {isCompliance && (
              <>
                <button 
                  className="btn btn-secondary" 
                  onClick={() => { onBulkChangeStatus(selectedIds, 'Approved'); clearSelection(); }}
                >
                  Approve All
                </button>
                <button 
                  className="btn btn-secondary" 
                  onClick={() => { onBulkChangeStatus(selectedIds, 'Rejected'); clearSelection(); }}
                >
                  Reject All
                </button>
              </>
            )}
            {isMarketing && (
              <button 
                className="btn btn-secondary" 
                onClick={() => { onBulkChangeStatus(selectedIds, 'Under Review'); clearSelection(); }}
              >
                Submit for Review
              </button>
            )}
            <button 
              className="btn btn-primary" 
              onClick={() => { onExportCSV(selectedIds); }}
            >
              <FileSpreadsheet size={16} /> Export Selected
            </button>
            <button className="text-btn text-muted-btn" onClick={clearSelection}>
              Deselect All
            </button>
          </div>
        </div>
      )}

      {/* Main Repository Display */}
      {processedClaims.length === 0 ? (
        <div className="card empty-state">
          <ShieldAlert size={48} className="empty-state-icon" />
          <h2>No Claims Found</h2>
          <p>No claims match your filters or search query. Try resetting your criteria or submit a new claim to start auditing.</p>
          <button className="btn btn-secondary" onClick={() => {
            setFilterProduct('All');
            setFilterStatus('All');
            setFilterRisk('All');
            setFilterCategory('All');
            setSearchTerm('');
          }}>
            Clear All Filters
          </button>
        </div>
      ) : viewMode === 'table' ? (
        /* TABLE VIEW */
        <div className="card table-container">
          <table className="repo-table">
            <thead>
              <tr>
                <th className="checkbox-col">
                  <input 
                    type="checkbox" 
                    onChange={handleSelectAll} 
                    checked={processedClaims.length > 0 && selectedIds.length === processedClaims.length}
                  />
                </th>
                <th onClick={() => toggleSort('title')} className="sortable-th">
                  Claim Details <ArrowUpDown size={12} />
                </th>
                <th>Product & Category</th>
                <th onClick={() => toggleSort('score')} className="sortable-th text-center">
                  Score <ArrowUpDown size={12} />
                </th>
                <th>Risk</th>
                <th>Category</th>
                <th>Status</th>
                <th onClick={() => toggleSort('reviewDate')} className="sortable-th">
                  Last Reviewed <ArrowUpDown size={12} />
                </th>
                <th className="actions-col">Action</th>
              </tr>
            </thead>
            <tbody>
              {processedClaims.map(claim => (
                <tr key={claim.id} className={selectedIds.includes(claim.id) ? 'selected-row' : ''}>
                  <td className="checkbox-col">
                    <input 
                      type="checkbox" 
                      checked={selectedIds.includes(claim.id)} 
                      onChange={() => handleSelectOne(claim.id)}
                    />
                  </td>
                  <td className="claim-details-col" onClick={() => onSelectClaim(claim)}>
                    <div className="claim-title-text">{claim.title}</div>
                    <div className="claim-statement-preview">{claim.statement}</div>
                  </td>
                  <td>
                    <div className="product-cell-name">{claim.productName}</div>
                    <div className="product-cell-cat">{claim.productCategory}</div>
                  </td>
                  <td className="text-center font-bold">
                    <span className="score-badge" style={{ color: claim.confidenceScore >= 85 ? 'var(--success)' : claim.confidenceScore >= 60 ? 'var(--warning)' : 'var(--danger)' }}>
                      {claim.confidenceScore}%
                    </span>
                  </td>
                  <td>
                    <span className={`badge ${getRiskBadgeClass(claim.riskLevel)}`}>
                      {claim.riskLevel}
                    </span>
                  </td>
                  <td className="text-secondary text-sm">{claim.claimCategory}</td>
                  <td>
                    <span className={`badge ${getStatusBadgeClass(claim.status)}`}>
                      {claim.status}
                    </span>
                  </td>
                  <td className="text-secondary text-sm">
                    {claim.reviewDate ? new Date(claim.reviewDate).toLocaleDateString() : '—'}
                  </td>
                  <td className="actions-col">
                    <button className="btn btn-secondary btn-icon" onClick={() => onSelectClaim(claim)} title="Open details">
                      <Eye size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        /* GRID VIEW */
        <div className="repo-grid">
          {processedClaims.map(claim => (
            <div 
              key={claim.id} 
              className={`card grid-card ${selectedIds.includes(claim.id) ? 'selected-card' : ''}`}
            >
              <div className="grid-card-header">
                <input 
                  type="checkbox" 
                  checked={selectedIds.includes(claim.id)} 
                  onChange={() => handleSelectOne(claim.id)}
                  className="grid-checkbox"
                />
                <span className={`badge ${getStatusBadgeClass(claim.status)}`}>
                  {claim.status}
                </span>
                <span className={`badge ${getRiskBadgeClass(claim.riskLevel)}`}>
                  {claim.riskLevel}
                </span>
              </div>

              <div className="grid-card-body" onClick={() => onSelectClaim(claim)}>
                <div className="grid-product-badge">
                  {claim.productCategory} • {claim.productName}
                </div>
                <h3>{claim.title}</h3>
                <p className="grid-statement">"{claim.statement}"</p>
                
                <div className="grid-bottom-scores">
                  <div className="grid-score-indicator">
                    <span className="label">Compliance Score</span>
                    <span className="val" style={{ color: claim.confidenceScore >= 85 ? 'var(--success)' : claim.confidenceScore >= 60 ? 'var(--warning)' : 'var(--danger)' }}>
                      {claim.confidenceScore}%
                    </span>
                  </div>
                  {claim.reviewDate && (
                    <div className="grid-date">
                      Reviewed: {new Date(claim.reviewDate).toLocaleDateString()}
                    </div>
                  )}
                </div>
              </div>

              <div className="grid-card-footer">
                <button className="btn btn-secondary text-btn-sm" onClick={() => onSelectClaim(claim)}>
                  View Audit Details <ArrowRight size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
      
      <style>{`
        .repo-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 2rem;
        }

        .repo-control-bar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 1.5rem;
          margin-bottom: 1.5rem;
          padding: 1.25rem;
        }

        .filters-grid {
          display: flex;
          flex-wrap: wrap;
          gap: 1.25rem;
          flex-grow: 1;
        }

        .filter-item {
          display: flex;
          flex-direction: column;
          gap: 0.375rem;
          min-width: 150px;
        }

        .filter-item label {
          font-size: 0.75rem;
          font-weight: 700;
          color: var(--text-muted);
          text-transform: uppercase;
        }

        .view-and-sort {
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .view-toggle {
          display: flex;
          border: 1px solid var(--border-color);
          border-radius: var(--radius-sm);
          overflow: hidden;
          background-color: var(--bg-primary);
        }

        .view-btn {
          background: transparent;
          border: none;
          padding: 0.5rem;
          cursor: pointer;
          color: var(--text-secondary);
          display: flex;
          align-items: center;
          transition: all 0.2s ease;
        }

        .view-btn:hover {
          color: var(--text-primary);
        }

        .view-btn.active {
          background-color: var(--bg-secondary);
          color: var(--primary);
          box-shadow: var(--shadow-sm);
        }

        /* Floating Bulk Actions Bar */
        .bulk-actions-bar {
          position: fixed;
          bottom: 2rem;
          left: calc(260px + 2rem);
          right: 2rem;
          background-color: var(--bg-secondary);
          border: 1px solid var(--primary-border);
          border-radius: var(--radius);
          box-shadow: var(--shadow-lg);
          padding: 1rem 1.5rem;
          display: flex;
          align-items: center;
          justify-content: space-between;
          z-index: 500;
          animation: slide-in-toast 0.3s cubic-bezier(0.16, 1, 0.3, 1);
        }

        .selected-count {
          font-size: 0.875rem;
          color: var(--text-primary);
        }

        .bulk-buttons {
          display: flex;
          gap: 0.75rem;
          align-items: center;
        }

        .text-muted-btn {
          color: var(--text-secondary);
        }

        /* Empty State */
        .empty-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 5rem 2rem;
          text-align: center;
          gap: 1rem;
        }

        .empty-state-icon {
          color: var(--text-muted);
        }

        .empty-state h2 {
          font-size: 1.5rem;
        }

        .empty-state p {
          max-width: 500px;
          color: var(--text-secondary);
          font-size: 0.875rem;
          margin-bottom: 0.5rem;
        }

        /* Table styles */
        .table-container {
          padding: 0;
          overflow-x: auto;
        }

        .repo-table {
          width: 100%;
          border-collapse: collapse;
          text-align: left;
          font-size: 0.875rem;
        }

        .repo-table th, .repo-table td {
          padding: 1rem 1.25rem;
          border-bottom: 1px solid var(--border-color);
        }

        .repo-table th {
          background-color: var(--bg-primary);
          color: var(--text-secondary);
          font-weight: 700;
          font-size: 0.75rem;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          white-space: nowrap;
        }

        .sortable-th {
          cursor: pointer;
          user-select: none;
          transition: color 0.2s ease;
        }

        .sortable-th:hover {
          color: var(--text-primary);
        }

        .sortable-th svg {
          display: inline-block;
          vertical-align: middle;
          margin-left: 0.25rem;
        }

        .checkbox-col {
          width: 48px;
          text-align: center;
        }

        .claim-details-col {
          max-width: 320px;
          cursor: pointer;
        }

        .claim-title-text {
          font-weight: 600;
          color: var(--text-primary);
          margin-bottom: 0.125rem;
        }

        .claim-statement-preview {
          font-size: 0.75rem;
          color: var(--text-secondary);
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .product-cell-name {
          font-weight: 600;
          color: var(--text-primary);
        }

        .product-cell-cat {
          font-size: 0.75rem;
          color: var(--text-secondary);
        }

        .score-badge {
          font-size: 0.95rem;
          font-weight: 700;
        }

        .font-bold {
          font-weight: 700;
        }

        .text-center {
          text-align: center;
        }

        .text-secondary {
          color: var(--text-secondary);
        }

        .text-sm {
          font-size: 0.75rem;
        }

        .actions-col {
          text-align: center;
          width: 80px;
        }

        .selected-row {
          background-color: var(--primary-light);
        }

        /* Grid layout styles */
        .repo-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
          gap: 1.5rem;
        }

        .grid-card {
          display: flex;
          flex-direction: column;
          padding: 1.25rem;
        }

        .grid-card:hover {
          border-color: var(--primary-border);
        }

        .selected-card {
          border-color: var(--primary);
          box-shadow: var(--shadow-md);
          background-color: var(--primary-light);
        }

        .grid-card-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 1rem;
        }

        .grid-checkbox {
          width: 16px;
          height: 16px;
        }

        .grid-card-body {
          flex-grow: 1;
          cursor: pointer;
        }

        .grid-product-badge {
          font-size: 0.75rem;
          font-weight: 600;
          color: var(--text-secondary);
          text-transform: uppercase;
          margin-bottom: 0.375rem;
        }

        .grid-card-body h3 {
          font-size: 1rem;
          font-weight: 700;
          margin-bottom: 0.5rem;
          color: var(--text-primary);
        }

        .grid-statement {
          font-size: 0.8125rem;
          color: var(--text-secondary);
          line-height: 1.4;
          font-style: italic;
          margin-bottom: 1rem;
          display: -webkit-box;
          -webkit-line-clamp: 3;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        .grid-bottom-scores {
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-top: 1px solid var(--border-color);
          padding-top: 0.75rem;
          margin-top: auto;
        }

        .grid-score-indicator {
          display: flex;
          flex-direction: column;
        }

        .grid-score-indicator .label {
          font-size: 0.65rem;
          font-weight: 700;
          color: var(--text-muted);
          text-transform: uppercase;
        }

        .grid-score-indicator .val {
          font-weight: 800;
          font-size: 1rem;
        }

        .grid-date {
          font-size: 0.7rem;
          color: var(--text-muted);
        }

        .grid-card-footer {
          margin-top: 1rem;
          padding-top: 0.75rem;
          border-top: 1px solid var(--border-color);
        }

        .text-btn-sm {
          width: 100%;
          background: transparent;
          color: var(--primary);
          border: 1px dashed var(--border-color);
          padding: 0.5rem;
        }

        .text-btn-sm:hover {
          background-color: var(--bg-primary);
          border-style: solid;
        }
      `}</style>
    </div>
  );
};
