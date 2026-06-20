import React from 'react';
import { ShieldCheck, LayoutDashboard, Database, BarChart3, FileClock, Sparkles } from 'lucide-react';
import type { User } from '../db/mockDb';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  currentUser: User;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, currentUser }) => {
  const menuItems = [
    { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard },
    { id: 'repository', name: 'Claims Repository', icon: Database },
    { id: 'analytics', name: 'Reports & Analytics', icon: BarChart3 },
    { id: 'audit', name: 'Audit Center', icon: FileClock },
  ];

  const getRoleBadgeClass = (role: string) => {
    switch (role) {
      case 'admin':
        return 'role-admin';
      case 'compliance':
        return 'role-compliance';
      case 'marketing':
        return 'role-marketing';
      case 'management':
        return 'role-management';
      default:
        return '';
    }
  };

  const getRoleName = (role: string) => {
    switch (role) {
      case 'admin': return 'Administrator';
      case 'compliance': return 'Compliance Officer';
      case 'marketing': return 'Marketing Team';
      case 'management': return 'Management';
      default: return role;
    }
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-logo">
          <ShieldCheck size={26} strokeWidth={2.5} />
        </div>
        <div className="brand-text">
          <h2>Arvi Hub</h2>
          <span>Compliance Center</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        <ul>
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <li key={item.id}>
                <button
                  className={`nav-link ${isActive ? 'active' : ''}`}
                  onClick={() => setActiveTab(item.id)}
                >
                  <Icon size={18} />
                  <span>{item.name}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="sidebar-promo">
        <div className="promo-card">
          <div className="promo-icon">
            <Sparkles size={16} />
          </div>
          <h3>Arvi Edibles</h3>
          <p>Cold & Wood-pressed Premium Oils Compliance</p>
        </div>
      </div>

      <div className="sidebar-profile">
        <img
          src={currentUser.avatar}
          alt={currentUser.name}
          className="profile-avatar"
        />
        <div className="profile-info">
          <h3>{currentUser.name}</h3>
          <span className={`profile-role ${getRoleBadgeClass(currentUser.role)}`}>
            {getRoleName(currentUser.role)}
          </span>
        </div>
      </div>
      
      <style>{`
        .sidebar {
          background-color: var(--bg-sidebar);
          color: var(--sidebar-text-primary);
          display: flex;
          flex-direction: column;
          height: 100vh;
          border-right: 1px solid var(--border-color);
          position: sticky;
          top: 0;
          z-index: 100;
        }

        .sidebar-brand {
          padding: 1.75rem 1.5rem;
          display: flex;
          align-items: center;
          gap: 0.75rem;
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
        }

        .brand-logo {
          background: linear-gradient(135deg, var(--primary), var(--accent));
          color: #ffffff;
          padding: 0.5rem;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 4px 10px rgba(21, 128, 61, 0.3);
        }

        .brand-text h2 {
          color: #ffffff;
          font-size: 1.125rem;
          font-weight: 800;
          letter-spacing: -0.01em;
          line-height: 1.2;
        }

        .brand-text span {
          color: var(--sidebar-text-secondary);
          font-size: 0.75rem;
          font-weight: 500;
          letter-spacing: 0.05em;
          text-transform: uppercase;
        }

        .sidebar-nav {
          padding: 1.5rem 0.75rem;
          flex-grow: 1;
        }

        .sidebar-nav ul {
          list-style: none;
          display: flex;
          flex-direction: column;
          gap: 0.375rem;
        }

        .nav-link {
          width: 100%;
          display: flex;
          align-items: center;
          gap: 0.875rem;
          padding: 0.75rem 1rem;
          border: none;
          background: transparent;
          color: var(--sidebar-text-secondary);
          border-radius: var(--radius-sm);
          cursor: pointer;
          font-weight: 500;
          font-size: 0.875rem;
          text-align: left;
          transition: all 0.2s ease;
        }

        .nav-link:hover {
          background-color: var(--bg-sidebar-hover);
          color: #ffffff;
        }

        .nav-link.active {
          background-color: var(--bg-sidebar-active);
          color: #ffffff;
          font-weight: 600;
          box-shadow: var(--shadow-sm);
        }

        .sidebar-promo {
          padding: 1rem 1rem;
        }

        .promo-card {
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: var(--radius);
          padding: 1rem;
          position: relative;
        }

        .promo-icon {
          position: absolute;
          top: -10px;
          right: 15px;
          background: var(--accent);
          color: var(--bg-sidebar);
          padding: 0.25rem;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .promo-card h3 {
          color: #ffffff;
          font-size: 0.875rem;
          font-weight: 700;
          margin-bottom: 0.25rem;
        }

        .promo-card p {
          color: var(--sidebar-text-secondary);
          font-size: 0.75rem;
          line-height: 1.4;
        }

        .sidebar-profile {
          padding: 1.25rem;
          display: flex;
          align-items: center;
          gap: 0.75rem;
          border-top: 1px solid rgba(255, 255, 255, 0.08);
          background-color: rgba(0, 0, 0, 0.15);
        }

        .profile-avatar {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          object-fit: cover;
          border: 2px solid rgba(255, 255, 255, 0.1);
        }

        .profile-info {
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }

        .profile-info h3 {
          color: #ffffff;
          font-size: 0.875rem;
          font-weight: 600;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .profile-role {
          font-size: 0.75rem;
          font-weight: 700;
          padding: 0.125rem 0.375rem;
          border-radius: 4px;
          width: max-content;
          margin-top: 0.125rem;
          text-transform: uppercase;
          letter-spacing: 0.025em;
        }

        .role-admin {
          background-color: rgba(34, 197, 94, 0.2);
          color: #86efac;
        }
        .role-compliance {
          background-color: rgba(56, 189, 248, 0.2);
          color: #7dd3fc;
        }
        .role-marketing {
          background-color: rgba(251, 191, 36, 0.2);
          color: #fde047;
        }
        .role-management {
          background-color: rgba(168, 85, 247, 0.2);
          color: #c084fc;
        }
      `}</style>
    </aside>
  );
};
