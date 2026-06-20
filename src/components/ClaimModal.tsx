import React, { useState, useEffect, useMemo } from 'react';
import { 
  X, AlertTriangle, CheckCircle, RefreshCw, Send, Check, 
  BookOpen, ExternalLink
} from 'lucide-react';
import type { Claim, ClaimStatus, User, AuditLog } from '../db/mockDb';
import { verifyClaim } from '../utils/verificationEngine';

interface ClaimModalProps {
  claim: Claim | null;
  isOpen: boolean;
  onClose: () => void;
  currentUser: User;
  onSave: (updatedClaim: Claim, reason: string) => void;
  onTransitionStatus: (id: string, newStatus: ClaimStatus, reason: string) => void;
  auditLogs: AuditLog[];
}

export const ClaimModal: React.FC<ClaimModalProps> = ({
  claim,
  isOpen,
  onClose,
  currentUser,
  onSave,
  onTransitionStatus,
  auditLogs
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [reasonText, setReasonText] = useState('');
  const [showReasonField, setShowReasonField] = useState(false);
  const [nextPendingStatus, setNextPendingStatus] = useState<ClaimStatus | null>(null);

  // Form State
  const [formTitle, setFormTitle] = useState('');
  const [formStatement, setFormStatement] = useState('');
  const [formProductName, setFormProductName] = useState<'Groundnut Oil' | 'Sesame Oil' | 'Coconut Oil' | 'Sunflower Oil'>('Groundnut Oil');
  const [formProductCategory, setFormProductCategory] = useState<'Wood-Pressed' | 'Cold-Pressed'>('Cold-Pressed');
  const [formClaimCategory, setFormClaimCategory] = useState<'Health Claim' | 'Nutritional Claim' | 'Composition Claim' | 'Process Claim'>('Nutritional Claim');
  const [formEvidence, setFormEvidence] = useState('');
  const [formReferences, setFormReferences] = useState('');
  const [formSourceLinks, setFormSourceLinks] = useState('');
  const [formNotes, setFormNotes] = useState('');

  // Synchronize form when claim changes
  useEffect(() => {
    if (claim) {
      setFormTitle(claim.title);
      setFormStatement(claim.statement);
      setFormProductName(claim.productName);
      setFormProductCategory(claim.productCategory);
      setFormClaimCategory(claim.claimCategory);
      setFormEvidence(claim.evidence);
      setFormReferences(claim.references);
      setFormSourceLinks(claim.sourceLinks);
      setFormNotes(claim.notes || '');
      setIsEditing(claim.status === 'Draft' && currentUser.role !== 'management');
    }
    setShowReasonField(false);
    setReasonText('');
    setNextPendingStatus(null);
  }, [claim, isOpen, currentUser]);

  // Compute live verification results as the user types
  const liveVerification = useMemo(() => {
    return verifyClaim(
      formTitle,
      formStatement,
      formProductName,
      formClaimCategory,
      formEvidence,
      formReferences,
      formSourceLinks,
      claim?.reviewDate || undefined
    );
  }, [
    formTitle, formStatement, formProductName, formClaimCategory, 
    formEvidence, formReferences, formSourceLinks, claim
  ]);

  if (!isOpen || !claim) return null;

  // Filter audit logs for this specific claim
  const claimHistory = auditLogs.filter(log => log.claimId === claim.id);

  const handleSaveClick = (e: React.FormEvent) => {
    e.preventDefault();
    const updatedClaim: Claim = {
      ...claim,
      title: formTitle,
      statement: formStatement,
      productName: formProductName,
      productCategory: formProductCategory,
      claimCategory: formClaimCategory,
      evidence: formEvidence,
      references: formReferences,
      sourceLinks: formSourceLinks,
      notes: formNotes,
      confidenceScore: liveVerification.score,
      riskLevel: liveVerification.riskLevel,
      warnings: liveVerification.warnings,
      recommendations: liveVerification.recommendations
    };
    onSave(updatedClaim, 'Updated claim metadata and evidence.');
    setIsEditing(false);
  };

  const triggerStatusTransition = (status: ClaimStatus) => {
    setNextPendingStatus(status);
    setShowReasonField(true);
  };

  const handleConfirmTransition = () => {
    if (!nextPendingStatus) return;
    if (!reasonText.trim()) return;

    onTransitionStatus(claim.id, nextPendingStatus, reasonText);
    setShowReasonField(false);
    setReasonText('');
    setNextPendingStatus(null);
  };

  // Role permissions checks
  const isAdmin = currentUser.role === 'admin';
  const isCompliance = currentUser.role === 'compliance';
  const isMarketing = currentUser.role === 'marketing';
  const isReadOnly = currentUser.role === 'management';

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

  const getRiskColor = (level: string) => {
    if (level === 'high') return 'var(--danger)';
    if (level === 'medium') return 'var(--warning)';
    return 'var(--success)';
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="drawer-content" onClick={e => e.stopPropagation()}>
        {/* Drawer Header */}
        <div className="drawer-header">
          <div className="drawer-title-area">
            <span className={`badge ${getStatusBadgeClass(claim.status)}`}>
              {claim.status}
            </span>
            <h2>{claim.id.toUpperCase()}: {claim.title}</h2>
          </div>
          <button className="close-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="drawer-body">
          <div className="drawer-layout-grid">
            
            {/* Left column: Claim Form / Editor */}
            <div className="drawer-form-column">
              {isEditing ? (
                <form onSubmit={handleSaveClick} className="claim-edit-form">
                  <div className="form-group">
                    <label className="form-label">Claim Title</label>
                    <input 
                      type="text" 
                      className="form-input"
                      value={formTitle}
                      onChange={e => setFormTitle(e.target.value)}
                      required
                    />
                  </div>

                  <div className="form-row-2">
                    <div className="form-group">
                      <label className="form-label">Product Name</label>
                      <select 
                        className="form-select"
                        value={formProductName}
                        onChange={e => setFormProductName(e.target.value as any)}
                      >
                        <option value="Groundnut Oil">Groundnut Oil</option>
                        <option value="Sesame Oil">Sesame Oil</option>
                        <option value="Coconut Oil">Coconut Oil</option>
                        <option value="Sunflower Oil">Sunflower Oil</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Category</label>
                      <select 
                        className="form-select"
                        value={formProductCategory}
                        onChange={e => setFormProductCategory(e.target.value as any)}
                      >
                        <option value="Wood-Pressed">Wood-Pressed</option>
                        <option value="Cold-Pressed">Cold-Pressed</option>
                      </select>
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Claim Category</label>
                    <select 
                      className="form-select"
                      value={formClaimCategory}
                      onChange={e => setFormClaimCategory(e.target.value as any)}
                    >
                      <option value="Health Claim">Health Claim</option>
                      <option value="Nutritional Claim">Nutritional Claim</option>
                      <option value="Composition Claim">Composition Claim</option>
                      <option value="Process Claim">Process Claim</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Claim Statement</label>
                    <textarea 
                      className="form-textarea"
                      value={formStatement}
                      onChange={e => setFormStatement(e.target.value)}
                      rows={3}
                      placeholder="Write the exact claim statement text..."
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Supporting Scientific Evidence</label>
                    <textarea 
                      className="form-textarea"
                      value={formEvidence}
                      onChange={e => setFormEvidence(e.target.value)}
                      rows={4}
                      placeholder="Explain physiological support, lab testing parameters..."
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Scientific References</label>
                    <textarea 
                      className="form-textarea"
                      value={formReferences}
                      onChange={e => setFormReferences(e.target.value)}
                      rows={2}
                      placeholder="Citation details (e.g. Journal of Nutrition, 2026)..."
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Source Links</label>
                    <input 
                      type="text" 
                      className="form-input"
                      value={formSourceLinks}
                      onChange={e => setFormSourceLinks(e.target.value)}
                      placeholder="https://pubmed.ncbi.nlm.nih.gov/..."
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Notes</label>
                    <textarea 
                      className="form-textarea"
                      value={formNotes}
                      onChange={e => setFormNotes(e.target.value)}
                      rows={2}
                    />
                  </div>

                  <div className="form-actions">
                    <button type="submit" className="btn btn-primary">
                      Save Changes
                    </button>
                    <button 
                      type="button" 
                      className="btn btn-secondary"
                      onClick={() => setIsEditing(false)}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                /* READ-ONLY / METADATA VIEWER */
                <div className="claim-read-view">
                  <div className="read-section">
                    <h4>Claim Statement</h4>
                    <p className="statement-text">"{claim.statement}"</p>
                  </div>

                  <div className="read-meta-grid">
                    <div className="meta-box">
                      <span className="label">Product</span>
                      <span className="val">{claim.productCategory} {claim.productName}</span>
                    </div>
                    <div className="meta-box">
                      <span className="label">Category</span>
                      <span className="val">{claim.claimCategory}</span>
                    </div>
                    <div className="meta-box">
                      <span className="label">Reviewer</span>
                      <span className="val">{claim.reviewerName || 'Unassigned'}</span>
                    </div>
                    <div className="meta-box">
                      <span className="label">Last Review Date</span>
                      <span className="val">
                        {claim.reviewDate ? new Date(claim.reviewDate).toLocaleDateString() : 'Pending'}
                      </span>
                    </div>
                  </div>

                  <div className="read-section">
                    <h4>Supporting Scientific Evidence</h4>
                    <p>{claim.evidence || <span className="text-muted">No evidence provided yet.</span>}</p>
                  </div>

                  <div className="read-section">
                    <h4>Scientific References</h4>
                    <p className="reference-citation">
                      <BookOpen size={14} className="inline-icon" />
                      {claim.references || <span className="text-muted">No scientific citations attached.</span>}
                    </p>
                  </div>

                  {claim.sourceLinks && (
                    <div className="read-section">
                      <h4>Authoritative Web Link</h4>
                      <a href={claim.sourceLinks} target="_blank" rel="noopener noreferrer" className="source-link-btn">
                        <span>{claim.sourceLinks}</span>
                        <ExternalLink size={14} />
                      </a>
                    </div>
                  )}

                  {claim.notes && (
                    <div className="read-section">
                      <h4>Compliance Notes</h4>
                      <p className="notes-para">{claim.notes}</p>
                    </div>
                  )}

                  {!isReadOnly && (
                    <button 
                      className="btn btn-secondary edit-trigger-btn"
                      onClick={() => setIsEditing(true)}
                    >
                      Edit Claim Content
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Right column: Verification Panel & History Timeline */}
            <div className="drawer-verification-column">
              {/* Compliance Confidence Score Card */}
              <div className="verification-score-card card">
                <h3>Auto-Verification Status</h3>
                
                <div className="score-summary-flex">
                  <div className="dial-percent">
                    <svg width="70" height="70" viewBox="0 0 70 70">
                      <circle cx="35" cy="35" r="28" fill="transparent" stroke="var(--border-color)" strokeWidth="5" />
                      <circle 
                        cx="35" cy="35" r="28" fill="transparent" 
                        stroke={getRiskColor(isEditing ? liveVerification.riskLevel : claim.riskLevel)} 
                        strokeWidth="5" 
                        strokeDasharray={`${2 * Math.PI * 28}`}
                        strokeDashoffset={`${2 * Math.PI * 28 * (1 - (isEditing ? liveVerification.score : claim.confidenceScore) / 100)}`}
                        strokeLinecap="round"
                        transform="rotate(-90 35 35)"
                      />
                      <text x="35" y="40" textAnchor="middle" fontSize="15" fontWeight="800" fill="var(--text-primary)">
                        {isEditing ? liveVerification.score : claim.confidenceScore}%
                      </text>
                    </svg>
                  </div>
                  <div>
                    <span className="risk-badge-text" style={{ 
                      color: getRiskColor(isEditing ? liveVerification.riskLevel : claim.riskLevel),
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      fontSize: '0.875rem'
                    }}>
                      {(isEditing ? liveVerification.riskLevel : claim.riskLevel)} RISK
                    </span>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                      Automatically computed safety score based on FSSAI guidelines
                    </p>
                  </div>
                </div>

                {/* Warnings List */}
                <div className="issues-box">
                  {((isEditing ? liveVerification.warnings : claim.warnings) || []).length > 0 ? (
                    <div className="issues-list warnings">
                      <h4 className="danger-text"><AlertTriangle size={14} /> Warnings Found</h4>
                      <ul>
                        {((isEditing ? liveVerification.warnings : claim.warnings) || []).map((w, idx) => (
                          <li key={idx}>{w}</li>
                        ))}
                      </ul>
                    </div>
                  ) : (
                    <div className="issues-success">
                      <CheckCircle size={16} /> All auto-checks pass. Clear claim copy.
                    </div>
                  )}

                  {((isEditing ? liveVerification.recommendations : claim.recommendations) || []).length > 0 && (
                    <div className="issues-list recommendations">
                      <h4>Recommendations</h4>
                      <ul>
                        {((isEditing ? liveVerification.recommendations : claim.recommendations) || []).map((r, idx) => (
                          <li key={idx}>{r}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>

              {/* Workflow controls */}
              {!isReadOnly && !isEditing && (
                <div className="workflow-actions-panel card">
                  <h3>Workflow Compliance Action</h3>
                  
                  {showReasonField ? (
                    <div className="reason-field-form animate-fade-in">
                      <div className="form-group">
                        <label className="form-label">Reason for Action / Comments</label>
                        <textarea
                          className="form-input"
                          value={reasonText}
                          onChange={e => setReasonText(e.target.value)}
                          placeholder="Type justification or correction notes..."
                          rows={2}
                          required
                        />
                      </div>
                      <div className="reason-actions">
                        <button className="btn btn-primary" onClick={handleConfirmTransition}>
                          Confirm {nextPendingStatus}
                        </button>
                        <button className="btn btn-secondary" onClick={() => {
                          setShowReasonField(false);
                          setNextPendingStatus(null);
                        }}>
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="workflow-buttons">
                      {/* Draft Status Transitions */}
                      {claim.status === 'Draft' && (isMarketing || isAdmin) && (
                        <button className="btn btn-primary btn-full" onClick={() => triggerStatusTransition('Under Review')}>
                          <Send size={14} /> Submit for Compliance Review
                        </button>
                      )}

                      {/* Under Review Transitions */}
                      {claim.status === 'Under Review' && (isCompliance || isAdmin) && (
                        <div className="flex-row-2">
                          <button className="btn btn-primary btn-green" onClick={() => triggerStatusTransition('Approved')}>
                            <Check size={14} /> Approve Claim
                          </button>
                          <button className="btn btn-danger" onClick={() => triggerStatusTransition('Rejected')}>
                            <X size={14} /> Reject Claim
                          </button>
                        </div>
                      )}

                      {/* Rejected Transitions */}
                      {claim.status === 'Rejected' && (isMarketing || isAdmin) && (
                        <button className="btn btn-primary btn-full" onClick={() => triggerStatusTransition('Under Review')}>
                          <RefreshCw size={14} /> Re-Submit for Review
                        </button>
                      )}

                      {/* Expired Transitions */}
                      {claim.status === 'Expired' && (isCompliance || isAdmin) && (
                        <button className="btn btn-primary btn-full" onClick={() => triggerStatusTransition('Under Review')}>
                          <RefreshCw size={14} /> Re-Submit for Audit Review
                        </button>
                      )}

                      {/* Archive controls */}
                      {claim.status !== 'Archived' && isAdmin && (
                        <button className="btn btn-secondary btn-full" onClick={() => triggerStatusTransition('Archived')}>
                          Archive Claim
                        </button>
                      )}

                      {claim.status === 'Archived' && isAdmin && (
                        <button className="btn btn-secondary btn-full" onClick={() => triggerStatusTransition('Draft')}>
                          Restore to Draft
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Status history timeline */}
              <div className="card timeline-card">
                <h3>Visual Workflow Timeline</h3>
                <div className="timeline">
                  {claimHistory.length === 0 ? (
                    <p className="text-muted text-sm text-center">No history trail found.</p>
                  ) : (
                    claimHistory.map((historyItem) => (
                      <div key={historyItem.id} className="timeline-node">
                        <div className="timeline-node-dot" />
                        <div className="timeline-node-content">
                          <div className="timeline-node-header">
                            <span className="timeline-action-label">{historyItem.action}</span>
                            <span className="timeline-date-label">
                              {new Date(historyItem.timestamp).toLocaleDateString()}
                            </span>
                          </div>
                          <div className="timeline-node-body">
                            <strong>{historyItem.userName}</strong> ({historyItem.userRole})
                            {historyItem.details && <p className="timeline-details">"{historyItem.details}"</p>}
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

            </div>

          </div>
        </div>
      </div>

      <style>{`
        .drawer-header {
          padding: 1.25rem 1.5rem;
          border-bottom: 1px solid var(--border-color);
          display: flex;
          align-items: center;
          justify-content: space-between;
          background-color: var(--bg-secondary);
        }

        .drawer-title-area {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          overflow: hidden;
        }

        .drawer-title-area h2 {
          font-size: 1.125rem;
          font-weight: 700;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .close-btn {
          background: transparent;
          border: none;
          cursor: pointer;
          color: var(--text-secondary);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 0.25rem;
          border-radius: 50%;
          transition: background-color 0.2s ease;
        }

        .close-btn:hover {
          background-color: var(--bg-primary);
          color: var(--text-primary);
        }

        .drawer-body {
          flex-grow: 1;
          overflow-y: auto;
          padding: 1.5rem;
          background-color: var(--bg-primary);
        }

        .drawer-layout-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1.5rem;
          align-items: start;
        }

        .drawer-form-column, .drawer-verification-column {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .form-row-2 {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1rem;
        }

        .form-actions {
          display: flex;
          gap: 0.75rem;
          margin-top: 1.5rem;
        }

        .btn-full {
          width: 100%;
        }

        .btn-green {
          background-color: var(--success);
          color: #ffffff;
        }
        
        .btn-green:hover {
          background-color: var(--success-border);
        }

        /* Read View details */
        .claim-read-view {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .read-section h4 {
          font-size: 0.75rem;
          font-weight: 700;
          color: var(--text-muted);
          text-transform: uppercase;
          margin-bottom: 0.5rem;
        }

        .statement-text {
          font-size: 1.125rem;
          font-weight: 600;
          font-style: italic;
          color: var(--text-primary);
          line-height: 1.5;
          border-left: 3px solid var(--primary);
          padding-left: 1rem;
        }

        .read-meta-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1rem;
        }

        .meta-box {
          background-color: var(--bg-secondary);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-sm);
          padding: 0.75rem;
          display: flex;
          flex-direction: column;
          gap: 0.125rem;
        }

        .meta-box .label {
          font-size: 0.65rem;
          font-weight: 700;
          color: var(--text-muted);
          text-transform: uppercase;
        }

        .meta-box .val {
          font-size: 0.8125rem;
          font-weight: 600;
          color: var(--text-primary);
        }

        .inline-icon {
          display: inline-block;
          vertical-align: middle;
          margin-right: 0.375rem;
          color: var(--text-muted);
        }

        .reference-citation {
          font-size: 0.875rem;
          color: var(--text-secondary);
          line-height: 1.4;
        }

        .source-link-btn {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0.625rem 0.875rem;
          background-color: var(--bg-secondary);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-sm);
          font-size: 0.75rem;
          color: var(--primary);
          font-weight: 600;
          transition: all 0.2s ease;
        }

        .source-link-btn:hover {
          border-color: var(--primary);
          background-color: var(--primary-light);
          text-decoration: none;
        }

        .source-link-btn span {
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          max-width: 250px;
        }

        .notes-para {
          font-size: 0.8125rem;
          color: var(--text-secondary);
          background-color: var(--warning-light);
          border: 1px solid var(--warning-border);
          border-radius: var(--radius-sm);
          padding: 0.75rem;
        }

        .edit-trigger-btn {
          margin-top: 1rem;
        }

        /* Verification Score Card styling */
        .verification-score-card h3, .workflow-actions-panel h3, .timeline-card h3 {
          font-size: 0.875rem;
          font-weight: 700;
          color: var(--text-muted);
          text-transform: uppercase;
          margin-bottom: 1rem;
          border-bottom: 1px solid var(--border-color);
          padding-bottom: 0.5rem;
        }

        .score-summary-flex {
          display: flex;
          align-items: center;
          gap: 1rem;
          margin-bottom: 1rem;
        }

        .dial-percent {
          flex-shrink: 0;
        }

        .issues-box {
          display: flex;
          flex-direction: column;
          gap: 0.875rem;
        }

        .issues-list {
          font-size: 0.75rem;
          padding: 0.75rem;
          border-radius: var(--radius-sm);
          border: 1px solid transparent;
        }

        .issues-list h4 {
          font-size: 0.75rem;
          font-weight: 700;
          margin-bottom: 0.375rem;
          display: flex;
          align-items: center;
          gap: 0.25rem;
        }

        .issues-list.warnings {
          background-color: var(--danger-light);
          border-color: var(--danger-border);
        }

        .issues-list.warnings ul, .issues-list.recommendations ul {
          padding-left: 1rem;
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
        }

        .issues-list.recommendations {
          background-color: var(--info-light);
          border-color: var(--info-border);
          color: var(--text-primary);
        }

        .issues-list.recommendations h4 {
          color: var(--info);
        }

        .issues-success {
          background-color: var(--success-light);
          border: 1px solid var(--success-border);
          color: var(--success);
          font-size: 0.75rem;
          padding: 0.75rem;
          border-radius: var(--radius-sm);
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-weight: 600;
        }

        /* Workflow Actions button list */
        .workflow-buttons {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        .reason-field-form {
          display: flex;
          flex-direction: column;
          gap: 0.875rem;
        }

        .reason-actions {
          display: flex;
          gap: 0.5rem;
        }

        /* Timeline styling */
        .timeline {
          display: flex;
          flex-direction: column;
          gap: 1.25rem;
          position: relative;
          padding-left: 0.5rem;
        }

        .timeline-node {
          display: flex;
          position: relative;
          gap: 1rem;
        }

        .timeline-node-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background-color: var(--primary);
          margin-top: 0.35rem;
          flex-shrink: 0;
          z-index: 5;
        }

        .timeline-node::before {
          content: '';
          position: absolute;
          left: 3px;
          top: 10px;
          bottom: -22px;
          width: 2px;
          background-color: var(--border-color);
        }

        .timeline-node:last-child::before {
          display: none;
        }

        .timeline-node-content {
          flex-grow: 1;
        }

        .timeline-node-header {
          display: flex;
          justify-content: space-between;
          font-size: 0.75rem;
          margin-bottom: 0.125rem;
        }

        .timeline-action-label {
          font-weight: 700;
          color: var(--text-primary);
        }

        .timeline-date-label {
          color: var(--text-muted);
        }

        .timeline-node-body {
          font-size: 0.75rem;
          color: var(--text-secondary);
        }

        .timeline-details {
          font-style: italic;
          background-color: var(--bg-primary);
          padding: 0.25rem 0.5rem;
          border-radius: 4px;
          margin-top: 0.125rem;
          border-left: 2px solid var(--border-color);
        }

        @media (max-width: 768px) {
          .drawer-layout-grid {
            grid-template-columns: 1fr;
          }
          .drawer-content {
            max-width: 100%;
          }
        }
      `}</style>
    </div>
  );
};
