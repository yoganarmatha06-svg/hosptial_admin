import { useState, useRef, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Bell, Menu, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { useHospital } from '../utils/useHospital';
import { getTodayISO } from '../utils/storage';
import '../styles/navbar.css';

const PAGE_TITLES = {
  '/': { title: 'Dashboard', breadcrumb: 'Overview & Hospital Analytics' },
  '/doctors': { title: 'Doctors Management', breadcrumb: 'Medical Staff & Schedules' },
  '/staff': { title: 'Staff Management', breadcrumb: 'Hospital Support & Personnel' },
  '/attendance': { title: 'Staff Attendance', breadcrumb: 'Staff Management / Attendance' },
  '/appointments': { title: 'Appointments', breadcrumb: 'Scheduling & Visit Tracking' },
  '/reports': { title: 'Reports & Analytics', breadcrumb: 'Hospital Performance & Data Exports' },
  '/settings': { title: 'Settings', breadcrumb: 'Hospital Profile & Admin Security' },
};

export default function Navbar({
  collapsed,
  onToggleCollapse,
  onOpenMobileSidebar,
}) {
  const location = useLocation();
  const navigate = useNavigate();
  const { appointments } = useHospital();
  const [notifOpen, setNotifOpen] = useState(false);
  const dropdownRef = useRef(null);

  const pageMeta = PAGE_TITLES[location.pathname] || PAGE_TITLES['/'];
  const todayISO = getTodayISO();
  const todayPending = appointments.filter(
    (apt) => apt.date === todayISO && (apt.status === 'Pending' || apt.status === 'Confirmed')
  );

  useEffect(() => {
    const handleOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  return (
    <header className="navbar">
      <div className="navbar-left">
        <button
          type="button"
          className="navbar-toggle-btn navbar-mobile-btn"
          onClick={onOpenMobileSidebar}
          aria-label="Open navigation menu"
        >
          <Menu size={20} />
        </button>

        <button
          type="button"
          className="navbar-toggle-btn navbar-desktop-btn"
          onClick={onToggleCollapse}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <PanelLeftOpen size={19} /> : <PanelLeftClose size={19} />}
        </button>

        <div className="navbar-title-wrap">
          <div className="navbar-page-title">{pageMeta.title}</div>
          <div className="navbar-breadcrumb">{pageMeta.breadcrumb}</div>
        </div>
      </div>

      <div className="navbar-right">
        <div className="navbar-notif-wrap" ref={dropdownRef}>
          <button
            type="button"
            className="navbar-icon-btn"
            onClick={() => setNotifOpen((prev) => !prev)}
            aria-label="Today's appointment alerts"
          >
            <Bell size={18} />
            {todayPending.length > 0 && <span className="navbar-notif-dot" />}
          </button>

          {notifOpen && (
            <div className="navbar-dropdown">
              <div className="navbar-dropdown-header">
                <span>Today&apos;s Active Visits</span>
                <span className="status-badge info">{todayPending.length}</span>
              </div>
              <div className="navbar-dropdown-list">
                {todayPending.length === 0 ? (
                  <div className="navbar-dropdown-item">
                    <span className="navbar-dropdown-item-sub">
                      No pending or confirmed appointments for today.
                    </span>
                  </div>
                ) : (
                  todayPending.slice(0, 5).map((apt) => (
                    <div
                      key={apt.id}
                      className="navbar-dropdown-item"
                      onClick={() => {
                        setNotifOpen(false);
                        navigate('/appointments');
                      }}
                    >
                      <span className="navbar-dropdown-item-title">
                        {apt.patientName} • {apt.time}
                      </span>
                      <span className="navbar-dropdown-item-sub">
                        {apt.doctorName} ({apt.department})
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
