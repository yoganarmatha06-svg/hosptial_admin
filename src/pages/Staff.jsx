import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Plus, UserCheck } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import SearchBar from '../components/SearchBar';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import StatusBadge from '../components/StatusBadge';
import Avatar from '../components/Avatar';
import {
  FormInput,
  FormSelect,
} from '../components/FormInput';
import { useHospital } from '../utils/useHospital';
import {
  STAFF_DEPARTMENTS,
  STAFF_DESIGNATIONS,
  STAFF_STATUSES,
  formatCurrency,
  formatIndianPhoneInput,
  generateNextId,
  getTodayISO,
} from '../utils/storage';
import { validateStaffForm } from '../utils/validation';
import '../styles/pages.css';

const EMPTY_STAFF = {
  id: '',
  name: '',
  profileImage: '',
  gender: 'Female',
  phone: '',
  email: '',
  department: '',
  designation: '',
  joiningDate: getTodayISO(),
  salary: '',
  status: 'Active',
};

export default function Staff() {
  const navigate = useNavigate();
  const { staff, setStaff, showToast } = useHospital();
  const [searchParams, setSearchParams] = useSearchParams();
  const shouldOpenAdd = searchParams.get('action') === 'add';

  const [searchQuery, setSearchQuery] = useState('');
  const [deptFilter, setDeptFilter] = useState('');

  const [formModalOpen, setFormModalOpen] = useState(shouldOpenAdd);
  const [editingMember, setEditingMember] = useState(null);
  const [formState, setFormState] = useState(() =>
    shouldOpenAdd
      ? {
          ...EMPTY_STAFF,
          id: generateNextId(staff, 'STF', 201),
          joiningDate: getTodayISO(),
        }
      : EMPTY_STAFF
  );
  const [formErrors, setFormErrors] = useState({});

  const [viewingMember, setViewingMember] = useState(null);
  const [deletingMember, setDeletingMember] = useState(null);

  const openAddModal = () => {
    setEditingMember(null);
    setFormState({
      ...EMPTY_STAFF,
      id: generateNextId(staff, 'STF', 201),
      joiningDate: getTodayISO(),
    });
    setFormErrors({});
    setFormModalOpen(true);
  };

  useEffect(() => {
    if (shouldOpenAdd) {
      setSearchParams({}, { replace: true });
    }
  }, [shouldOpenAdd, setSearchParams]);

  const openEditModal = (member) => {
    setEditingMember(member);
    setFormState({ ...member });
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

  const handleSubmit = (event) => {
    event.preventDefault();
    const errors = validateStaffForm(formState);
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      showToast('Please fix the highlighted staff fields.', 'error', 'Validation Error');
      return;
    }

    const normalized = {
      ...formState,
      name: formState.name.trim(),
      phone: formState.phone.trim(),
      email: formState.email.trim(),
      department: (formState.department || '').trim(),
      status: formState.status || 'Active',
    };

    if (editingMember) {
      setStaff((prev) =>
        prev.map((item) => (item.id === editingMember.id ? normalized : item))
      );
      showToast(`${normalized.name} record updated successfully.`, 'success');
    } else {
      setStaff((prev) => [normalized, ...prev]);
      showToast(`${normalized.name} added to hospital staff.`, 'success');
    }
    setFormModalOpen(false);
  };

  const confirmDelete = () => {
    if (!deletingMember) return;
    setStaff((prev) => prev.filter((item) => item.id !== deletingMember.id));
    showToast(`${deletingMember.name} removed from staff directory.`, 'success');
    setDeletingMember(null);
  };

  const filteredStaff = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return staff.filter((member) => {
      const matchesDept = !deptFilter || member.department === deptFilter;
      if (!matchesDept) return false;
      if (!q) return true;
      return (
        member.id.toLowerCase().includes(q) ||
        member.name.toLowerCase().includes(q) ||
        member.designation.toLowerCase().includes(q) ||
        member.department.toLowerCase().includes(q) ||
        member.email.toLowerCase().includes(q) ||
        member.phone.toLowerCase().includes(q)
      );
    });
  }, [staff, searchQuery, deptFilter]);

  const columns = [
    {
      key: 'id',
      label: 'Staff ID',
      render: (row) => <span className="table-id-badge">{row.id}</span>,
    },
    {
      key: 'name',
      label: 'Staff Member',
      render: (row) => (
        <div className="table-entity-cell">
          <Avatar src={row.profileImage} name={row.name} />
          <div>
            <div className="table-entity-name">{row.name}</div>
            <div className="table-entity-sub">{row.gender}</div>
          </div>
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
      key: 'joiningDate',
      label: 'Joining Date',
    },
    {
      key: 'salary',
      label: 'Salary',
      render: (row) => <strong>{formatCurrency(row.salary)}/mo</strong>,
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
        title="Staff Management"
        subtitle="Manage nursing, laboratory, pharmacy, reception, and support teams."
        actions={
          <>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => navigate('/attendance')}
            >
              <UserCheck size={17} />
              <span>Staff Attendance</span>
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={openAddModal}
            >
              <Plus size={17} />
              <span>Add Staff</span>
            </button>
          </>
        }
      />

      <div className="toolbar-card">
        <SearchBar
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Search by ID, name, designation, or department..."
        />
        <div className="toolbar-filters">
          <select
            className="filter-select"
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            aria-label="Filter by Department"
          >
            <option value="">All Departments</option>
            {STAFF_DEPARTMENTS.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>
          <span className="records-count">
            {filteredStaff.length} {filteredStaff.length === 1 ? 'Member' : 'Members'}
          </span>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={filteredStaff}
        onView={(row) => setViewingMember(row)}
        onEdit={openEditModal}
        onDelete={(row) => setDeletingMember(row)}
        emptyTitle="No staff members found"
        emptyMessage="Try clearing your department filter or add a new staff member."
        minWidth="880px"
      />

      {/* Add / Edit Staff Modal */}
      <Modal
        isOpen={formModalOpen}
        onClose={() => setFormModalOpen(false)}
        title={editingMember ? 'Edit Staff Member' : 'Add Staff Member'}
        subtitle={
          editingMember
            ? `Updating record for ${editingMember.id}`
            : 'Enter hospital staff information'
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
            <button type="submit" form="staff-form" className="btn btn-primary">
              {editingMember ? 'Save Changes' : 'Add Staff'}
            </button>
          </>
        }
      >
        <form id="staff-form" onSubmit={handleSubmit} noValidate>
          <div className="form-grid">
            <FormInput
              label="Staff ID"
              name="id"
              value={formState.id}
              readOnly
              required
            />
            <FormInput
              label="Staff Name"
              name="name"
              value={formState.name}
              onChange={handleFieldChange}
              placeholder="e.g., Claire Bennett"
              required
              error={formErrors.name}
            />

            <FormSelect
              label="Gender"
              name="gender"
              value={formState.gender}
              onChange={handleFieldChange}
              options={['Male', 'Female', 'Other']}
              required
              error={formErrors.gender}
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
              placeholder="staff@hospitaladmin.org"
              required
              error={formErrors.email}
            />
            <FormSelect
              label="Designation"
              name="designation"
              value={formState.designation}
              onChange={handleFieldChange}
              options={STAFF_DESIGNATIONS}
              required
              error={formErrors.designation}
            />
            <FormInput
              label="Joining Date"
              name="joiningDate"
              type="date"
              value={formState.joiningDate}
              onChange={handleFieldChange}
              required
              error={formErrors.joiningDate}
            />
            <FormInput
              label="Monthly Salary (₹)"
              name="salary"
              type="number"
              min="1"
              value={formState.salary}
              onChange={handleFieldChange}
              placeholder="e.g., 35000"
              required
              error={formErrors.salary}
            />
            <FormSelect
              label="Status"
              name="status"
              value={formState.status}
              onChange={handleFieldChange}
              options={STAFF_STATUSES}
              fullWidth
              error={formErrors.status}
            />
          </div>
        </form>
      </Modal>

      {/* View Staff Modal */}
      <Modal
        isOpen={Boolean(viewingMember)}
        onClose={() => setViewingMember(null)}
        title="Staff Member Details"
        subtitle={viewingMember?.id}
        size="md"
        footer={
          <>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setViewingMember(null)}
            >
              Close
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                const target = viewingMember;
                setViewingMember(null);
                openEditModal(target);
              }}
            >
              Edit Staff
            </button>
          </>
        }
      >
        {viewingMember && (
          <>
            <div className="detail-hero">
              <Avatar
                src={viewingMember.profileImage}
                name={viewingMember.name}
                className="detail-avatar"
              />
              <div>
                <div className="detail-name">{viewingMember.name}</div>
                <div className="detail-sub">
                  {viewingMember.designation}
                </div>
                <StatusBadge status={viewingMember.status} />
              </div>
            </div>

            <div className="detail-grid">
              <div className="detail-item">
                <div className="detail-item-label">Staff ID</div>
                <div className="detail-item-value">{viewingMember.id}</div>
              </div>
              <div className="detail-item">
                <div className="detail-item-label">Gender</div>
                <div className="detail-item-value">{viewingMember.gender}</div>
              </div>
              <div className="detail-item">
                <div className="detail-item-label">Designation</div>
                <div className="detail-item-value">{viewingMember.designation}</div>
              </div>
              <div className="detail-item">
                <div className="detail-item-label">Phone Number</div>
                <div className="detail-item-value">{viewingMember.phone}</div>
              </div>
              <div className="detail-item">
                <div className="detail-item-label">Email Address</div>
                <div className="detail-item-value">{viewingMember.email}</div>
              </div>
              <div className="detail-item">
                <div className="detail-item-label">Joining Date</div>
                <div className="detail-item-value">{viewingMember.joiningDate}</div>
              </div>
              <div className="detail-item">
                <div className="detail-item-label">Monthly Salary</div>
                <div className="detail-item-value">
                  {formatCurrency(viewingMember.salary)}
                </div>
              </div>
            </div>
          </>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deletingMember)}
        onClose={() => setDeletingMember(null)}
        onConfirm={confirmDelete}
        title="Delete Staff Record"
        message={`Are you sure you want to remove ${deletingMember?.name} (${deletingMember?.id})? This action cannot be undone.`}
      />
    </div>
  );
}
