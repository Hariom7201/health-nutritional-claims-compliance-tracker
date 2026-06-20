import React, { useState, useEffect, useMemo } from 'react';
import { 
  X, ShieldAlert, Sparkles, CheckCircle2, AlertTriangle, Info 
} from 'lucide-react';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { Dashboard } from './pages/Dashboard';
import { Repository } from './pages/Repository';
import { AuditCenter } from './pages/AuditCenter';
import { Analytics } from './pages/Analytics';
import { ClaimModal } from './components/ClaimModal';

import type { Claim, ClaimStatus, User, UserRole, AuditLog, Notification } from './db/mockDb';
import { 
  USERS, getClaims, saveClaims, getAuditLogs, 
  getNotifications, saveNotifications, getCurrentUser, saveCurrentUser,
  getTheme, saveTheme, addAuditLog, initDb 
} from './db/mockDb';
import { runClaimAutoVerification, verifyClaim } from './utils/verificationEngine';

interface Toast {
  id: string;
  title: string;
  message: string;
  type: 'success' | 'error' | 'warning' | 'info';
}

export const App: React.FC = () => {
  // Initialize DB on first render
  useEffect(() => {
    initDb();
  }, []);

  // Main UI State
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [theme, setTheme] = useState<'light' | 'dark'>(getTheme());
  const [currentUser, setCurrentUser] = useState<User>(getCurrentUser());
  const [searchTerm, setSearchTerm] = useState<string>('');

  // Mock DB states
  const [claims, setClaims] = useState<Claim[]>(getClaims());
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(getAuditLogs());
  const [notifications, setNotifications] = useState<Notification[]>(getNotifications());
  const [toasts, setToasts] = useState<Toast[]>([]);

  // Selection/Modal states
  const [selectedClaim, setSelectedClaim] = useState<Claim | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  // New Claim Form States
  const [newTitle, setNewTitle] = useState('');
  const [newStatement, setNewStatement] = useState('');
  const [newProduct, setNewProduct] = useState<'Groundnut Oil' | 'Sesame Oil' | 'Coconut Oil' | 'Sunflower Oil'>('Groundnut Oil');
  const [newCategory, setNewCategory] = useState<'Wood-Pressed' | 'Cold-Pressed'>('Cold-Pressed');
  const [newClaimCategory, setNewClaimCategory] = useState<'Health Claim' | 'Nutritional Claim' | 'Composition Claim' | 'Process Claim'>('Nutritional Claim');
  const [newEvidence, setNewEvidence] = useState('');
  const [newReferences, setNewReferences] = useState('');
  const [newSourceLinks, setNewSourceLinks] = useState('');

  // Sync theme attribute on load and theme change
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    saveTheme(theme);
  }, [theme]);

  // Sync state helpers
  const refreshDbStates = () => {
    setClaims(getClaims());
    setAuditLogs(getAuditLogs());
    setNotifications(getNotifications());
  };

  // Toast notifications trigger
  const showToast = (title: string, message: string, type: Toast['type'] = 'info') => {
    const id = `toast_${Date.now()}`;
    const newToast: Toast = { id, title, message, type };
    setToasts(prev => [...prev, newToast]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  };

  // 1. Theme toggle
  const toggleTheme = () => {
    setTheme(prev => (prev === 'light' ? 'dark' : 'light'));
  };

  // 2. User role switching
  const handleUserRoleChange = (role: UserRole) => {
    const targetUser = USERS.find(u => u.role === role) || USERS[0];
    setCurrentUser(targetUser);
    saveCurrentUser(targetUser);
    
    // Add audit log
    addAuditLog(
      targetUser.id,
      targetUser.name,
      targetUser.role,
      'Bulk Action',
      'system',
      'User Simulation Session',
      `Switched simulated active role session to: ${role.toUpperCase()}`
    );
    
    showToast(
      'Role Session Switched',
      `You are now acting as: ${targetUser.name} (${role.toUpperCase()})`,
      'success'
    );
    refreshDbStates();
  };

  // 3. Save modified claim (metadata, references, evidence)
  const handleSaveClaim = (updatedClaim: Claim, reason: string) => {
    const currentClaims = getClaims();
    // Run verification automatically to re-evaluate score
    const verifiedClaim = runClaimAutoVerification(updatedClaim);
    
    // Update array
    const newClaimsList = currentClaims.map(c => c.id === verifiedClaim.id ? verifiedClaim : c);
    saveClaims(newClaimsList);

    // Audit log
    addAuditLog(
      currentUser.id,
      currentUser.name,
      currentUser.role,
      'Updated Claim',
      verifiedClaim.id,
      verifiedClaim.title,
      `Saved claim details. Reason: ${reason}. Risk level: ${verifiedClaim.riskLevel.toUpperCase()} (Score: ${verifiedClaim.confidenceScore}%).`
    );

    // Trigger high-risk alert notification
    if (verifiedClaim.riskLevel === 'high') {
      const newNotis = getNotifications();
      const notiId = `noti_${Date.now()}`;
      newNotis.unshift({
        id: notiId,
        title: 'High-Risk Copy Flagged',
        message: `Claim "${verifiedClaim.title}" has a critical safety score of ${verifiedClaim.confidenceScore}%.`,
        type: 'danger',
        read: false,
        timestamp: new Date().toISOString(),
        claimId: verifiedClaim.id
      });
      saveNotifications(newNotis);
    }

    showToast('Claim Saved', `"${verifiedClaim.title}" has been successfully audited and updated.`, 'success');
    
    // If the modal was showing details, update selected claim state to reflect changes
    if (selectedClaim && selectedClaim.id === verifiedClaim.id) {
      setSelectedClaim(verifiedClaim);
    }

    refreshDbStates();
  };

  // 4. Workflow Transition status
  const handleTransitionStatus = (id: string, newStatus: ClaimStatus, reason: string) => {
    const currentClaims = getClaims();
    const claimToUpdate = currentClaims.find(c => c.id === id);
    if (!claimToUpdate) return;

    const oldStatus = claimToUpdate.status;
    claimToUpdate.status = newStatus;
    
    // If approved, set compliance details and active timeline
    if (newStatus === 'Approved') {
      claimToUpdate.reviewerId = currentUser.id;
      claimToUpdate.reviewerName = currentUser.name;
      claimToUpdate.reviewDate = new Date().toISOString();
      // Set review validity to 6 months
      const expiry = new Date();
      expiry.setMonth(expiry.getMonth() + 6);
      claimToUpdate.expiryDate = expiry.toISOString();
    } else if (newStatus === 'Draft' || newStatus === 'Under Review') {
      // Clear review details on reset
      claimToUpdate.reviewerId = '';
      claimToUpdate.reviewerName = '';
      claimToUpdate.reviewDate = '';
      claimToUpdate.expiryDate = '';
    }

    // Save claims
    saveClaims(currentClaims);

    // Audit trail log
    addAuditLog(
      currentUser.id,
      currentUser.name,
      currentUser.role,
      'Status Transition',
      id,
      claimToUpdate.title,
      `Transitioned status from ${oldStatus.toUpperCase()} to ${newStatus.toUpperCase()}. Comments: "${reason}"`
    );

    // Notifications triggering
    const newNotis = getNotifications();
    let notiTitle = 'Status Updated';
    let notiType: Notification['type'] = 'info';
    
    if (newStatus === 'Approved') {
      notiTitle = 'Claim Approved';
      notiType = 'success';
    } else if (newStatus === 'Rejected') {
      notiTitle = 'Claim Rejected';
      notiType = 'danger';
    } else if (newStatus === 'Under Review') {
      notiTitle = 'Claim Submitted for Review';
      notiType = 'warning';
    }

    newNotis.unshift({
      id: `noti_${Date.now()}`,
      title: notiTitle,
      message: `Claim "${claimToUpdate.title}" moved to ${newStatus}. Note: ${reason}`,
      type: notiType,
      read: false,
      timestamp: new Date().toISOString(),
      claimId: id
    });
    saveNotifications(newNotis);

    showToast('Workflow Updated', `Claim status changed to ${newStatus}.`, 'success');
    
    // Update open details modal state
    setSelectedClaim({ ...claimToUpdate });
    refreshDbStates();
  };

  // 5. Creating a new claim (Draft)
  const handleCreateClaim = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newStatement) return;

    // Run verification on new data to calculate starting score
    const verification = verifyClaim(
      newTitle,
      newStatement,
      newProduct,
      newClaimCategory,
      newEvidence,
      newReferences,
      newSourceLinks
    );

    const newClaim: Claim = {
      id: `claim_${Date.now()}`,
      title: newTitle,
      statement: newStatement,
      productName: newProduct,
      productCategory: newCategory,
      claimCategory: newClaimCategory,
      evidence: newEvidence,
      references: newReferences,
      sourceLinks: newSourceLinks,
      status: 'Draft',
      reviewerId: '',
      reviewerName: '',
      reviewDate: '',
      expiryDate: '',
      notes: '',
      confidenceScore: verification.score,
      riskLevel: verification.riskLevel,
      warnings: verification.warnings,
      recommendations: verification.recommendations
    };

    const currentClaims = getClaims();
    currentClaims.unshift(newClaim);
    saveClaims(currentClaims);

    // Log action
    addAuditLog(
      currentUser.id,
      currentUser.name,
      currentUser.role,
      'Created Claim',
      newClaim.id,
      newClaim.title,
      `Submitted draft claim. Initial score calculated as ${newClaim.confidenceScore}% (${newClaim.riskLevel.toUpperCase()} RISK).`
    );

    // If high risk, notify
    if (newClaim.riskLevel === 'high') {
      const newNotis = getNotifications();
      newNotis.unshift({
        id: `noti_${Date.now()}`,
        title: 'High-Risk Copy Drafted',
        message: `New draft "${newClaim.title}" contains critical compliance warnings.`,
        type: 'danger',
        read: false,
        timestamp: new Date().toISOString(),
        claimId: newClaim.id
      });
      saveNotifications(newNotis);
    }

    // Reset form
    setNewTitle('');
    setNewStatement('');
    setNewEvidence('');
    setNewReferences('');
    setNewSourceLinks('');
    setIsCreateModalOpen(false);

    showToast('Claim Submitted', 'New draft copy successfully created in repository.', 'success');
    refreshDbStates();
  };

  // Live score verification in the Add Modal form
  const liveCreateVerification = useMemo(() => {
    return verifyClaim(
      newTitle,
      newStatement,
      newProduct,
      newClaimCategory,
      newEvidence,
      newReferences,
      newSourceLinks
    );
  }, [newTitle, newStatement, newProduct, newClaimCategory, newEvidence, newReferences, newSourceLinks]);

  // 6. Running auto verify all
  const handleRunAutoVerifyAll = () => {
    const currentClaims = getClaims();
    const verifiedList = currentClaims.map(c => runClaimAutoVerification(c));
    saveClaims(verifiedList);

    // Log
    addAuditLog(
      currentUser.id,
      currentUser.name,
      currentUser.role,
      'Auto-Verified',
      'all',
      'All Claims',
      `Triggered bulk compliance audit verification on all ${claims.length} claims.`
    );

    showToast('Auto-Verification Complete', `Re-audited ${claims.length} claims in database. Scores synchronized.`, 'success');
    refreshDbStates();
  };

  // 7. Bulk Action: verify selected
  const handleBulkVerify = (ids: string[]) => {
    const currentClaims = getClaims();
    const verifiedList = currentClaims.map(c => 
      ids.includes(c.id) ? runClaimAutoVerification(c) : c
    );
    saveClaims(verifiedList);

    addAuditLog(
      currentUser.id,
      currentUser.name,
      currentUser.role,
      'Bulk Action',
      'multiple',
      'Multiple Claims Selection',
      `Triggered auto-verification audits on ${ids.length} selected claims.`
    );

    showToast('Bulk Verification Complete', `Recalculated scores for ${ids.length} selected claims.`, 'success');
    refreshDbStates();
  };

  // 8. Bulk Action: Status transition
  const handleBulkChangeStatus = (ids: string[], newStatus: ClaimStatus) => {
    const currentClaims = getClaims();
    const updated = currentClaims.map(c => {
      if (ids.includes(c.id)) {
        const old = c.status;
        c.status = newStatus;
        if (newStatus === 'Approved') {
          c.reviewerId = currentUser.id;
          c.reviewerName = currentUser.name;
          c.reviewDate = new Date().toISOString();
          const expiry = new Date();
          expiry.setMonth(expiry.getMonth() + 6);
          c.expiryDate = expiry.toISOString();
        }
        
        // Log individual audit updates
        addAuditLog(
          currentUser.id,
          currentUser.name,
          currentUser.role,
          'Status Transition',
          c.id,
          c.title,
          `Bulk action transitioned status from ${old.toUpperCase()} to ${newStatus.toUpperCase()}.`
        );
      }
      return c;
    });

    saveClaims(updated);
    showToast('Bulk Status Updated', `Transitioned ${ids.length} claims to ${newStatus}.`, 'success');
    refreshDbStates();
  };

  // 9. Export Registry as CSV
  const handleExportCSV = (ids?: string[]) => {
    const targetClaims = ids ? claims.filter(c => ids.includes(c.id)) : claims;
    
    // Construct CSV Header
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Claim ID,Title,Statement,Product Name,Category,Claim Category,Status,Reviewer,Confidence Score,Risk Level,Last Review,Expiry Date,Warnings\n";

    targetClaims.forEach(c => {
      const row = [
        c.id,
        `"${c.title.replace(/"/g, '""')}"`,
        `"${c.statement.replace(/"/g, '""')}"`,
        c.productName,
        c.productCategory,
        c.claimCategory,
        c.status,
        c.reviewerName || 'None',
        `${c.confidenceScore}%`,
        c.riskLevel,
        c.reviewDate ? new Date(c.reviewDate).toLocaleDateString() : 'N/A',
        c.expiryDate ? new Date(c.expiryDate).toLocaleDateString() : 'N/A',
        `"${(c.warnings || []).join('; ').replace(/"/g, '""')}"`
      ].join(",");
      csvContent += row + "\n";
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `arvi_claims_registry_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Registry Exported', 'Claims database downloaded as spreadsheet.', 'success');
  };

  // 10. Export Audit logs as CSV
  const handleExportLogsCSV = () => {
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Log ID,Timestamp,User,Role,Action,Claim ID,Claim Title,Details\n";

    auditLogs.forEach(l => {
      const row = [
        l.id,
        l.timestamp,
        `"${l.userName.replace(/"/g, '""')}"`,
        l.userRole,
        l.action,
        l.claimId,
        `"${l.claimTitle.replace(/"/g, '""')}"`,
        `"${(l.details || '').replace(/"/g, '""')}"`
      ].join(",");
      csvContent += row + "\n";
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `arvi_audit_trail_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Logs Exported', 'Audit trail database exported successfully.', 'success');
  };

  // 11. Notification helper
  const handleMarkNotificationRead = (id: string) => {
    const currentNotis = getNotifications();
    const updated = currentNotis.map(n => n.id === id ? { ...n, read: true } : n);
    saveNotifications(updated);
    
    // Find target claim to open in modal
    const noti = currentNotis.find(n => n.id === id);
    if (noti && noti.claimId) {
      const targetClaim = claims.find(c => c.id === noti.claimId);
      if (targetClaim) {
        setSelectedClaim(targetClaim);
      }
    }
    refreshDbStates();
  };

  const handleClearAllNotifications = () => {
    const currentNotis = getNotifications();
    const updated = currentNotis.map(n => ({ ...n, read: true }));
    saveNotifications(updated);
    showToast('Notifications Cleared', 'All alerts marked as read.', 'success');
    refreshDbStates();
  };


  return (
    <div className="app-container">
      {/* Sidebar Navigation */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        currentUser={currentUser} 
      />

      {/* Main Panel */}
      <div className="main-content">
        <Header 
          currentUser={currentUser}
          onUserRoleChange={handleUserRoleChange}
          notifications={notifications}
          onMarkNotificationRead={handleMarkNotificationRead}
          onClearAllNotifications={handleClearAllNotifications}
          theme={theme}
          toggleTheme={toggleTheme}
          onSearch={(val) => {
            setSearchTerm(val);
            // Auto switch to repo tab if searching from other page
            if (activeTab !== 'repository' && val.trim() !== '') {
              setActiveTab('repository');
            }
          }}
        />

        {/* Tab Router Switch */}
        {activeTab === 'dashboard' && (
          <Dashboard 
            claims={claims}
            auditLogs={auditLogs}
            currentUser={currentUser}
            onNavigate={setActiveTab}
            onOpenCreateModal={() => setIsCreateModalOpen(true)}
            onRunAutoVerifyAll={handleRunAutoVerifyAll}
            onSelectClaim={setSelectedClaim}
            onExportCSV={() => handleExportCSV()}
          />
        )}

        {activeTab === 'repository' && (
          <Repository 
            claims={claims}
            currentUser={currentUser}
            onSelectClaim={setSelectedClaim}
            onOpenCreateModal={() => setIsCreateModalOpen(true)}
            onBulkVerify={handleBulkVerify}
            onBulkChangeStatus={handleBulkChangeStatus}
            onExportCSV={handleExportCSV}
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
          />
        )}

        {activeTab === 'audit' && (
          <AuditCenter 
            auditLogs={auditLogs}
            currentUser={currentUser}
            onExportLogsCSV={handleExportLogsCSV}
          />
        )}

        {activeTab === 'analytics' && (
          <Analytics 
            claims={claims}
            auditLogs={auditLogs}
            onExportCSV={() => handleExportCSV()}
          />
        )}
      </div>

      {/* Claim Detail Modal Drawer */}
      {selectedClaim && (
        <ClaimModal 
          claim={selectedClaim}
          isOpen={selectedClaim !== null}
          onClose={() => setSelectedClaim(null)}
          currentUser={currentUser}
          onSave={handleSaveClaim}
          onTransitionStatus={handleTransitionStatus}
          auditLogs={auditLogs}
        />
      )}

      {/* Add New Claim Modal (Create Modal) */}
      {isCreateModalOpen && (
        <div className="modal-overlay" onClick={() => setIsCreateModalOpen(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="drawer-header">
              <div className="drawer-title-area">
                <Sparkles size={20} className="text-success" />
                <h2>Submit New Compliance Claim</h2>
              </div>
              <button className="close-btn" onClick={() => setIsCreateModalOpen(false)}>
                <X size={20} />
              </button>
            </div>
            
            <div className="drawer-body">
              <div className="create-form-layout">
                {/* Inputs Form */}
                <form onSubmit={handleCreateClaim} className="claim-create-form">
                  <div className="form-group">
                    <label className="form-label">Claim Title</label>
                    <input 
                      type="text" 
                      className="form-input"
                      placeholder="e.g., Vitamin E Antioxidant Content"
                      value={newTitle}
                      onChange={e => setNewTitle(e.target.value)}
                      required
                    />
                  </div>

                  <div className="form-row-2">
                    <div className="form-group">
                      <label className="form-label">Product Name</label>
                      <select 
                        className="form-select"
                        value={newProduct}
                        onChange={e => setNewProduct(e.target.value as any)}
                      >
                        <option value="Groundnut Oil">Groundnut Oil</option>
                        <option value="Sesame Oil">Sesame Oil</option>
                        <option value="Coconut Oil">Coconut Oil</option>
                        <option value="Sunflower Oil">Sunflower Oil</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Extraction Method</label>
                      <select 
                        className="form-select"
                        value={newCategory}
                        onChange={e => setNewCategory(e.target.value as any)}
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
                      value={newClaimCategory}
                      onChange={e => setNewClaimCategory(e.target.value as any)}
                    >
                      <option value="Health Claim">Health Claim</option>
                      <option value="Nutritional Claim">Nutritional Claim</option>
                      <option value="Composition Claim">Composition Claim</option>
                      <option value="Process Claim">Process Claim</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Claim Copy Statement</label>
                    <textarea 
                      className="form-textarea"
                      placeholder="Write the packaging copy or advertisement statement exactly..."
                      value={newStatement}
                      onChange={e => setNewStatement(e.target.value)}
                      rows={3}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Scientific Evidence Details</label>
                    <textarea 
                      className="form-textarea"
                      placeholder="Brief details of lab testing parameters or physiological evidence..."
                      value={newEvidence}
                      onChange={e => setNewEvidence(e.target.value)}
                      rows={2}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Citations / References</label>
                    <textarea 
                      className="form-textarea"
                      placeholder="Author, Year, Journal name, or regulatory standard..."
                      value={newReferences}
                      onChange={e => setNewReferences(e.target.value)}
                      rows={2}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Authoritative Source Link</label>
                    <input 
                      type="text" 
                      className="form-input"
                      placeholder="e.g. PubMed URL: https://pubmed.ncbi.nlm.nih.gov/..."
                      value={newSourceLinks}
                      onChange={e => setNewSourceLinks(e.target.value)}
                    />
                  </div>

                  {/* Real-time feedback embedded inside modal */}
                  <div className="create-live-feedback card" style={{
                    marginTop: '1.25rem',
                    border: '1px dashed var(--border-color)',
                    padding: '1rem',
                    backgroundColor: 'var(--bg-primary)'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                      <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>
                        Live Compliance Score
                      </span>
                      <span style={{ 
                        fontWeight: 800, 
                        fontSize: '1.125rem',
                        color: liveCreateVerification.score >= 85 ? 'var(--success)' : liveCreateVerification.score >= 60 ? 'var(--warning)' : 'var(--danger)'
                      }}>
                        {liveCreateVerification.score}%
                      </span>
                    </div>

                    {liveCreateVerification.warnings.length > 0 ? (
                      <div className="live-warnings-tiny text-sm" style={{ color: 'var(--danger)', fontSize: '0.72rem' }}>
                        ● {liveCreateVerification.warnings[0]}
                      </div>
                    ) : (
                      <div className="live-warnings-tiny text-sm" style={{ color: 'var(--success)', fontSize: '0.72rem', fontWeight: 600 }}>
                        ✓ Ready to audit. No warnings triggered.
                      </div>
                    )}
                  </div>

                  <div className="form-actions">
                    <button type="submit" className="btn btn-primary" style={{ flexGrow: 1 }}>
                      Submit Draft Claim
                    </button>
                    <button 
                      type="button" 
                      className="btn btn-secondary" 
                      onClick={() => setIsCreateModalOpen(false)}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Floating Toast Notification Container */}
      <div className="toast-container">
        {toasts.map(t => (
          <div key={t.id} className={`toast toast-${t.type}`}>
            {t.type === 'success' && <CheckCircle2 size={18} className="text-success" />}
            {t.type === 'error' && <ShieldAlert size={18} className="text-danger" />}
            {t.type === 'warning' && <AlertTriangle size={18} className="text-warning" />}
            {t.type === 'info' && <Info size={18} className="text-info" />}
            <div className="toast-content" style={{ display: 'flex', flexDirection: 'column', gap: '0.125rem', marginLeft: '0.5rem' }}>
              <span style={{ fontWeight: 700, fontSize: '0.8125rem' }}>{t.title}</span>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', lineHeight: 1.3 }}>{t.message}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
