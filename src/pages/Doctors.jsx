import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Plus } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import SearchBar from '../components/SearchBar';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import StatusBadge from '../components/StatusBadge';
import Avatar from '../components/Avatar';
import {
  FormInput,
  FormRadioGroup,
  FormSelect,
} from '../components/FormInput';
import { useHospital } from '../utils/useHospital';
import {
  DOCTOR_STATUSES,
  SPECIALIZATIONS,
  WEEK_DAYS,
  formatCurrency,
  formatIndianPhoneInput,
  generateNextId,
} from '../utils/storage';
import { validateDoctorForm } from '../utils/validation';
import '../styles/pages.css';

const EMPTY_DOCTOR = {
  id: '',
  name: '',
  profileImage: '',
  gender: 'Male',
  specialization: '',
  qualification: '',
  experience: '',
  phone: '',
  email: '',
  consultationFee: '',
  availableDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
  availableTime: '09:00 AM - 02:00 PM',
  status: 'Available',
};

export default function Doctors() {
  const { doctors, setDoctors, showToast } = useHospital();
  const [searchParams, setSearchParams] = useSearchParams();
  const shouldOpenAdd = searchParams.get('action') === 'add';

  const [searchQuery, setSearchQuery] = useState('');
  const [specFilter, setSpecFilter] = useState('');

  const [formModalOpen, setFormModalOpen] = useState(shouldOpenAdd);
  const [editingDoctor, setEditingDoctor] = useState(null);
  const [formState, setFormState] = useState(() =>
    shouldOpenAdd
      ? { ...EMPTY_DOCTOR, id: generateNextId(doctors, 'DOC', 101) }
      : EMPTY_DOCTOR
  );
  const [formErrors, setFormErrors] = useState({});

  const [viewingDoctor, setViewingDoctor] = useState(null);
  const [deletingDoctor, setDeletingDoctor] = useState(null);

  const openAddModal = () => {
    setEditingDoctor(null);
    setFormState({
      ...EMPTY_DOCTOR,
      id: generateNextId(doctors, 'DOC', 101),
    });
    setFormErrors({});
    setFormModalOpen(true);
  };

  useEffect(() => {
    if (shouldOpenAdd) {
      setSearchParams({}, { replace: true });
    }
  }, [shouldOpenAdd, setSearchParams]);

  const openEditModal = (doctor) => {
    setEditingDoctor(doctor);
    setFormState({
      ...doctor,
      availableDays: Array.isArray(doctor.availableDays)
        ? doctor.availableDays
        : [],
    });
    setFormErrors({});
    setFormModalOpen(true);
  };

  const handleFieldChange = (event) => {
    const { name, value } = event.target;
    setFormState((prev) => ({ ...prev, [name]: value }));
    if (formErrors[name]) {
      setFormErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handlePhoneChange = (event) => {
    const formatted = formatIndianPhoneInput(event.target.value);
    setFormState((prev) => ({ ...prev, phone: formatted }));
    if (formErrors.phone) {
      setFormErrors((prev) => ({ ...prev, phone: '' }));
    }
  };

  const toggleDay = (day) => {
    setFormState((prev) => {
      const exists = prev.availableDays.includes(day);
      const updated = exists
        ? prev.availableDays.filter((d) => d !== day)
        : [...prev.availableDays, day];
      return { ...prev, availableDays: updated };
    });
    if (formErrors.availableDays) {
      setFormErrors((prev) => ({ ...prev, availableDays: '' }));
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const errors = validateDoctorForm(formState);
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      showToast('Please correct the highlighted fields.', 'error', 'Validation Error');
      return;
    }

    const normalized = {
      ...formState,
      name: formState.name.trim(),
      qualification: formState.qualification.trim(),
      phone: formState.phone.trim(),
      email: formState.email.trim(),
      availableTime: formState.availableTime.trim(),
    };

    if (editingDoctor) {
      setDoctors((prev) =>
        prev.map((doc) => (doc.id === editingDoctor.id ? normalized : doc))
      );
      showToast(`${normalized.name} profile updated successfully.`, 'success');
    } else {
      setDoctors((prev) => [normalized, ...prev]);
      showToast(`${normalized.name} added to hospital directory.`, 'success');
    }
    setFormModalOpen(false);
  };

  const confirmDelete = () => {
    if (!deletingDoctor) return;
    setDoctors((prev) => prev.filter((doc) => doc.id !== deletingDoctor.id));
    showToast(`${deletingDoctor.name} removed from doctors list.`, 'success');
    setDeletingDoctor(null);
  };

  const filteredDoctors = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return doctors.filter((doc) => {
      const matchesSpec = !specFilter || doc.specialization === specFilter;
      if (!matchesSpec) return false;
      if (!q) return true;
      return (
        doc.id.toLowerCase().includes(q) ||
        doc.name.toLowerCase().includes(q) ||
        doc.specialization.toLowerCase().includes(q) ||
        doc.qualification.toLowerCase().includes(q) ||
        doc.email.toLowerCase().includes(q) ||
        doc.phone.toLowerCase().includes(q)
      );
    });
  }, [doctors, searchQuery, specFilter]);

  const columns = [
    {
      key: 'id',
      label: 'Doctor ID',
      render: (row) => <span className="table-id-badge">{row.id}</span>,
    },
    {
      key: 'name',
      label: 'Doctor',
      render: (row) => (
        <div className="table-entity-cell">
          <Avatar src={row.profileImage} name={row.name} />
          <div>
            <div className="table-entity-name">{row.name}</div>
            <div className="table-entity-sub">
              {row.qualification} • {row.gender}
            </div>
          </div>
        </div>
      ),
    },
    {
      key: 'specialization',
      label: 'Specialization',
      render: (row) => (
        <div>
          <div className="table-entity-name">{row.specialization}</div>
          <div className="table-entity-sub">{row.experience} yrs experience</div>
        </div>
      ),
    },
    {
      key: 'contact',
      label: 'Contact',
      render: (row) => (
        <div>
          <div className="table-phone-cell">{row.phone}</div>
          <div className="table-entity-sub">{row.email}</div>
        </div>
      ),
    },
    {
      key: 'schedule',
      label: 'Availability',
      render: (row) => (
        <div>
          <div className="table-entity-name">
            {Array.isArray(row.availableDays)
              ? row.availableDays.join(', ')
              : row.availableDays}
          </div>
          <div className="table-entity-sub">{row.availableTime}</div>
        </div>
      ),
    },
    {
      key: 'consultationFee',
      label: 'Fee',
      render: (row) => <strong>{formatCurrency(row.consultationFee)}</strong>,
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
  ];

  return (
    <div className="page-container">
      <PageHeader
        title="Doctors Management"
        subtitle="Manage medical specialists, consultation schedules, and duty status."
        actions={
          <button type="button" className="btn btn-primary" onClick={openAddModal}>
            <Plus size={17} />
            <span>Add Doctor</span>
          </button>
        }
      />

      <div className="toolbar-card">
        <SearchBar
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Search by ID, name, specialization, or email..."
        />
        <div className="toolbar-filters">
          <select
            className="filter-select"
            value={specFilter}
            onChange={(e) => setSpecFilter(e.target.value)}
            aria-label="Filter by Specialization"
          >
            <option value="">All Specializations</option>
            {SPECIALIZATIONS.map((spec) => (
              <option key={spec} value={spec}>
                {spec}
              </option>
            ))}
          </select>
          <span className="records-count">
            {filteredDoctors.length} {filteredDoctors.length === 1 ? 'Doctor' : 'Doctors'}
          </span>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={filteredDoctors}
        onView={(row) => setViewingDoctor(row)}
        onEdit={openEditModal}
        onDelete={(row) => setDeletingDoctor(row)}
        emptyTitle="No doctors match your search"
        emptyMessage="Adjust your specialization filter or add a new doctor."
        minWidth="920px"
      />

      {/* Add / Edit Doctor Modal */}
      <Modal
        isOpen={formModalOpen}
        onClose={() => setFormModalOpen(false)}
        title={editingDoctor ? 'Edit Doctor Profile' : 'Add New Doctor'}
        subtitle={
          editingDoctor
            ? `Updating record for ${editingDoctor.id}`
            : 'Complete the specialist details below'
        }
        size="lg"
        footer={
          <>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setFormModalOpen(false)}
            >
              Cancel
            </button>
            <button type="submit" form="doctor-form" className="btn btn-primary">
              {editingDoctor ? 'Save Changes' : 'Add Doctor'}
            </button>
          </>
        }
      >
        <form id="doctor-form" onSubmit={handleSubmit} noValidate>
          <div className="form-grid">
            <FormInput
              label="Doctor ID"
              name="id"
              value={formState.id}
              readOnly
              required
            />
            <FormInput
              label="Doctor Name"
              name="name"
              value={formState.name}
              onChange={handleFieldChange}
              placeholder="e.g., Dr. Elena Rostova"
              required
              error={formErrors.name}
            />

            <FormRadioGroup
              label="Gender"
              name="gender"
              value={formState.gender}
              onChange={handleFieldChange}
              options={['Male', 'Female']}
              required
              error={formErrors.gender}
            />
            <FormSelect
              label="Specialization"
              name="specialization"
              value={formState.specialization}
              onChange={handleFieldChange}
              options={SPECIALIZATIONS}
              required
              error={formErrors.specialization}
            />
            <FormInput
              label="Qualification"
              name="qualification"
              value={formState.qualification}
              onChange={handleFieldChange}
              placeholder="e.g., MD, DM (Cardiology)"
              required
              error={formErrors.qualification}
            />
            <FormInput
              label="Experience (Years)"
              name="experience"
              type="number"
              min="0"
              max="70"
              value={formState.experience}
              onChange={handleFieldChange}
              placeholder="e.g., 10"
              required
              error={formErrors.experience}
            />
            <FormInput
              label="Phone Number"
              name="phone"
              value={formState.phone}
              onChange={handlePhoneChange}
              placeholder="+91 98765 43210"
              maxLength={17}
              autoComplete="off"
              required
              error={formErrors.phone}
            />
            <FormInput
              label="Email Address"
              name="email"
              type="email"
              value={formState.email}
              onChange={handleFieldChange}
              placeholder="doctor@hospitaladmin.org"
              required
              error={formErrors.email}
            />
            <FormInput
              label="Consultation Fee (₹)"
              name="consultationFee"
              type="number"
              min="1"
              value={formState.consultationFee}
              onChange={handleFieldChange}
              placeholder="e.g., 500"
              required
              error={formErrors.consultationFee}
            />
            <FormSelect
              label="Status"
              name="status"
              value={formState.status}
              onChange={handleFieldChange}
              options={DOCTOR_STATUSES}
              required
              error={formErrors.status}
            />

            <div className="form-group full-width">
              <label className="form-label">
                <span>Available Days</span>
                <span className="required">*</span>
              </label>
              <div className="days-selector">
                {WEEK_DAYS.map((day) => {
                  const selected = formState.availableDays.includes(day);
                  return (
                    <button
                      key={day}
                      type="button"
                      className={`day-pill ${selected ? 'selected' : ''}`}
                      onClick={() => toggleDay(day)}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>
              {formErrors.availableDays && (
                <span className="form-error">{formErrors.availableDays}</span>
              )}
            </div>

            <FormInput
              label="Available Time"
              name="availableTime"
              value={formState.availableTime}
              onChange={handleFieldChange}
              placeholder="e.g., 09:00 AM - 02:00 PM"
              required
              fullWidth
              error={formErrors.availableTime}
            />
          </div>
        </form>
      </Modal>

      {/* View Doctor Details Modal */}
      <Modal
        isOpen={Boolean(viewingDoctor)}
        onClose={() => setViewingDoctor(null)}
        title="Doctor Profile Details"
        subtitle={viewingDoctor?.id}
        size="md"
        footer={
          <>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setViewingDoctor(null)}
            >
              Close
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                const target = viewingDoctor;
                setViewingDoctor(null);
                openEditModal(target);
              }}
            >
              Edit Profile
            </button>
          </>
        }
      >
        {viewingDoctor && (
          <>
            <div className="detail-hero">
              <Avatar
                src={viewingDoctor.profileImage}
                name={viewingDoctor.name}
                className="detail-avatar"
              />
              <div>
                <div className="detail-name">{viewingDoctor.name}</div>
                <div className="detail-sub">
                  {viewingDoctor.specialization} • {viewingDoctor.qualification}
                </div>
                <StatusBadge status={viewingDoctor.status} />
              </div>
            </div>

            <div className="detail-grid">
              <div className="detail-item">
                <div className="detail-item-label">Doctor ID</div>
                <div className="detail-item-value">{viewingDoctor.id}</div>
              </div>
              <div className="detail-item">
                <div className="detail-item-label">Gender</div>
                <div className="detail-item-value">{viewingDoctor.gender}</div>
              </div>
              <div className="detail-item">
                <div className="detail-item-label">Experience</div>
                <div className="detail-item-value">
                  {viewingDoctor.experience} Years
                </div>
              </div>
              <div className="detail-item">
                <div className="detail-item-label">Consultation Fee</div>
                <div className="detail-item-value">
                  {formatCurrency(viewingDoctor.consultationFee)}
                </div>
              </div>
              <div className="detail-item">
                <div className="detail-item-label">Phone Number</div>
                <div className="detail-item-value">{viewingDoctor.phone}</div>
              </div>
              <div className="detail-item">
                <div className="detail-item-label">Email Address</div>
                <div className="detail-item-value">{viewingDoctor.email}</div>
              </div>
              <div className="detail-item">
                <div className="detail-item-label">Available Days</div>
                <div className="detail-item-value">
                  {Array.isArray(viewingDoctor.availableDays)
                    ? viewingDoctor.availableDays.join(', ')
                    : viewingDoctor.availableDays}
                </div>
              </div>
              <div className="detail-item">
                <div className="detail-item-label">Available Time</div>
                <div className="detail-item-value">{viewingDoctor.availableTime}</div>
              </div>
            </div>
          </>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deletingDoctor)}
        onClose={() => setDeletingDoctor(null)}
        onConfirm={confirmDelete}
        title="Delete Doctor Record"
        message={`Are you sure you want to remove ${deletingDoctor?.name} (${deletingDoctor?.id})? This action cannot be undone.`}
      />
    </div>
  );
}
