import React, { useState } from 'react';
import { Sun, Moon, Bell, Search, ShieldCheck, ChevronDown, Check, Info, AlertTriangle, X } from 'lucide-react';
import type { User, UserRole, Notification } from '../db/mockDb';
import { USERS } from '../db/mockDb';

interface HeaderProps {
  currentUser: User;
  onUserRoleChange: (role: UserRole) => void;
  notifications: Notification[];
  onMarkNotificationRead: (id: string) => void;
  onClearAllNotifications: () => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  onSearch?: (term: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentUser,
  onUserRoleChange,
  notifications,
  onMarkNotificationRead,
  onClearAllNotifications,
  theme,
  toggleTheme,
  onSearch
}) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showRoleMenu, setShowRoleMenu] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchTerm(value);
    if (onSearch) {
      onSearch(value);
    }
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'success':
        return <Check className="noti-icon success" size={16} />;
      case 'danger':
        return <X className="noti-icon danger" size={16} />;
      case 'warning':
        return <AlertTriangle className="noti-icon warning" size={16} />;
      default:
        return <Info className="noti-icon info" size={16} />;
    }
  };

  const getRoleName = (role: string) => {
    switch (role) {
      case 'admin': return 'Admin';
      case 'compliance': return 'Compliance';
      case 'marketing': return 'Marketing';
      case 'management': return 'Management';
      default: return role;
    }
  };

  return (
    <header className="top-header">
      <div className="header-search">
        <Search size={18} className="search-icon" />
        <input
          type="text"
          placeholder="Search claims, products, references..."
          className="search-input"
          value={searchTerm}
          onChange={handleSearchChange}
        />
      </div>

      <div className="header-actions">
        {/* Role Simulator Selector */}
        <div className="role-selector-wrapper">
          <label className="role-label">Active Role:</label>
          <button
            className="role-selector-btn"
            onClick={() => setShowRoleMenu(!showRoleMenu)}
          >
            <ShieldCheck size={16} className="shield-icon" />
            <span className="role-text">{getRoleName(currentUser.role)}</span>
            <ChevronDown size={14} className="chevron-icon" />
          </button>
          
          {showRoleMenu && (
            <div className="role-dropdown-menu">
              <div className="dropdown-header">Simulation Mode</div>
              {USERS.map((u) => (
                <button
                  key={u.id}
                  className={`role-menu-item ${currentUser.role === u.role ? 'selected' : ''}`}
                  onClick={() => {
                    onUserRoleChange(u.role);
                    setShowRoleMenu(false);
                  }}
                >
                  <img src={u.avatar} alt={u.name} className="avatar-sm" />
                  <div className="role-menu-item-info">
                    <span className="menu-item-name">{u.name}</span>
                    <span className="menu-item-role">{getRoleName(u.role)}</span>
                  </div>
                  {currentUser.role === u.role && <Check size={14} className="check-icon" />}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Theme Toggle Button */}
        <button className="theme-toggle-btn" onClick={toggleTheme} title="Toggle Dark/Light Mode">
          {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
        </button>

        {/* Notifications Popover */}
        <div className="notifications-wrapper">
          <button
            className="noti-bell-btn"
            onClick={() => setShowNotifications(!showNotifications)}
          >
            <Bell size={20} />
            {unreadCount > 0 && <span className="noti-badge">{unreadCount}</span>}
          </button>

          {showNotifications && (
            <div className="notifications-dropdown">
              <div className="noti-header">
                <h3>Notifications</h3>
                <div className="noti-header-actions">
                  {unreadCount > 0 && (
                    <button className="text-btn" onClick={onClearAllNotifications}>
                      Mark all read
                    </button>
                  )}
                </div>
              </div>
              <div className="noti-body">
                {notifications.length === 0 ? (
                  <div className="noti-empty">
                    <Check className="check-success" size={24} />
                    <p>All compliance audits are up to date.</p>
                  </div>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      className={`noti-item ${!n.read ? 'unread' : ''}`}
                      onClick={() => {
                        onMarkNotificationRead(n.id);
                        setShowNotifications(false);
                        // Trigger event or callback if we want to open this claim
                      }}
                    >
                      {getNotificationIcon(n.type)}
                      <div className="noti-content">
                        <h4>{n.title}</h4>
                        <p>{n.message}</p>
                        <span className="noti-time">
                          {new Date(n.timestamp).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </span>
                      </div>
                      {!n.read && <div className="unread-dot" />}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <style>{`
        .top-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 1rem 2rem;
          background-color: var(--bg-secondary);
          border-bottom: 1px solid var(--border-color);
          position: sticky;
          top: 0;
          z-index: 90;
          height: 70px;
        }

        .header-search {
          display: flex;
          align-items: center;
          gap: 0.625rem;
          background-color: var(--bg-primary);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-sm);
          padding: 0.5rem 0.875rem;
          width: 380px;
          transition: all 0.2s ease;
        }

        .header-search:focus-within {
          border-color: var(--primary);
          box-shadow: 0 0 0 3px var(--primary-light);
          width: 420px;
        }

        .search-icon {
          color: var(--text-muted);
        }

        .search-input {
          border: none;
          background: transparent;
          outline: none;
          width: 100%;
          font-size: 0.875rem;
          color: var(--text-primary);
        }

        .search-input::placeholder {
          color: var(--text-muted);
        }

        .header-actions {
          display: flex;
          align-items: center;
          gap: 1.25rem;
        }

        /* Role Selector */
        .role-selector-wrapper {
          position: relative;
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .role-label {
          font-size: 0.75rem;
          font-weight: 600;
          color: var(--text-secondary);
          text-transform: uppercase;
        }

        .role-selector-btn {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          background-color: var(--bg-primary);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-sm);
          padding: 0.5rem 0.75rem;
          cursor: pointer;
          font-weight: 600;
          font-size: 0.875rem;
          transition: all 0.2s ease;
        }

        .role-selector-btn:hover {
          border-color: var(--primary-border);
          background-color: var(--bg-secondary);
        }

        .shield-icon {
          color: var(--primary);
        }

        .chevron-icon {
          color: var(--text-muted);
        }

        .role-dropdown-menu {
          position: absolute;
          top: calc(100% + 8px);
          right: 0;
          background-color: var(--bg-secondary);
          border: 1px solid var(--border-color);
          border-radius: var(--radius);
          box-shadow: var(--shadow-lg);
          min-width: 250px;
          padding: 0.5rem;
          z-index: 105;
          animation: zoom-in 0.15s ease-out;
        }

        .dropdown-header {
          padding: 0.5rem 0.75rem;
          font-size: 0.75rem;
          font-weight: 700;
          color: var(--text-muted);
          text-transform: uppercase;
          border-bottom: 1px solid var(--border-color);
          margin-bottom: 0.25rem;
        }

        .role-menu-item {
          width: 100%;
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.5rem 0.75rem;
          border: none;
          background: transparent;
          border-radius: var(--radius-sm);
          cursor: pointer;
          text-align: left;
          transition: background-color 0.2s ease;
        }

        .role-menu-item:hover {
          background-color: var(--bg-primary);
        }

        .role-menu-item.selected {
          background-color: var(--primary-light);
        }

        .avatar-sm {
          width: 28px;
          height: 28px;
          border-radius: 50%;
          object-fit: cover;
        }

        .role-menu-item-info {
          display: flex;
          flex-direction: column;
          flex-grow: 1;
        }

        .menu-item-name {
          font-size: 0.875rem;
          font-weight: 600;
          color: var(--text-primary);
        }

        .menu-item-role {
          font-size: 0.75rem;
          color: var(--text-secondary);
        }

        .check-icon {
          color: var(--primary);
        }

        /* Theme Toggle */
        .theme-toggle-btn {
          background: transparent;
          border: none;
          cursor: pointer;
          color: var(--text-secondary);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 0.5rem;
          border-radius: 50%;
          transition: background-color 0.2s ease, color 0.2s ease;
        }

        .theme-toggle-btn:hover {
          background-color: var(--bg-primary);
          color: var(--text-primary);
        }

        /* Notifications */
        .notifications-wrapper {
          position: relative;
        }

        .noti-bell-btn {
          background: transparent;
          border: none;
          cursor: pointer;
          color: var(--text-secondary);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 0.5rem;
          border-radius: 50%;
          position: relative;
          transition: background-color 0.2s ease, color 0.2s ease;
        }

        .noti-bell-btn:hover {
          background-color: var(--bg-primary);
          color: var(--text-primary);
        }

        .noti-badge {
          position: absolute;
          top: 2px;
          right: 2px;
          background-color: var(--danger);
          color: #ffffff;
          font-size: 0.65rem;
          font-weight: 700;
          border-radius: 50%;
          min-width: 16px;
          height: 16px;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 2px solid var(--bg-secondary);
        }

        .notifications-dropdown {
          position: absolute;
          top: calc(100% + 8px);
          right: 0;
          background-color: var(--bg-secondary);
          border: 1px solid var(--border-color);
          border-radius: var(--radius);
          box-shadow: var(--shadow-lg);
          width: 360px;
          max-height: 480px;
          display: flex;
          flex-direction: column;
          z-index: 105;
          animation: zoom-in 0.15s ease-out;
          overflow: hidden;
        }

        .noti-header {
          padding: 1rem;
          border-bottom: 1px solid var(--border-color);
          display: flex;
          align-items: center;
          justify-content: space-between;
          background-color: var(--bg-secondary);
        }

        .noti-header h3 {
          font-size: 0.95rem;
          font-weight: 700;
        }

        .text-btn {
          background: transparent;
          border: none;
          color: var(--primary);
          font-size: 0.75rem;
          font-weight: 600;
          cursor: pointer;
        }

        .text-btn:hover {
          text-decoration: underline;
        }

        .noti-body {
          overflow-y: auto;
          flex-grow: 1;
        }

        .noti-empty {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 3rem 1.5rem;
          text-align: center;
          gap: 0.5rem;
        }

        .check-success {
          color: var(--success);
          background-color: var(--success-light);
          padding: 0.375rem;
          border-radius: 50%;
          box-sizing: content-box;
        }

        .noti-empty p {
          font-size: 0.8125rem;
          color: var(--text-secondary);
        }

        .noti-item {
          display: flex;
          gap: 0.875rem;
          padding: 0.875rem 1rem;
          border-bottom: 1px solid var(--border-color);
          cursor: pointer;
          transition: background-color 0.2s ease;
          position: relative;
        }

        .noti-item:hover {
          background-color: var(--bg-primary);
        }

        .noti-item.unread {
          background-color: var(--primary-light);
        }

        .noti-icon {
          flex-shrink: 0;
          padding: 0.375rem;
          border-radius: 50%;
          box-sizing: content-box;
          height: 16px;
          width: 16px;
        }

        .noti-icon.success {
          background-color: var(--success-light);
          color: var(--success);
        }

        .noti-icon.danger {
          background-color: var(--danger-light);
          color: var(--danger);
        }

        .noti-icon.warning {
          background-color: var(--warning-light);
          color: var(--warning);
        }

        .noti-icon.info {
          background-color: var(--info-light);
          color: var(--info);
        }

        .noti-content {
          flex-grow: 1;
          display: flex;
          flex-direction: column;
          gap: 0.125rem;
        }

        .noti-content h4 {
          font-size: 0.8125rem;
          font-weight: 600;
          color: var(--text-primary);
        }

        .noti-content p {
          font-size: 0.75rem;
          color: var(--text-secondary);
          line-height: 1.3;
        }

        .noti-time {
          font-size: 0.7rem;
          color: var(--text-muted);
          margin-top: 0.25rem;
        }

        .unread-dot {
          width: 6px;
          height: 6px;
          background-color: var(--primary);
          border-radius: 50%;
          position: absolute;
          top: 1.25rem;
          right: 1rem;
        }
      `}</style>
    </header>
  );
};
