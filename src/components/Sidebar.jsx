import { NavLink, useLocation } from 'react-router-dom';
import {
  Activity,
  BarChart3,
  CalendarCheck,
  LayoutDashboard,
  Settings,
  ShieldCheck,
  Stethoscope,
  Users,
  X,
} from 'lucide-react';
import { useHospital } from '../utils/useHospital';
import '../styles/sidebar.css';

const MENU_ITEMS = [
  { label: 'Dashboard', path: '/', icon: LayoutDashboard },
  { label: 'Doctors', path: '/doctors', icon: Stethoscope },
  { label: 'Staff', path: '/staff', icon: Users },
  { label: 'Appointments', path: '/appointments', icon: CalendarCheck },
  { label: 'Reports', path: '/reports', icon: BarChart3 },
  { label: 'Settings', path: '/settings', icon: Settings },
];

export default function Sidebar({ collapsed, mobileOpen, onCloseMobile }) {
  const { settings } = useHospital();
  const location = useLocation();

  return (
    <>
      <div
        className={`sidebar-backdrop ${mobileOpen ? 'visible' : ''}`}
        onClick={onCloseMobile}
        aria-hidden="true"
      />
      <aside
        className={`sidebar ${collapsed ? 'collapsed' : ''} ${
          mobileOpen ? 'mobile-open' : ''
        }`}
        aria-label="Primary Navigation"
      >
        <div className="sidebar-brand">
          <NavLink to="/" className="sidebar-brand-link" onClick={onCloseMobile}>
            <div className="sidebar-logo-box">
              {settings.hospitalLogo ? (
                <img
                  src={settings.hospitalLogo}
                  alt={settings.hospitalName}
                  className="sidebar-logo-img"
                />
              ) : (
                <Activity size={20} strokeWidth={2.2} />
              )}
            </div>
            <div className="sidebar-brand-text">
              <span className="sidebar-brand-name" title={settings.hospitalName}>
                {settings.hospitalName}
              </span>
              <span className="sidebar-brand-tag">Admin Portal</span>
            </div>
          </NavLink>

          <button
            type="button"
            className="sidebar-mobile-close"
            onClick={onCloseMobile}
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        </div>

        <div className="sidebar-section-label">{collapsed ? 'Menu' : 'Management'}</div>

        <nav className="sidebar-nav">
          {MENU_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                onClick={onCloseMobile}
                title={collapsed ? item.label : undefined}
                className={({ isActive }) => {
                  const isStaffParentActive =
                    item.path === '/staff' &&
                    location.pathname.startsWith('/attendance');
                  return `sidebar-link ${
                    isActive || isStaffParentActive ? 'active' : ''
                  }`;
                }}
              >
                <Icon size={19} className="sidebar-link-icon" />
                <span className="sidebar-link-label">{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-help-card">
            <div className="sidebar-help-icon">
              <ShieldCheck size={18} />
            </div>
            <div className="sidebar-help-text">
              <div className="sidebar-help-title">System Active</div>
              <div className="sidebar-help-sub">Local Storage Synced</div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
