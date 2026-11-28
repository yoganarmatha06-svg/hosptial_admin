import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  CalendarCheck,
  CalendarCheck2,
  CalendarPlus,
  CheckCircle2,
  Clock,
  Eye,
  Pencil,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import PageHeader from '../components/PageHeader';
import StatCard from '../components/StatCard';
import SearchBar from '../components/SearchBar';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import StatusBadge from '../components/StatusBadge';
import {
  FormInput,
  FormRadioGroup,
  FormSelect,
  FormTextarea,
  SearchableSelect,
} from '../components/FormInput';
import { useHospital } from '../utils/useHospital';
import {
  APPOINTMENT_STATUSES,
  SPECIALIZATIONS,
  formatIndianPhoneInput,
  formatTime12Hour,
  generateNextId,
  getTodayISO,
  to24HourTime,
} from '../utils/storage';
import { validateAppointmentForm } from '../utils/validation';
import '../styles/dashboard.css';
import '../styles/pages.css';

const createEmptyAppointment = (id = null, defaultDate = getTodayISO()) => ({
  id,
  patientName: '',
  age: '',
  gender: 'Male',
  phone: '',
  doctorId: '',
  doctorName: '',
  department: '',
  date: defaultDate,
  time: '10:00',
  reason: '',
  status: 'Pending',
});

export default function Appointments() {
  const { appointments, setAppointments, doctors, showToast } =
    useHospital();
  const [searchParams, setSearchParams] = useSearchParams();
  const isBookingFromUrl = searchParams.get('action') === 'add';
  const statusFilter = searchParams.get('status') || '';
  const todayISO = getTodayISO();

  const [patientSearch, setPatientSearch] = useState('');
  const [doctorSearch, setDoctorSearch] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');

  const [manualModalOpen, setManualModalOpen] = useState(false);
  const [editingApt, setEditingApt] = useState(null);
  const [formState, setFormState] = useState(() =>
    createEmptyAppointment(null, todayISO)
  );
  const [formErrors, setFormErrors] = useState({});

  const [viewingApt, setViewingApt] = useState(null);
  const [deletingApt, setDeletingApt] = useState(null);

  const formModalOpen = manualModalOpen || isBookingFromUrl;
  const activeFormState =
    isBookingFromUrl && !editingApt && formState.id === null
      ? {
          ...formState,
          id: generateNextId(appointments, 'APT', 301),
        }
      : formState;

  const openBookModal = () => {
    setEditingApt(null);
    setFormState(
      createEmptyAppointment(generateNextId(appointments, 'APT', 301), todayISO)
    );
    setFormErrors({});
    setManualModalOpen(true);
  };

  const openEditModal = (appointment) => {
    setEditingApt(appointment);
    const matchedDoctor = doctors.find(
      (d) =>
        (appointment.doctorId && d.id === appointment.doctorId) ||
        (appointment.doctorName &&
          d.name.toLowerCase() === appointment.doctorName.toLowerCase())
    );
    setFormState({
      ...appointment,
      doctorId: appointment.doctorId || matchedDoctor?.id || '',
      doctorName: appointment.doctorName || matchedDoctor?.name || '',
      department: appointment.department || matchedDoctor?.specialization || '',
      reason: appointment.reason || '',
      time: to24HourTime(appointment.time) || '10:00',
    });
    setFormErrors({});
    setManualModalOpen(true);
  };

  const closeFormModal = () => {
    setManualModalOpen(false);
    setEditingApt(null);
    setFormState(createEmptyAppointment(null, todayISO));
    setFormErrors({});
    if (isBookingFromUrl) {
      const next = new URLSearchParams(searchParams);
      next.delete('action');
      setSearchParams(next, { replace: true });
    }
  };

  // Departments available for filtering
  const departmentOptions = useMemo(() => {
    const set = new Set(SPECIALIZATIONS);
    doctors.forEach((doc) => {
      if (doc.specialization) set.add(doc.specialization);
    });
    appointments.forEach((apt) => {
      if (apt.department) set.add(apt.department);
    });
    return Array.from(set);
  }, [doctors, appointments]);

  // Summary counts
  const summaryCounts = useMemo(() => {
    return appointments.reduce(
      (acc, apt) => {
        acc.total += 1;
        if (apt.status === 'Pending') acc.pending += 1;
        if (apt.status === 'Confirmed') acc.confirmed += 1;
        if (apt.status === 'Completed') acc.completed += 1;
        return acc;
      },
      { total: 0, pending: 0, confirmed: 0, completed: 0 }
    );
  }, [appointments]);

  const handlePhoneChange = (e) => {
    const formatted = formatIndianPhoneInput(e.target.value);
    setFormState((prev) => ({ ...prev, phone: formatted }));
    if (formErrors.phone) {
      setFormErrors((prev) => ({ ...prev, phone: '' }));
    }
  };

  const handleDoctorSelect = (option) => {
    setFormState((prev) => ({
      ...prev,
      doctorId: option.value,
      doctorName: option.doctorName,
      department: option.specialization || prev.department,
    }));
    if (formErrors.doctorId) {
      setFormErrors((prev) => ({ ...prev, doctorId: '' }));
    }
  };

  const activeDoctorOptions = useMemo(() => {
    // Only display active doctors (Available, Active, Busy)
    const activeList = doctors.filter((doc) => {
      const s = (doc.status || '').toLowerCase();
      return s === 'available' || s === 'active' || s === 'busy';
    });

    // If editing and selected doctor is not in activeList, preserve it
    const currentId = activeFormState.doctorId;
    if (currentId && !activeList.some((d) => d.id === currentId)) {
      const existing = doctors.find((d) => d.id === currentId);
      if (existing) activeList.push(existing);
    }

    return activeList.map((doc) => ({
      value: doc.id,
      label: `${doc.name} – ${doc.specialization}`,
      doctorName: doc.name,
      specialization: doc.specialization,
      subLabel: `${doc.id} • ${doc.qualification || doc.specialization}`,
    }));
  }, [doctors, activeFormState.doctorId]);

  const handleFieldChange = (event) => {
    const { name, value } = event.target;
    setFormState((prev) => ({ ...prev, [name]: value }));
    if (formErrors[name]) {
      setFormErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const errors = validateAppointmentForm(activeFormState, {
      todayISO,
      isEditing: Boolean(editingApt),
      originalDate: editingApt?.date || '',
      originalId: editingApt?.id || '',
      existingIds: appointments.map((apt) => apt.id),
    });

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      showToast(
        'Please resolve the highlighted validation errors.',
        'error',
        'Validation Error'
      );
      return;
    }

    const normalized = {
      ...activeFormState,
      id: String(activeFormState.id || '').trim(),
      patientName: activeFormState.patientName.trim(),
      age: activeFormState.age ? String(activeFormState.age).trim() : '',
      gender: activeFormState.gender || '',
      phone: activeFormState.phone.trim(),
      doctorId: (activeFormState.doctorId || '').trim(),
      doctorName: (activeFormState.doctorName || '').trim(),
      department: (activeFormState.department || '').trim(),
      time: formatTime12Hour(activeFormState.time),
      reason: (activeFormState.reason || '').trim(),
      status: activeFormState.status || 'Pending',
    };

    if (editingApt) {
      setAppointments((prev) =>
        prev.map((item) => (item.id === editingApt.id ? normalized : item))
      );
      showToast(`Appointment ${normalized.id} updated successfully.`, 'success');
    } else {
      setAppointments((prev) => [normalized, ...prev]);
      showToast(`Appointment ${normalized.id} booked successfully.`, 'success');
    }

    closeFormModal();
  };

  const confirmDelete = () => {
    if (!deletingApt) return;
    setAppointments((prev) => prev.filter((item) => item.id !== deletingApt.id));
    showToast(`Appointment ${deletingApt.id} deleted.`, 'success');
    setDeletingApt(null);
  };

  const handleStatusFilterChange = (nextStatus) => {
    const next = new URLSearchParams(searchParams);
    next.delete('action');
    if (nextStatus) {
      next.set('status', nextStatus);
    } else {
      next.delete('status');
    }
    setSearchParams(next, { replace: true });
  };

  const hasActiveFilters = Boolean(
    patientSearch || doctorSearch || statusFilter || departmentFilter || dateFilter
  );

  const resetFilters = () => {
    setPatientSearch('');
    setDoctorSearch('');
    setDepartmentFilter('');
    setDateFilter('');
    if (statusFilter) {
      const next = new URLSearchParams(searchParams);
      next.delete('status');
      setSearchParams(next, { replace: true });
    }
  };

  const filteredAppointments = useMemo(() => {
    const pQuery = patientSearch.trim().toLowerCase();
    const dQuery = doctorSearch.trim().toLowerCase();

    return appointments.filter((apt) => {
      if (
        pQuery &&
        !apt.patientName.toLowerCase().includes(pQuery) &&
        !(apt.reason && apt.reason.toLowerCase().includes(pQuery))
      )
        return false;
      if (dQuery && !apt.doctorName.toLowerCase().includes(dQuery)) return false;
      if (statusFilter && apt.status !== statusFilter) return false;
      if (departmentFilter && apt.department !== departmentFilter) return false;
      if (dateFilter && apt.date !== dateFilter) return false;
      return true;
    });
  }, [
    appointments,
    patientSearch,
    doctorSearch,
    statusFilter,
    departmentFilter,
    dateFilter,
  ]);

  const columns = [
    {
      key: 'id',
      label: 'Appointment ID',
      render: (row) => <span className="table-id-badge">{row.id}</span>,
    },
    {
      key: 'patientName',
      label: 'Patient Name',
      render: (row) => (
        <div>
          <span className="table-entity-name">{row.patientName || '—'}</span>
          {(row.gender || row.age) && (
            <div className="table-entity-sub">
              {[row.gender, row.age ? `${row.age} yrs` : ''].filter(Boolean).join(' • ')}
            </div>
          )}
        </div>
      ),
    },
    {
      key: 'doctorName',
      label: 'Doctor Name',
      render: (row) => (
        <div>
          <span className="table-entity-name">{row.doctorName || '—'}</span>
          {row.department && (
            <div className="table-entity-sub">{row.department}</div>
          )}
        </div>
      ),
    },
    {
      key: 'phone',
      label: 'Patient Phone',
      render: (row) => (
        <span className="table-phone-cell">{row.phone}</span>
      ),
    },
    {
      key: 'date',
      label: 'Appointment Date',
      render: (row) => (
        <span style={{ fontWeight: 500, color: 'var(--text)' }}>
          {row.date}
        </span>
      ),
    },
    {
      key: 'time',
      label: 'Appointment Time',
      render: (row) => (
        <span style={{ fontWeight: 500, color: 'var(--text)' }}>
          {formatTime12Hour(row.time)}
        </span>
      ),
    },
    {
      key: 'reason',
      label: 'Reason for Visit',
      render: (row) => (
        <span
          className="table-reason-text"
          title={row.reason || ''}
          style={{
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            maxWidth: '220px',
            lineHeight: '1.4',
            fontSize: '13px',
          }}
        >
          {row.reason || '—'}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'actions',
      label: 'Actions',
      className: 'table-actions-header',
      render: (row) => (
        <div className="table-appointment-actions">
          <button
            type="button"
            className="action-view-btn"
            onClick={() => setViewingApt(row)}
            title={`View details for ${row.patientName}`}
            aria-label={`View details for appointment ${row.id}`}
          >
            <Eye size={14} />
            <span>View Details</span>
          </button>
          <button
            type="button"
            className="btn-icon edit"
            onClick={() => openEditModal(row)}
            title="Edit Appointment"
            aria-label={`Edit appointment ${row.id}`}
          >
            <Pencil size={15} />
          </button>
          <button
            type="button"
            className="btn-icon delete"
            onClick={() => setDeletingApt(row)}
            title="Delete Appointment"
            aria-label={`Delete appointment ${row.id}`}
          >
            <Trash2 size={15} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="page-container">
      <PageHeader
        title="Appointment Management"
        subtitle="Book, track, and manage patient appointments across hospital departments."
        actions={
          <button
            type="button"
            className="btn btn-primary"
            onClick={openBookModal}
          >
            <CalendarPlus size={17} />
            <span>Book Appointment</span>
          </button>
        }
      />

      {/* Dashboard Summary Cards */}
      <section className="appointments-summary-grid" aria-label="Appointment Summary">
        <StatCard
          title="Total Appointments"
          value={summaryCounts.total}
          trend="All scheduled visits"
          icon={CalendarCheck}
          tone="slate"
        />
        <StatCard
          title="Pending Appointments"
          value={summaryCounts.pending}
          trend="Awaiting confirmation"
          icon={Clock}
          tone="amber"
        />
        <StatCard
          title="Confirmed Appointments"
          value={summaryCounts.confirmed}
          trend="Ready for consultation"
          icon={CheckCircle2}
          tone="teal"
        />
        <StatCard
          title="Completed Appointments"
          value={summaryCounts.completed}
          trend="Consultations finished"
          trendPositive
          icon={CalendarCheck2}
          tone="emerald"
        />
      </section>

      {/* Search & Filters */}
      <div className="appointments-toolbar">
        <div className="appointments-toolbar-row">
          <SearchBar
            value={patientSearch}
            onChange={setPatientSearch}
            placeholder="Search by Patient Name..."
          />
          <SearchBar
            value={doctorSearch}
            onChange={setDoctorSearch}
            placeholder="Search by Doctor Name..."
          />
        </div>

        <div className="appointments-toolbar-filters">
          <div className="toolbar-filters">
            <select
              className="filter-select"
              value={statusFilter}
              onChange={(e) => handleStatusFilterChange(e.target.value)}
              aria-label="Filter by Appointment Status"
            >
              <option value="">All Statuses</option>
              {APPOINTMENT_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>

            <select
              className="filter-select"
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              aria-label="Filter by Department"
            >
              <option value="">All Departments</option>
              {departmentOptions.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>

            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <input
                type="date"
                className="filter-date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                aria-label="Filter by Appointment Date"
              />
              {dateFilter && (
                <button
                  type="button"
                  className="btn-icon"
                  onClick={() => setDateFilter('')}
                  title="Clear date filter"
                  aria-label="Clear date filter"
                >
                  <X size={15} />
                </button>
              )}
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={resetFilters}
              >
                <RotateCcw size={14} />
                <span>Reset</span>
              </button>
            )}
          </div>

          <span className="records-count">
            {filteredAppointments.length}{' '}
            {filteredAppointments.length === 1 ? 'Appointment' : 'Appointments'}
          </span>
        </div>
      </div>

      {/* Appointment List Table */}
      <DataTable
        columns={columns}
        data={filteredAppointments}
        emptyTitle="No appointments found"
        emptyMessage="Adjust your search or filters, or click Book Appointment to schedule a visit."
        minWidth="1140px"
      />

      {/* Book / Edit Appointment Modal */}
      <Modal
        isOpen={formModalOpen}
        onClose={closeFormModal}
        title={editingApt ? 'Edit Appointment' : 'Book Appointment'}
        subtitle={
          editingApt
            ? `Updating details for ${editingApt.id}`
            : 'Enter patient details and reason for visit to schedule an appointment'
        }
        size="lg"
        footer={
          <>
            <button
              type="button"
              className="btn btn-outline"
              onClick={closeFormModal}
            >
              Cancel
            </button>
            <button
              type="submit"
              form="appointment-form"
              className="btn btn-primary"
            >
              Save Appointment
            </button>
          </>
        }
      >
        <form id="appointment-form" onSubmit={handleSubmit} noValidate>
          <div className="form-grid">
            <FormInput
              label="Appointment ID"
              name="id"
              value={activeFormState.id ?? ''}
              onChange={handleFieldChange}
              placeholder="e.g., APT-301 or 101"
              required
              error={formErrors.id}
            />

            <FormInput
              label="Patient Name"
              name="patientName"
              value={activeFormState.patientName ?? ''}
              onChange={handleFieldChange}
              placeholder="Enter patient full name"
              autoComplete="off"
              required
              error={formErrors.patientName}
            />

            <FormInput
              label="Age"
              name="age"
              type="number"
              min="1"
              max="120"
              value={activeFormState.age ?? ''}
              onChange={handleFieldChange}
              placeholder="e.g., 28"
              required
              error={formErrors.age}
            />

            <FormRadioGroup
              label="Gender"
              name="gender"
              value={activeFormState.gender ?? 'Male'}
              onChange={handleFieldChange}
              options={['Male', 'Female', 'Other']}
              required
              error={formErrors.gender}
            />

            <FormInput
              label="Patient Phone"
              name="phone"
              value={activeFormState.phone}
              onChange={handlePhoneChange}
              placeholder="+91 98765 43210"
              helper="India code + 10-digit mobile number"
              autoComplete="off"
              required
              error={formErrors.phone}
            />

            <SearchableSelect
              label="Select Doctor"
              name="doctorId"
              value={activeFormState.doctorId ?? ''}
              onSelect={handleDoctorSelect}
              options={activeDoctorOptions}
              placeholder="Search by doctor name or specialization..."
              required
              error={formErrors.doctorId}
            />

            <FormInput
              label="Appointment Date"
              name="date"
              type="date"
              min={todayISO}
              value={activeFormState.date}
              onChange={handleFieldChange}
              required
              error={formErrors.date}
            />

            <FormInput
              label="Appointment Time"
              name="time"
              type="time"
              value={activeFormState.time}
              onChange={handleFieldChange}
              required
              error={formErrors.time}
            />

            <FormSelect
              label="Appointment Status"
              name="status"
              value={activeFormState.status || 'Pending'}
              onChange={handleFieldChange}
              options={APPOINTMENT_STATUSES}
              required
              error={formErrors.status}
            />

            <FormTextarea
              label="Reason for Visit"
              name="reason"
              value={activeFormState.reason ?? ''}
              onChange={handleFieldChange}
              placeholder="Enter the reason for visiting the doctor..."
              rows={3}
              fullWidth
              required
              error={formErrors.reason}
            />
          </div>
        </form>
      </Modal>

      {/* View Appointment Modal */}
      <Modal
        isOpen={Boolean(viewingApt)}
        onClose={() => setViewingApt(null)}
        title="Appointment Details"
        subtitle={viewingApt?.id}
        size="md"
        footer={
          <>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setViewingApt(null)}
            >
              Close
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                const target = viewingApt;
                setViewingApt(null);
                openEditModal(target);
              }}
            >
              <Pencil size={15} />
              <span>Edit Appointment</span>
            </button>
          </>
        }
      >
        {viewingApt && (
          <div className="detail-grid">
            <div className="detail-item">
              <div className="detail-item-label">Appointment ID</div>
              <div className="detail-item-value">{viewingApt.id}</div>
            </div>
            <div className="detail-item">
              <div className="detail-item-label">Patient Name</div>
              <div className="detail-item-value">{viewingApt.patientName}</div>
            </div>
            {viewingApt.age && (
              <div className="detail-item">
                <div className="detail-item-label">Age</div>
                <div className="detail-item-value">{viewingApt.age} Years</div>
              </div>
            )}
            {viewingApt.gender && (
              <div className="detail-item">
                <div className="detail-item-label">Gender</div>
                <div className="detail-item-value">{viewingApt.gender}</div>
              </div>
            )}
            <div className="detail-item">
              <div className="detail-item-label">Patient Phone</div>
              <div className="detail-item-value">{viewingApt.phone}</div>
            </div>
            <div className="detail-item">
              <div className="detail-item-label">Doctor Name</div>
              <div className="detail-item-value">
                {viewingApt.doctorName || '—'}
                {viewingApt.department ? ` • ${viewingApt.department}` : ''}
              </div>
            </div>
            <div className="detail-item">
              <div className="detail-item-label">Appointment Date</div>
              <div className="detail-item-value">{viewingApt.date}</div>
            </div>
            <div className="detail-item">
              <div className="detail-item-label">Appointment Time</div>
              <div className="detail-item-value">
                {formatTime12Hour(viewingApt.time)}
              </div>
            </div>
            <div className="detail-item full">
              <div className="detail-item-label">Reason for Visit</div>
              <div className="detail-item-value" style={{ whiteSpace: 'pre-wrap', lineHeight: '1.5' }}>
                {viewingApt.reason || '—'}
              </div>
            </div>
            <div className="detail-item full">
              <div className="detail-item-label">Appointment Status</div>
              <div className="detail-item-value">
                <StatusBadge status={viewingApt.status} />
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={Boolean(deletingApt)}
        onClose={() => setDeletingApt(null)}
        onConfirm={confirmDelete}
        title="Delete Appointment"
        message={`Are you sure you want to delete appointment ${deletingApt?.id} for ${deletingApt?.patientName}? This action cannot be undone.`}
      />
    </div>
  );
}
