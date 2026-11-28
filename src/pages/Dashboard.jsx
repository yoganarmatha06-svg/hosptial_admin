import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  CalendarCheck,
  CalendarClock,
  CalendarPlus,
  Settings,
  Stethoscope,
  UserPlus,
  Users,
} from 'lucide-react';
import StatCard from '../components/StatCard';
import DataTable from '../components/DataTable';
import StatusBadge from '../components/StatusBadge';
import Avatar from '../components/Avatar';
import Modal from '../components/Modal';
import { useHospital } from '../utils/useHospital';
import { getTodayISO } from '../utils/storage';
import '../styles/dashboard.css';

export default function Dashboard() {
  const navigate = useNavigate();
  const { doctors, staff, appointments, settings } = useHospital();
  const [viewingAppointment, setViewingAppointment] = useState(null);

  const todayISO = getTodayISO();

  const todayAppointmentsCount = useMemo(
    () => appointments.filter((apt) => apt.date === todayISO).length,
    [appointments, todayISO]
  );

  const availableDoctorsCount = useMemo(
    () => doctors.filter((doc) => doc.status === 'Available').length,
    [doctors]
  );

  const activeStaffCount = useMemo(
    () => staff.filter((member) => member.status === 'Active').length,
    [staff]
  );

  const recentAppointments = useMemo(() => {
    return [...appointments]
      .sort((a, b) => String(b.date).localeCompare(String(a.date)))
      .slice(0, 5);
  }, [appointments]);

  const recentColumns = [
    {
      key: 'id',
      label: 'ID',
      render: (row) => <span className="table-id-badge">{row.id}</span>,
    },
    {
      key: 'patientName',
      label: 'Patient',
      render: (row) => (
        <div>
          <div className="table-entity-name">{row.patientName}</div>
          <div className="table-entity-sub table-phone-cell">{row.phone}</div>
        </div>
      ),
    },
    {
      key: 'doctorName',
      label: 'Doctor & Dept',
      render: (row) => (
        <div>
          <div className="table-entity-name">{row.doctorName}</div>
          <div className="table-entity-sub">{row.department}</div>
        </div>
      ),
    },
    {
      key: 'date',
      label: 'Schedule',
      render: (row) => (
        <div>
          <div className="table-entity-name">{row.date}</div>
          <div className="table-entity-sub">{row.time}</div>
        </div>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
  ];

  return (
    <div className="dashboard-page">
      <div className="dashboard-banner">
        <div>
          <h1 className="dashboard-banner-title">
            Welcome back, {settings.adminName}
          </h1>
          <p className="dashboard-banner-subtitle">
            {settings.hospitalName} • Operational overview of doctors, staff, and
            daily appointments.
          </p>
        </div>
        <div className="dashboard-banner-meta">
          <div className="dashboard-banner-chip">
            <Activity size={16} />
            <span>{availableDoctorsCount} Doctors Available</span>
          </div>
          <div className="dashboard-banner-chip">
            <CalendarClock size={16} />
            <span>{todayAppointmentsCount} Visits Today</span>
          </div>
        </div>
      </div>

      {/* 4 Statistic Cards */}
      <section className="stats-grid" aria-label="Hospital Key Metrics">
        <StatCard
          title="Total Doctors"
          value={doctors.length}
          trend={`${availableDoctorsCount} currently available`}
          trendPositive
          icon={Stethoscope}
          tone="slate"
        />
        <StatCard
          title="Total Staff"
          value={staff.length}
          trend={`${activeStaffCount} active personnel`}
          trendPositive
          icon={Users}
          tone="teal"
        />
        <StatCard
          title="Total Appointments"
          value={appointments.length}
          trend="All recorded schedules"
          icon={CalendarCheck}
          tone="emerald"
        />
        <StatCard
          title="Today's Appointments"
          value={todayAppointmentsCount}
          trend={`Scheduled for ${todayISO}`}
          icon={CalendarClock}
          tone="amber"
        />
      </section>

      {/* Quick Actions */}
      <section className="dashboard-grid-main">
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Quick Actions</h2>
              <p className="card-subtitle">Jump directly to common admin tasks</p>
            </div>
          </div>
          <div className="card-body">
            <div className="quick-actions-grid">
              <button
                type="button"
                className="quick-action-btn"
                onClick={() => navigate('/doctors?action=add')}
              >
                <span className="quick-action-icon">
                  <Stethoscope size={18} />
                </span>
                <span className="quick-action-title">Add Doctor</span>
                <span className="quick-action-desc">Register specialist profile</span>
              </button>

              <button
                type="button"
                className="quick-action-btn"
                onClick={() => navigate('/staff?action=add')}
              >
                <span className="quick-action-icon">
                  <UserPlus size={18} />
                </span>
                <span className="quick-action-title">Add Staff</span>
                <span className="quick-action-desc">Onboard support personnel</span>
              </button>

              <button
                type="button"
                className="quick-action-btn"
                onClick={() => navigate('/appointments?action=add')}
              >
                <span className="quick-action-icon">
                  <CalendarPlus size={18} />
                </span>
                <span className="quick-action-title">Book Appointment</span>
                <span className="quick-action-desc">Schedule a new visit</span>
              </button>

              <button
                type="button"
                className="quick-action-btn"
                onClick={() => navigate('/settings')}
              >
                <span className="quick-action-icon">
                  <Settings size={18} />
                </span>
                <span className="quick-action-title">Hospital Settings</span>
                <span className="quick-action-desc">Update profile & security</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Recent Appointments Table */}
      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Recent Appointments</h2>
            <p className="card-subtitle">Latest scheduled and completed consultations</p>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => navigate('/appointments')}
          >
            <span>All Appointments</span>
            <ArrowRight size={14} />
          </button>
        </div>
        <div style={{ padding: '0' }}>
          <DataTable
            columns={recentColumns}
            data={recentAppointments}
            onView={(row) => setViewingAppointment(row)}
            emptyTitle="No appointments scheduled"
            emptyMessage="Add a new appointment to see recent visits here."
            minWidth="680px"
          />
        </div>
      </section>

      <Modal
        isOpen={Boolean(viewingAppointment)}
        onClose={() => setViewingAppointment(null)}
        title="Appointment Summary"
        subtitle={viewingAppointment?.id}
        footer={
          <>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setViewingAppointment(null)}
            >
              Close
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                setViewingAppointment(null);
                navigate('/appointments');
              }}
            >
              Open Appointments
            </button>
          </>
        }
      >
        {viewingAppointment && (
          <div className="detail-grid">
            <div className="detail-item">
              <div className="detail-item-label">Patient Name</div>
              <div className="detail-item-value">{viewingAppointment.patientName}</div>
            </div>
            <div className="detail-item">
              <div className="detail-item-label">Phone Number</div>
              <div className="detail-item-value">{viewingAppointment.phone}</div>
            </div>
            <div className="detail-item">
              <div className="detail-item-label">Doctor</div>
              <div className="detail-item-value">{viewingAppointment.doctorName}</div>
            </div>
            <div className="detail-item">
              <div className="detail-item-label">Department</div>
              <div className="detail-item-value">{viewingAppointment.department}</div>
            </div>
            <div className="detail-item">
              <div className="detail-item-label">Date & Time</div>
              <div className="detail-item-value">
                {viewingAppointment.date} • {viewingAppointment.time}
              </div>
            </div>
            <div className="detail-item">
              <div className="detail-item-label">Status</div>
              <div className="detail-item-value">
                <StatusBadge status={viewingAppointment.status} />
              </div>
            </div>
            <div className="detail-item full">
              <div className="detail-item-label">Reason for Visit</div>
              <div className="detail-item-value">{viewingAppointment.reason}</div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
