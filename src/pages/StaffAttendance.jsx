import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  Eye,
  Filter,
  Pencil,
  Plus,
  RotateCcw,
  Trash2,
  UserCheck,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import PageHeader from '../components/PageHeader';
import StatCard from '../components/StatCard';
import SearchBar from '../components/SearchBar';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import StatusBadge from '../components/StatusBadge';
import Avatar from '../components/Avatar';
import { FormInput, FormSelect, FormTextarea } from '../components/FormInput';
import { useHospital } from '../utils/useHospital';
import {
  ATTENDANCE_STATUSES,
  calculateWorkingHours,
  formatTime12Hour,
  generateNextId,
  getTodayISO,
  to24HourTime,
} from '../utils/storage';
import { validateAttendanceForm } from '../utils/validation';
import '../styles/attendance.css';
import '../styles/reports.css';
import '../styles/pages.css';

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const CALENDAR_YEARS = [2023, 2024, 2025, 2026, 2027, 2028];

// Date range calculation helpers
const getStartOfWeekISO = () => {
  const d = new Date();
  const day = d.getDay();
  const diff = (day === 0 ? -6 : 1) - day;
  const monday = new Date(d);
  monday.setDate(d.getDate() + diff);
  return monday.toISOString().slice(0, 10);
};

const getEndOfWeekISO = () => {
  const d = new Date();
  const day = d.getDay();
  const diff = (day === 0 ? 0 : 7) - day;
  const sunday = new Date(d);
  sunday.setDate(d.getDate() + diff);
  return sunday.toISOString().slice(0, 10);
};

const getStartOfMonthISO = () => {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}-01`;
};

const getEndOfMonthISO = () => {
  const d = new Date();
  const y = d.getFullYear();
  const lastDay = new Date(y, d.getMonth() + 1, 0).getDate();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}-${String(lastDay).padStart(2, '0')}`;
};

// CSV Download Helper
function downloadAttendanceCSV(filename, records) {
  if (!records || records.length === 0) return;
  const keys = [
    'Attendance ID',
    'Staff ID',
    'Staff Name',
    'Date',
    'Check In',
    'Check Out',
    'Working Hours',
    'Status',
    'Notes',
  ];
  const rows = records.map((r) => ({
    'Attendance ID': r.id,
    'Staff ID': r.staffId,
    'Staff Name': r.staffName,
    Date: r.date,
    'Check In': formatTime12Hour(r.checkIn) || '—',
    'Check Out': formatTime12Hour(r.checkOut) || '—',
    'Working Hours': r.workingHours || '0.0 hrs',
    Status: r.status,
    Notes: r.notes || '—',
  }));

  const separator = ',';
  const csvContent =
    '\uFEFF' +
    keys.join(separator) +
    '\n' +
    rows
      .map((row) =>
        keys
          .map((k) => {
            let cell = row[k] === null || row[k] === undefined ? '' : String(row[k]);
            cell = cell.replace(/"/g, '""');
            if (cell.search(/("|,|\n)/g) >= 0) {
              cell = `"${cell}"`;
            }
            return cell;
          })
          .join(separator)
      )
      .join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

const createEmptyAttendance = (defaultDate = getTodayISO()) => ({
  id: null,
  staffId: '',
  staffName: '',
  date: defaultDate,
  checkIn: '09:00',
  checkOut: '17:00',
  status: 'Present',
  notes: '',
});

export default function StaffAttendance() {
  const navigate = useNavigate();
  const { staff, attendance, setAttendance, showToast } = useHospital();
  const todayISO = getTodayISO();

  // View Switcher (Staff Summary vs Daily Timesheet Logs)
  const [viewMode, setViewMode] = useState('summary');

  // Filters State
  const [dateFilterMode, setDateFilterMode] = useState('month');
  const [customStart, setCustomStart] = useState(getStartOfMonthISO());
  const [customEnd, setCustomEnd] = useState(todayISO);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Modals State
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [viewingRecord, setViewingRecord] = useState(null);
  const [deletingRecord, setDeletingRecord] = useState(null);

  // Individual Monthly Attendance Calendar State
  const [calendarStaff, setCalendarStaff] = useState(null);
  const [calYear, setCalYear] = useState(() => new Date().getFullYear());
  const [calMonth, setCalMonth] = useState(() => new Date().getMonth());
  const [selectedCalDate, setSelectedCalDate] = useState(null);

  const [formState, setFormState] = useState(() =>
    createEmptyAttendance(todayISO)
  );
  const [formErrors, setFormErrors] = useState({});

  // Active Date Boundaries for main view
  const activeDateRange = useMemo(() => {
    if (dateFilterMode === 'today') {
      return { start: todayISO, end: todayISO, label: `Today (${todayISO})` };
    }
    if (dateFilterMode === 'week') {
      const start = getStartOfWeekISO();
      const end = getEndOfWeekISO();
      return { start, end, label: `This Week (${start} to ${end})` };
    }
    if (dateFilterMode === 'month') {
      const start = getStartOfMonthISO();
      const end = getEndOfMonthISO();
      return { start, end, label: `This Month (${start} to ${end})` };
    }
    if (dateFilterMode === 'all') {
      return { start: '1970-01-01', end: '2099-12-31', label: 'All Dates' };
    }
    return {
      start: customStart,
      end: customEnd,
      label: `Custom (${customStart} to ${customEnd})`,
    };
  }, [dateFilterMode, todayISO, customStart, customEnd]);

  // Lookup map for staff member details (designation, department, avatar)
  const staffMemberMap = useMemo(() => {
    const map = new Map();
    staff.forEach((m) => {
      map.set(m.id, m);
      map.set(m.name.toLowerCase().trim(), m);
    });
    return map;
  }, [staff]);

  // Staff Dropdown Options (Dynamically fetched from Staff Management)
  const staffSelectOptions = useMemo(() => {
    return staff.map((m) => ({
      value: m.id,
      label: `${m.name} (${m.id}${m.designation ? ` • ${m.designation}` : ''})`,
      name: m.name,
      id: m.id,
    }));
  }, [staff]);

  // Filtered Attendance Records
  const filteredAttendance = useMemo(() => {
    const { start, end } = activeDateRange;
    const q = searchQuery.trim().toLowerCase();

    return attendance.filter((rec) => {
      if (dateFilterMode !== 'all') {
        if (!rec.date || rec.date < start || rec.date > end) return false;
      }
      if (statusFilter && rec.status !== statusFilter) return false;
      if (q) {
        const nameMatch = (rec.staffName || '').toLowerCase().includes(q);
        const idMatch = (rec.staffId || '').toLowerCase().includes(q);
        if (!nameMatch && !idMatch) return false;
      }
      return true;
    });
  }, [attendance, activeDateRange, dateFilterMode, statusFilter, searchQuery]);

  // Dynamic Summary Cards (calculated based on active date range)
  const summaryCounts = useMemo(() => {
    const counts = {
      totalStaff: staff.length,
      present: 0,
      absent: 0,
      late: 0,
      onLeave: 0,
      halfDay: 0,
    };

    filteredAttendance.forEach((rec) => {
      if (rec.status === 'Present') counts.present += 1;
      else if (rec.status === 'Absent') counts.absent += 1;
      else if (rec.status === 'Late') counts.late += 1;
      else if (rec.status === 'Leave') counts.onLeave += 1;
      else if (rec.status === 'Half Day') counts.halfDay += 1;
    });

    return counts;
  }, [staff.length, filteredAttendance]);

  // Staff Attendance Summary Rows for the main table (Requirement 1)
  const staffAttendanceSummaryList = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return staff
      .map((member) => {
        // Find all records for this member in active period
        const staffRecords = filteredAttendance.filter(
          (rec) =>
            rec.staffId === member.id ||
            rec.staffName.toLowerCase().trim() === member.name.toLowerCase().trim()
        );

        let present = 0;
        let absent = 0;
        let leave = 0;
        let half = 0;
        let late = 0;

        staffRecords.forEach((r) => {
          if (r.status === 'Present') present += 1;
          else if (r.status === 'Absent') absent += 1;
          else if (r.status === 'Leave') leave += 1;
          else if (r.status === 'Half Day') half += 1;
          else if (r.status === 'Late') late += 1;
        });

        // Determine current/today attendance status
        const todayRec = attendance.find(
          (r) =>
            (r.staffId === member.id ||
              r.staffName.toLowerCase().trim() === member.name.toLowerCase().trim()) &&
            r.date === todayISO
        );

        const currentStatus = todayRec ? todayRec.status : (member.status || 'Active');

        const totalLogged = staffRecords.length;
        const rate =
          totalLogged > 0
            ? Math.round(((present + late + half * 0.5) / totalLogged) * 100)
            : 100;

        return {
          id: member.id,
          name: member.name,
          department: member.department || 'General',
          designation: member.designation || 'Staff Member',
          profileImage: member.profileImage || '',
          gender: member.gender || 'Female',
          presentDays: present,
          absentDays: absent,
          leaveDays: leave,
          halfDays: half,
          lateDays: late,
          totalLogged,
          rate,
          currentStatus,
          rawMember: member,
        };
      })
      .filter((item) => {
        if (!q) return true;
        return (
          item.name.toLowerCase().includes(q) ||
          item.id.toLowerCase().includes(q) ||
          item.department.toLowerCase().includes(q) ||
          item.designation.toLowerCase().includes(q)
        );
      });
  }, [staff, filteredAttendance, attendance, todayISO, searchQuery]);

  // Live Working Hours in Modal Form
  const liveWorkingHours = useMemo(() => {
    return calculateWorkingHours(
      formState.checkIn,
      formState.checkOut,
      formState.status
    );
  }, [formState.checkIn, formState.checkOut, formState.status]);

  // Open Calendar for Staff Member
  const openStaffCalendar = (member) => {
    setCalendarStaff(member);
    const d = new Date();
    setCalYear(d.getFullYear());
    setCalMonth(d.getMonth());
    setSelectedCalDate(null);
  };

  // Calendar Navigation Handlers
  const handlePrevMonth = () => {
    if (calMonth === 0) {
      setCalMonth(11);
      setCalYear((y) => y - 1);
    } else {
      setCalMonth((m) => m - 1);
    }
    setSelectedCalDate(null);
  };

  const handleNextMonth = () => {
    if (calMonth === 11) {
      setCalMonth(0);
      setCalYear((y) => y + 1);
    } else {
      setCalMonth((m) => m + 1);
    }
    setSelectedCalDate(null);
  };

  const handleGoToday = () => {
    const d = new Date();
    setCalYear(d.getFullYear());
    setCalMonth(d.getMonth());
    setSelectedCalDate(null);
  };

  // Monthly Calendar Statistics for Active Staff Member
  const calendarMonthStats = useMemo(() => {
    if (!calendarStaff) {
      return {
        presentDays: 0,
        absentDays: 0,
        leaveDays: 0,
        halfDays: 0,
        lateDays: 0,
        percentage: '100.0%',
      };
    }

    const monthPrefix = `${calYear}-${String(calMonth + 1).padStart(2, '0')}`;
    const staffRecords = attendance.filter(
      (r) =>
        (r.staffId === calendarStaff.id ||
          r.staffName.toLowerCase().trim() === calendarStaff.name.toLowerCase().trim()) &&
        r.date &&
        r.date.startsWith(monthPrefix)
    );

    let present = 0;
    let absent = 0;
    let leave = 0;
    let half = 0;
    let late = 0;

    staffRecords.forEach((r) => {
      if (r.status === 'Present') present += 1;
      else if (r.status === 'Absent') absent += 1;
      else if (r.status === 'Leave') leave += 1;
      else if (r.status === 'Half Day') half += 1;
      else if (r.status === 'Late') late += 1;
    });

    const totalLogged = staffRecords.length;
    const effectivePresent = present + late + half * 0.5;
    const pct =
      totalLogged > 0
        ? `${((effectivePresent / totalLogged) * 100).toFixed(1)}%`
        : '100.0%';

    return {
      presentDays: present,
      absentDays: absent,
      leaveDays: leave,
      halfDays: half,
      lateDays: late,
      percentage: pct,
    };
  }, [calendarStaff, calYear, calMonth, attendance]);

  // Calendar Days Calculation (Sunday to Saturday, 7 columns)
  const calendarDays = useMemo(() => {
    if (!calendarStaff) return [];

    const firstDay = new Date(calYear, calMonth, 1);
    const startingDayOfWeek = firstDay.getDay(); // 0 = Sunday
    const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();

    const monthPrefix = `${calYear}-${String(calMonth + 1).padStart(2, '0')}`;
    const staffRecords = attendance.filter(
      (r) =>
        (r.staffId === calendarStaff.id ||
          r.staffName.toLowerCase().trim() === calendarStaff.name.toLowerCase().trim()) &&
        r.date &&
        r.date.startsWith(monthPrefix)
    );

    const recordMap = new Map();
    staffRecords.forEach((r) => {
      recordMap.set(r.date, r);
    });

    const days = [];

    // Leading empty padding days (previous month)
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push({
        isEmpty: true,
        key: `pad-${i}`,
      });
    }

    // Days in current month
    for (let d = 1; d <= daysInMonth; d++) {
      const dateISO = `${monthPrefix}-${String(d).padStart(2, '0')}`;
      const dayOfWeek = (startingDayOfWeek + d - 1) % 7;
      const isSunday = dayOfWeek === 0;
      const isSaturday = dayOfWeek === 6;
      const record = recordMap.get(dateISO) || null;

      let status = 'Not Marked';
      let themeClass = 'notmarked';

      if (record) {
        if (record.status === 'Present') {
          status = 'Present';
          themeClass = 'present';
        } else if (record.status === 'Absent') {
          status = 'Absent';
          themeClass = 'absent';
        } else if (record.status === 'Leave') {
          status = 'Leave';
          themeClass = 'leave';
        } else if (record.status === 'Half Day') {
          status = 'Half Day';
          themeClass = 'halfday';
        } else if (record.status === 'Late') {
          status = 'Late';
          themeClass = 'halfday';
        } else if (record.status === 'Holiday') {
          status = 'Holiday';
          themeClass = 'holiday';
        }
      } else if (isSunday) {
        status = 'Holiday';
        themeClass = 'holiday';
      }

      days.push({
        isEmpty: false,
        key: dateISO,
        dayNum: d,
        dateISO,
        dayOfWeek,
        isSunday,
        isSaturday,
        isToday: dateISO === todayISO,
        record,
        status,
        themeClass,
      });
    }

    return days;
  }, [calendarStaff, calYear, calMonth, attendance, todayISO]);

  // Click Date in Calendar to Inspect & Edit
  const handleDateCellClick = (dayObj) => {
    if (dayObj.isEmpty) return;

    const existingRecord = dayObj.record;
    setSelectedCalDate({
      dateISO: dayObj.dateISO,
      dayNum: dayObj.dayNum,
      isSunday: dayObj.isSunday,
      staffId: calendarStaff.id,
      staffName: calendarStaff.name,
      recordId: existingRecord?.id || null,
      status: existingRecord
        ? existingRecord.status
        : dayObj.isSunday
        ? 'Holiday'
        : 'Present',
      checkIn: existingRecord?.checkIn
        ? to24HourTime(existingRecord.checkIn)
        : '09:00',
      checkOut: existingRecord?.checkOut
        ? to24HourTime(existingRecord.checkOut)
        : '17:00',
      workingHours:
        existingRecord?.workingHours || (dayObj.isSunday ? '0.0 hrs' : '8.0 hrs'),
      notes: existingRecord?.notes || '',
    });
  };

  // Save Date Attendance from Inspector/Editor
  const handleSaveDateAttendance = (e) => {
    e.preventDefault();
    if (!selectedCalDate) return;

    const isOff =
      selectedCalDate.status === 'Absent' ||
      selectedCalDate.status === 'Leave' ||
      selectedCalDate.status === 'Holiday';

    const calculatedHrs = isOff
      ? '0.0 hrs'
      : calculateWorkingHours(
          selectedCalDate.checkIn,
          selectedCalDate.checkOut,
          selectedCalDate.status
        );

    const recordData = {
      id: selectedCalDate.recordId || generateNextId(attendance, 'ATT', 501),
      staffId: selectedCalDate.staffId,
      staffName: selectedCalDate.staffName,
      date: selectedCalDate.dateISO,
      checkIn: isOff ? '' : formatTime12Hour(selectedCalDate.checkIn),
      checkOut: isOff ? '' : formatTime12Hour(selectedCalDate.checkOut),
      workingHours: calculatedHrs,
      status: selectedCalDate.status,
      notes: (selectedCalDate.notes || '').trim(),
    };

    if (selectedCalDate.recordId) {
      setAttendance((prev) =>
        prev.map((item) =>
          item.id === selectedCalDate.recordId ? recordData : item
        )
      );
      showToast(
        `Attendance for ${recordData.staffName} on ${recordData.date} updated (${recordData.status}).`,
        'success'
      );
    } else {
      setAttendance((prev) => [recordData, ...prev]);
      showToast(
        `Attendance marked for ${recordData.staffName} on ${recordData.date} as ${recordData.status}.`,
        'success'
      );
    }

    setSelectedCalDate(null);
  };

  // Modal open handlers
  const openMarkModal = () => {
    setEditingRecord(null);
    setFormState(createEmptyAttendance(todayISO));
    setFormErrors({});
    setFormModalOpen(true);
  };

  const openEditModal = (record) => {
    setEditingRecord(record);
    setFormState({
      id: record.id,
      staffId: record.staffId,
      staffName: record.staffName,
      date: record.date || todayISO,
      checkIn: to24HourTime(record.checkIn) || '09:00',
      checkOut: to24HourTime(record.checkOut) || '17:00',
      status: record.status || 'Present',
      notes: record.notes || '',
    });
    setFormErrors({});
    setFormModalOpen(true);
  };

  const closeFormModal = () => {
    setFormModalOpen(false);
    setEditingRecord(null);
    setFormState(createEmptyAttendance(todayISO));
    setFormErrors({});
  };

  // Form field change handlers
  const handleStaffSelect = (e) => {
    const selectedId = e.target.value;
    const member = staff.find((m) => m.id === selectedId);
    setFormState((prev) => ({
      ...prev,
      staffId: selectedId,
      staffName: member ? member.name : '',
    }));
    if (formErrors.staffId) {
      setFormErrors((prev) => ({ ...prev, staffId: '' }));
    }
  };

  const handleStatusChange = (e) => {
    const newStatus = e.target.value;
    setFormState((prev) => {
      let nextCheckIn = prev.checkIn;
      let nextCheckOut = prev.checkOut;
      if (newStatus === 'Absent' || newStatus === 'Leave') {
        nextCheckIn = '';
        nextCheckOut = '';
      } else if (!nextCheckIn) {
        nextCheckIn = '09:00';
        nextCheckOut = '17:00';
      }
      return {
        ...prev,
        status: newStatus,
        checkIn: nextCheckIn,
        checkOut: nextCheckOut,
      };
    });
    if (formErrors.status) {
      setFormErrors((prev) => ({ ...prev, status: '' }));
    }
  };

  const handleFieldChange = (e) => {
    const { name, value } = e.target;
    setFormState((prev) => ({ ...prev, [name]: value }));
    if (formErrors[name]) {
      setFormErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  // Save Attendance Form Submit
  const handleSaveAttendance = (e) => {
    e.preventDefault();

    const errors = validateAttendanceForm(formState, {
      existingRecords: attendance,
      isEditing: Boolean(editingRecord),
      currentId: editingRecord?.id || '',
    });

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      showToast(
        'Please resolve validation errors before saving.',
        'error',
        'Validation Error'
      );
      return;
    }

    const calculatedHours = calculateWorkingHours(
      formState.checkIn,
      formState.checkOut,
      formState.status
    );

    const normalized = {
      id: formState.id || generateNextId(attendance, 'ATT', 501),
      staffId: formState.staffId.trim(),
      staffName: formState.staffName.trim(),
      date: formState.date,
      checkIn:
        formState.status === 'Absent' || formState.status === 'Leave'
          ? ''
          : formatTime12Hour(formState.checkIn),
      checkOut:
        formState.status === 'Absent' || formState.status === 'Leave'
          ? ''
          : formatTime12Hour(formState.checkOut),
      workingHours: calculatedHours,
      status: formState.status,
      notes: (formState.notes || '').trim(),
    };

    if (editingRecord) {
      setAttendance((prev) =>
        prev.map((item) => (item.id === editingRecord.id ? normalized : item))
      );
      showToast(
        `Attendance for ${normalized.staffName} (${normalized.date}) updated.`,
        'success'
      );
    } else {
      setAttendance((prev) => [normalized, ...prev]);
      showToast(
        `Attendance marked for ${normalized.staffName} as ${normalized.status}.`,
        'success'
      );
    }

    closeFormModal();
  };

  // Delete Attendance
  const confirmDeleteAttendance = () => {
    if (!deletingRecord) return;
    setAttendance((prev) => prev.filter((r) => r.id !== deletingRecord.id));
    showToast(
      `Attendance entry for ${deletingRecord.staffName} on ${deletingRecord.date} removed.`,
      'success'
    );
    setDeletingRecord(null);
  };

  // Reset all filters
  const resetFilters = () => {
    setDateFilterMode('month');
    setSearchQuery('');
    setStatusFilter('');
  };

  const handleViewSummaryStaff = (row) => {
    const todayRecord = attendance.find(
      (a) => a.staffId === row.id && a.date === todayISO
    );
    if (todayRecord) {
      setViewingRecord(todayRecord);
    } else {
      const staffRecords = attendance
        .filter((a) => a.staffId === row.id)
        .sort((a, b) => b.date.localeCompare(a.date));
      if (staffRecords.length > 0) {
        setViewingRecord(staffRecords[0]);
      } else {
        openStaffCalendar(row);
      }
    }
  };

  const handleEditSummaryStaff = (row) => {
    const todayRecord = attendance.find(
      (a) => a.staffId === row.id && a.date === todayISO
    );
    if (todayRecord) {
      openEditModal(todayRecord);
    } else {
      const staffRecords = attendance
        .filter((a) => a.staffId === row.id)
        .sort((a, b) => b.date.localeCompare(a.date));
      if (staffRecords.length > 0) {
        openEditModal(staffRecords[0]);
      } else {
        openMarkModal();
        setFormState((prev) => ({
          ...prev,
          staffId: row.id,
          staffName: row.name,
        }));
      }
    }
  };

  const handleDeleteSummaryStaff = (row) => {
    const todayRecord = attendance.find(
      (a) => a.staffId === row.id && a.date === todayISO
    );
    if (todayRecord) {
      setDeletingRecord(todayRecord);
    } else {
      const staffRecords = attendance
        .filter((a) => a.staffId === row.id)
        .sort((a, b) => b.date.localeCompare(a.date));
      if (staffRecords.length > 0) {
        setDeletingRecord(staffRecords[0]);
      } else {
        showToast(`No attendance record found to delete for ${row.name}.`, 'info');
      }
    }
  };

  const hasActiveFilters =
    dateFilterMode !== 'month' || Boolean(searchQuery) || Boolean(statusFilter);

  // Table Columns for Staff Attendance Summary (Requirement 1)
  const summaryColumns = [
    {
      key: 'name',
      label: 'Staff Name',
      render: (row) => (
        <div className="table-entity-cell">
          <Avatar src={row.profileImage} name={row.name} size="sm" />
          <div>
            <div className="table-entity-name">{row.name}</div>
            <div className="table-entity-sub">{row.designation}</div>
          </div>
        </div>
      ),
    },
    {
      key: 'id',
      label: 'Staff ID',
      render: (row) => <span className="table-id-badge">{row.id}</span>,
    },
    {
      key: 'department',
      label: 'Department',
      render: (row) => <span>{row.department}</span>,
    },
    {
      key: 'presentDays',
      label: 'Total Present Days',
      render: (row) => (
        <strong style={{ color: '#059669', fontSize: '13.5px' }}>
          {row.presentDays} {row.presentDays === 1 ? 'Day' : 'Days'}
        </strong>
      ),
    },
    {
      key: 'absentDays',
      label: 'Total Absent Days',
      render: (row) => (
        <span
          style={{
            color: row.absentDays > 0 ? '#dc2626' : 'var(--text-muted)',
            fontWeight: row.absentDays > 0 ? '700' : '500',
            fontSize: '13.5px',
          }}
        >
          {row.absentDays} {row.absentDays === 1 ? 'Day' : 'Days'}
        </span>
      ),
    },
    {
      key: 'currentStatus',
      label: 'Attendance Status',
      render: (row) => <StatusBadge status={row.currentStatus} />,
    },
    {
      key: 'actions',
      label: 'Actions',
      className: 'table-actions-header',
      render: (row) => (
        <div className="table-actions">
          <button
            type="button"
            className="btn-icon view"
            onClick={() => openStaffCalendar(row)}
            title={`View monthly attendance calendar for ${row.name}`}
            aria-label={`View monthly attendance calendar for ${row.name}`}
          >
            <Calendar size={15} />
          </button>
          <button
            type="button"
            className="btn-icon view"
            onClick={() => handleViewSummaryStaff(row)}
            title={`View attendance details for ${row.name}`}
            aria-label={`View attendance details for ${row.name}`}
          >
            <Eye size={15} />
          </button>
          <button
            type="button"
            className="btn-icon edit"
            onClick={() => handleEditSummaryStaff(row)}
            title={`Edit attendance for ${row.name}`}
            aria-label={`Edit attendance for ${row.name}`}
          >
            <Pencil size={15} />
          </button>
          <button
            type="button"
            className="btn-icon delete"
            onClick={() => handleDeleteSummaryStaff(row)}
            title={`Delete attendance record for ${row.name}`}
            aria-label={`Delete attendance record for ${row.name}`}
          >
            <Trash2 size={15} />
          </button>
        </div>
      ),
    },
  ];

  // Table Columns for Daily Shift Logs
  const logColumns = [
    {
      key: 'staffName',
      label: 'Staff Member',
      render: (row) => {
        const member =
          staffMemberMap.get(row.staffId) ||
          staffMemberMap.get(row.staffName.toLowerCase().trim());
        return (
          <div className="table-entity-cell">
            <Avatar
              src={member?.profileImage}
              name={row.staffName}
              size="sm"
            />
            <div>
              <div className="table-entity-name">{row.staffName}</div>
              <div className="table-entity-sub">
                {[member?.designation, member?.department]
                  .filter(Boolean)
                  .join(' • ') || 'Staff Member'}
              </div>
            </div>
          </div>
        );
      },
    },
    {
      key: 'staffId',
      label: 'Staff ID',
      render: (row) => <span className="table-id-badge">{row.staffId}</span>,
    },
    {
      key: 'date',
      label: 'Date',
    },
    {
      key: 'checkIn',
      label: 'Check In',
      render: (row) => (
        <span className={`attendance-time-val ${!row.checkIn ? 'empty' : ''}`}>
          {formatTime12Hour(row.checkIn) || '—'}
        </span>
      ),
    },
    {
      key: 'checkOut',
      label: 'Check Out',
      render: (row) => (
        <span className={`attendance-time-val ${!row.checkOut ? 'empty' : ''}`}>
          {formatTime12Hour(row.checkOut) || '—'}
        </span>
      ),
    },
    {
      key: 'workingHours',
      label: 'Working Hours',
      render: (row) => {
        const isPositive = row.workingHours && !row.workingHours.startsWith('0');
        return (
          <span
            className={`attendance-hours-chip ${isPositive ? 'active' : ''}`}
          >
            <Clock size={12} />
            <span>{row.workingHours || '0.0 hrs'}</span>
          </span>
        );
      },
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
      render: (row) => {
        const staffObj = staffMemberMap.get(row.staffId) || {
          id: row.staffId,
          name: row.staffName,
          department: row.department,
        };
        return (
          <div className="table-actions">
            <button
              type="button"
              className="btn-icon view"
              onClick={() => openStaffCalendar(staffObj)}
              title={`View monthly attendance calendar for ${row.staffName}`}
              aria-label={`View monthly attendance calendar for ${row.staffName}`}
            >
              <Calendar size={15} />
            </button>
            <button
              type="button"
              className="btn-icon view"
              onClick={() => setViewingRecord(row)}
              title="View Attendance Details"
              aria-label="View Attendance Details"
            >
              <Eye size={15} />
            </button>
            <button
              type="button"
              className="btn-icon edit"
              onClick={() => openEditModal(row)}
              title="Edit Attendance Entry"
              aria-label="Edit Attendance Entry"
            >
              <Pencil size={15} />
            </button>
            <button
              type="button"
              className="btn-icon delete"
              onClick={() => setDeletingRecord(row)}
              title="Delete Attendance Record"
              aria-label="Delete Attendance Record"
            >
              <Trash2 size={15} />
            </button>
          </div>
        );
      },
    },
  ];

  return (
    <div className="page-container attendance-page">
      {/* Header */}
      <PageHeader
        title="Staff Attendance Management"
        subtitle="Track daily employee check-ins, record shift timesheets, and inspect individual monthly attendance calendars."
        actions={
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => navigate('/staff')}
            >
              <ArrowLeft size={16} />
              <span>Back to Staff Management</span>
            </button>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() =>
                downloadAttendanceCSV(
                  `Staff_Attendance_${todayISO}.csv`,
                  filteredAttendance
                )
              }
              title="Download attendance sheet as Excel CSV"
            >
              <Download size={16} />
              <span>Export CSV</span>
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={openMarkModal}
            >
              <Plus size={16} />
              <span>Mark Attendance</span>
            </button>
          </div>
        }
      />

      {/* Summary Cards */}
      <section className="stats-grid" aria-label="Attendance Overview">
        <StatCard
          title="Total Staff"
          value={summaryCounts.totalStaff}
          trend={`${staff.filter((s) => s.status === 'Active').length} active roster`}
          trendPositive
          icon={Users}
          tone="slate"
        />

        <StatCard
          title="Present"
          value={summaryCounts.present}
          trend={activeDateRange.label}
          trendPositive
          icon={CheckCircle2}
          tone="emerald"
        />

        <StatCard
          title="Absent"
          value={summaryCounts.absent}
          trend={activeDateRange.label}
          icon={XCircle}
          tone="rose"
        />

        <StatCard
          title="Late"
          value={summaryCounts.late}
          trend="Arrival delays"
          icon={Clock}
          tone="amber"
        />

        <StatCard
          title="On Leave"
          value={summaryCounts.onLeave}
          trend={`${summaryCounts.halfDay} half-day`}
          icon={Calendar}
          tone="indigo"
        />
      </section>

      {/* Date Filter & View Switcher Toolbar */}
      <div className="reports-filter-card">
        <div className="reports-filter-group">
          <span className="reports-filter-label">
            <Filter size={15} />
            <span>Attendance Period:</span>
          </span>

          <div
            className="date-pill-group"
            role="group"
            aria-label="Attendance period options"
          >
            <button
              type="button"
              className={`date-pill-btn ${dateFilterMode === 'today' ? 'active' : ''}`}
              onClick={() => setDateFilterMode('today')}
            >
              Today
            </button>
            <button
              type="button"
              className={`date-pill-btn ${dateFilterMode === 'week' ? 'active' : ''}`}
              onClick={() => setDateFilterMode('week')}
            >
              This Week
            </button>
            <button
              type="button"
              className={`date-pill-btn ${dateFilterMode === 'month' ? 'active' : ''}`}
              onClick={() => setDateFilterMode('month')}
            >
              This Month
            </button>
            <button
              type="button"
              className={`date-pill-btn ${dateFilterMode === 'custom' ? 'active' : ''}`}
              onClick={() => setDateFilterMode('custom')}
            >
              Custom Range
            </button>
            <button
              type="button"
              className={`date-pill-btn ${dateFilterMode === 'all' ? 'active' : ''}`}
              onClick={() => setDateFilterMode('all')}
            >
              All Records
            </button>
          </div>

          {dateFilterMode === 'custom' && (
            <div className="custom-date-inputs">
              <input
                type="date"
                className="custom-date-input"
                value={customStart}
                max={customEnd}
                onChange={(e) => setCustomStart(e.target.value)}
                aria-label="Start date"
              />
              <span className="custom-date-sep">to</span>
              <input
                type="date"
                className="custom-date-input"
                value={customEnd}
                min={customStart}
                onChange={(e) => setCustomEnd(e.target.value)}
                aria-label="End date"
              />
            </div>
          )}
        </div>

        {/* View Switcher: Summary vs Daily Logs */}
        <div className="attendance-view-toggle">
          <button
            type="button"
            className={`attendance-view-btn ${viewMode === 'summary' ? 'active' : ''}`}
            onClick={() => setViewMode('summary')}
          >
            <Users size={14} />
            <span>Staff Attendance History</span>
          </button>
          <button
            type="button"
            className={`attendance-view-btn ${viewMode === 'logs' ? 'active' : ''}`}
            onClick={() => setViewMode('logs')}
          >
            <Clock size={14} />
            <span>Daily Timesheet Logs</span>
          </button>
        </div>
      </div>

      {/* Search and Secondary Filter Row */}
      <div className="toolbar-card">
        <SearchBar
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Search by staff name, ID, or department..."
        />

        <div className="toolbar-filters">
          <select
            className="filter-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by Attendance Status"
          >
            <option value="">All Statuses</option>
            {ATTENDANCE_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>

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

          <span className="records-count">
            {viewMode === 'summary'
              ? `${staffAttendanceSummaryList.length} Staff Members`
              : `${filteredAttendance.length} Records`}
          </span>
        </div>
      </div>

      {/* Table: Section 1 - Staff Attendance History Table */}
      {viewMode === 'summary' ? (
        <DataTable
          columns={summaryColumns}
          data={staffAttendanceSummaryList}
          rowKey="id"
          emptyTitle="No staff members found"
          emptyMessage="Try adjusting your search or add a new staff member in Staff Management."
          minWidth="960px"
        />
      ) : (
        <DataTable
          columns={logColumns}
          data={filteredAttendance}
          rowKey="id"
          emptyTitle="No attendance records found"
          emptyMessage="Try adjusting your date range, clearing filters, or mark attendance for your team."
          minWidth="960px"
        />
      )}

      {/* 2 & 3. View Details – Individual Monthly Attendance Calendar Modal */}
      <Modal
        isOpen={Boolean(calendarStaff)}
        onClose={() => setCalendarStaff(null)}
        title={calendarStaff ? `${calendarStaff.name} – Attendance Calendar` : 'Staff Attendance Calendar'}
        subtitle={
          calendarStaff
            ? `${calendarStaff.id} • ${calendarStaff.department} • ${MONTH_NAMES[calMonth]} ${calYear}`
            : ''
        }
        size="xl"
        footer={
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => setCalendarStaff(null)}
          >
            Close Calendar
          </button>
        }
      >
        {calendarStaff && (
          <div className="cal-container">
            {/* Calendar Navigation Bar */}
            <div className="cal-header-bar">
              <div className="cal-nav-group">
                <button
                  type="button"
                  className="cal-nav-btn"
                  onClick={handlePrevMonth}
                  title="Previous Month"
                  aria-label="Previous Month"
                >
                  <ChevronLeft size={18} />
                </button>

                <select
                  className="cal-select"
                  value={calMonth}
                  onChange={(e) => {
                    setCalMonth(Number(e.target.value));
                    setSelectedCalDate(null);
                  }}
                  aria-label="Select Month"
                >
                  {MONTH_NAMES.map((name, idx) => (
                    <option key={name} value={idx}>
                      {name}
                    </option>
                  ))}
                </select>

                <select
                  className="cal-select"
                  value={calYear}
                  onChange={(e) => {
                    setCalYear(Number(e.target.value));
                    setSelectedCalDate(null);
                  }}
                  aria-label="Select Year"
                >
                  {CALENDAR_YEARS.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  className="cal-nav-btn"
                  onClick={handleNextMonth}
                  title="Next Month"
                  aria-label="Next Month"
                >
                  <ChevronRight size={18} />
                </button>

                <button
                  type="button"
                  className="cal-today-btn"
                  onClick={handleGoToday}
                  title="Jump to current month"
                >
                  Today
                </button>
              </div>

              <div style={{ fontSize: '13px', color: 'var(--text-muted)', fontWeight: '600' }}>
                Click any date cell to view or edit attendance details
              </div>
            </div>

            {/* 2. Monthly Summary Cards */}
            <div className="cal-stats-grid">
              <div className="cal-stat-pill">
                <div className="cal-stat-icon green">
                  <CheckCircle2 size={18} />
                </div>
                <div>
                  <div className="cal-stat-label">Total Present Days</div>
                  <div className="cal-stat-value" style={{ color: '#15803d' }}>
                    {calendarMonthStats.presentDays} Days
                  </div>
                </div>
              </div>

              <div className="cal-stat-pill">
                <div className="cal-stat-icon red">
                  <XCircle size={18} />
                </div>
                <div>
                  <div className="cal-stat-label">Total Absent Days</div>
                  <div className="cal-stat-value" style={{ color: '#b91c1c' }}>
                    {calendarMonthStats.absentDays} Days
                  </div>
                </div>
              </div>

              <div className="cal-stat-pill">
                <div className="cal-stat-icon yellow">
                  <Clock size={18} />
                </div>
                <div>
                  <div className="cal-stat-label">Total Leave Days</div>
                  <div className="cal-stat-value" style={{ color: '#a16207' }}>
                    {calendarMonthStats.leaveDays}{' '}
                    {calendarMonthStats.halfDays > 0 ? `(${calendarMonthStats.halfDays} half)` : 'Days'}
                  </div>
                </div>
              </div>

              <div className="cal-stat-pill">
                <div className="cal-stat-icon blue">
                  <Calendar size={18} />
                </div>
                <div>
                  <div className="cal-stat-label">Attendance Percentage</div>
                  <div className="cal-stat-value" style={{ color: '#0369a1' }}>
                    {calendarMonthStats.percentage}
                  </div>
                </div>
              </div>
            </div>

            {/* 3. Color Legend */}
            <div className="cal-legend-bar">
              <span style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                Status Legend:
              </span>
              <div className="cal-legend-item">
                <span className="cal-legend-dot present" />
                <span>Present (Green)</span>
              </div>
              <div className="cal-legend-item">
                <span className="cal-legend-dot absent" />
                <span>Absent (Red)</span>
              </div>
              <div className="cal-legend-item">
                <span className="cal-legend-dot leave" />
                <span>Leave (Yellow)</span>
              </div>
              <div className="cal-legend-item">
                <span className="cal-legend-dot halfday" />
                <span>Half Day (Orange)</span>
              </div>
              <div className="cal-legend-item">
                <span className="cal-legend-dot holiday" />
                <span>Holiday (Grey)</span>
              </div>
              <div className="cal-legend-item">
                <span className="cal-legend-dot notmarked" />
                <span>Not Marked (White)</span>
              </div>
            </div>

            {/* 3. Monthly Calendar Grid */}
            <div className="cal-grid-wrapper">
              <div className="cal-grid-header">
                <div className="cal-day-col-title weekend">Sun</div>
                <div className="cal-day-col-title">Mon</div>
                <div className="cal-day-col-title">Tue</div>
                <div className="cal-day-col-title">Wed</div>
                <div className="cal-day-col-title">Thu</div>
                <div className="cal-day-col-title">Fri</div>
                <div className="cal-day-col-title">Sat</div>
              </div>

              <div className="cal-grid-body">
                {calendarDays.map((day) => {
                  if (day.isEmpty) {
                    return <div key={day.key} className="cal-cell empty" />;
                  }

                  return (
                    <div
                      key={day.key}
                      className={`cal-cell ${day.themeClass} ${day.isToday ? 'is-today' : ''}`}
                      onClick={() => handleDateCellClick(day)}
                      title={`Click to inspect or edit attendance for ${day.dateISO}`}
                    >
                      <div className="cal-cell-top">
                        <span className="cal-cell-num">{day.dayNum}</span>
                        {day.isToday && (
                          <span className="cal-cell-today-pill">Today</span>
                        )}
                      </div>

                      <div className="cal-cell-body">
                        <span className="cal-cell-status-pill">
                          {day.status}
                        </span>

                        {day.record?.workingHours && !day.record.workingHours.startsWith('0') && (
                          <span className="cal-cell-hours">
                            {day.record.workingHours}
                          </span>
                        )}

                        {day.record?.checkIn && (
                          <span className="cal-cell-time">
                            {formatTime12Hour(day.record.checkIn)}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 5. Calendar Interaction: Date Inspector & Quick Edit Drawer */}
            {selectedCalDate && (
              <div className="cal-date-inspector">
                <div className="cal-date-inspector-title">
                  <span>
                    Edit Attendance – {selectedCalDate.dateISO} ({selectedCalDate.staffName})
                  </span>
                  <button
                    type="button"
                    className="btn-icon"
                    onClick={() => setSelectedCalDate(null)}
                    title="Close editor"
                  >
                    <X size={16} />
                  </button>
                </div>

                <form onSubmit={handleSaveDateAttendance}>
                  <div className="form-grid">
                    <FormSelect
                      label="Attendance Status"
                      name="status"
                      value={selectedCalDate.status}
                      onChange={(e) =>
                        setSelectedCalDate((prev) => ({
                          ...prev,
                          status: e.target.value,
                        }))
                      }
                      options={[
                        'Present',
                        'Absent',
                        'Half Day',
                        'Leave',
                        'Late',
                        'Holiday',
                      ]}
                      required
                    />

                    {selectedCalDate.status !== 'Absent' &&
                      selectedCalDate.status !== 'Leave' &&
                      selectedCalDate.status !== 'Holiday' && (
                        <>
                          <FormInput
                            label="Check In Time"
                            name="checkIn"
                            type="time"
                            value={selectedCalDate.checkIn}
                            onChange={(e) =>
                              setSelectedCalDate((prev) => ({
                                ...prev,
                                checkIn: e.target.value,
                              }))
                            }
                            required
                          />

                          <FormInput
                            label="Check Out Time"
                            name="checkOut"
                            type="time"
                            value={selectedCalDate.checkOut}
                            onChange={(e) =>
                              setSelectedCalDate((prev) => ({
                                ...prev,
                                checkOut: e.target.value,
                              }))
                            }
                            required
                          />

                          <div className="attendance-form-preview">
                            <span className="attendance-form-preview-label">
                              Calculated Working Hours:
                            </span>
                            <span className="attendance-form-preview-value">
                              {calculateWorkingHours(
                                selectedCalDate.checkIn,
                                selectedCalDate.checkOut,
                                selectedCalDate.status
                              )}
                            </span>
                          </div>
                        </>
                      )}

                    <FormTextarea
                      label="Shift Notes / Remarks"
                      name="notes"
                      value={selectedCalDate.notes}
                      onChange={(e) =>
                        setSelectedCalDate((prev) => ({
                          ...prev,
                          notes: e.target.value,
                        }))
                      }
                      placeholder="e.g., On-call duty, approved leave, punctuality notes..."
                      rows={2}
                      fullWidth
                    />
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'flex-end',
                      gap: '10px',
                      marginTop: '14px',
                    }}
                  >
                    <button
                      type="button"
                      className="btn btn-outline"
                      onClick={() => setSelectedCalDate(null)}
                    >
                      Cancel
                    </button>
                    <button type="submit" className="btn btn-primary">
                      Save Attendance
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Mark / Edit Attendance Modal */}
      <Modal
        isOpen={formModalOpen}
        onClose={closeFormModal}
        title={editingRecord ? 'Edit Attendance Entry' : 'Mark Staff Attendance'}
        subtitle={
          editingRecord
            ? `Updating shift record for ${editingRecord.staffName} (${editingRecord.date})`
            : 'Select staff member and record daily presence and timesheet hours'
        }
        size="md"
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
              form="attendance-form"
              className="btn btn-primary"
            >
              <UserCheck size={16} />
              <span>{editingRecord ? 'Save Changes' : 'Save Attendance'}</span>
            </button>
          </>
        }
      >
        <form id="attendance-form" onSubmit={handleSaveAttendance} noValidate>
          <div className="form-grid">
            <FormSelect
              label="Staff Member"
              name="staffId"
              value={formState.staffId}
              onChange={handleStaffSelect}
              options={staffSelectOptions}
              placeholder="Select staff member"
              required
              disabled={Boolean(editingRecord)}
              error={formErrors.staffId}
            />

            <FormInput
              label="Staff ID"
              name="staffIdDisplay"
              value={formState.staffId || '—'}
              readOnly
            />

            <FormInput
              label="Attendance Date"
              name="date"
              type="date"
              value={formState.date}
              onChange={handleFieldChange}
              max={todayISO}
              required
              error={formErrors.date}
            />

            <FormSelect
              label="Attendance Status"
              name="status"
              value={formState.status}
              onChange={handleStatusChange}
              options={ATTENDANCE_STATUSES}
              required
              error={formErrors.status}
            />

            {formState.status !== 'Absent' && formState.status !== 'Leave' && (
              <>
                <FormInput
                  label="Check In Time"
                  name="checkIn"
                  type="time"
                  value={formState.checkIn}
                  onChange={handleFieldChange}
                  required
                  error={formErrors.checkIn}
                />

                <FormInput
                  label="Check Out Time"
                  name="checkOut"
                  type="time"
                  value={formState.checkOut}
                  onChange={handleFieldChange}
                  required
                  error={formErrors.checkOut}
                />

                <div className="attendance-form-preview">
                  <span className="attendance-form-preview-label">
                    Estimated Working Hours:
                  </span>
                  <span className="attendance-form-preview-value">
                    {liveWorkingHours}
                  </span>
                </div>
              </>
            )}

            <FormTextarea
              label="Notes / Remarks"
              name="notes"
              value={formState.notes}
              onChange={handleFieldChange}
              placeholder="e.g., On-call duty, emergency ward overtime, approved half-day..."
              rows={2}
              fullWidth
            />
          </div>
        </form>
      </Modal>

      {/* View Attendance Detail Modal */}
      <Modal
        isOpen={Boolean(viewingRecord)}
        onClose={() => setViewingRecord(null)}
        title="Attendance Record Details"
        subtitle={viewingRecord?.id}
        size="md"
        footer={
          <>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setViewingRecord(null)}
            >
              Close
            </button>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => {
                const target = viewingRecord;
                setViewingRecord(null);
                const member = staffMemberMap.get(target.staffId) || {
                  id: target.staffId,
                  name: target.staffName,
                  department: target.department,
                };
                openStaffCalendar(member);
              }}
            >
              <Calendar size={15} />
              <span>Monthly Calendar</span>
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                const target = viewingRecord;
                setViewingRecord(null);
                openEditModal(target);
              }}
            >
              Edit Entry
            </button>
          </>
        }
      >
        {viewingRecord && (
          <div className="detail-grid">
            <div className="detail-item">
              <div className="detail-item-label">Staff Name</div>
              <div className="detail-item-value">{viewingRecord.staffName}</div>
            </div>
            <div className="detail-item">
              <div className="detail-item-label">Staff ID</div>
              <div className="detail-item-value">{viewingRecord.staffId}</div>
            </div>
            <div className="detail-item">
              <div className="detail-item-label">Date</div>
              <div className="detail-item-value">{viewingRecord.date}</div>
            </div>
            <div className="detail-item">
              <div className="detail-item-label">Status</div>
              <div className="detail-item-value">
                <StatusBadge status={viewingRecord.status} />
              </div>
            </div>
            <div className="detail-item">
              <div className="detail-item-label">Check In Time</div>
              <div className="detail-item-value">
                {formatTime12Hour(viewingRecord.checkIn) || '—'}
              </div>
            </div>
            <div className="detail-item">
              <div className="detail-item-label">Check Out Time</div>
              <div className="detail-item-value">
                {formatTime12Hour(viewingRecord.checkOut) || '—'}
              </div>
            </div>
            <div className="detail-item">
              <div className="detail-item-label">Working Hours</div>
              <div className="detail-item-value">
                {viewingRecord.workingHours || '0.0 hrs'}
              </div>
            </div>
            <div className="detail-item">
              <div className="detail-item-label">Notes</div>
              <div className="detail-item-value">
                {viewingRecord.notes || '—'}
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Delete Attendance Confirmation */}
      <ConfirmDialog
        isOpen={Boolean(deletingRecord)}
        onClose={() => setDeletingRecord(null)}
        onConfirm={confirmDeleteAttendance}
        title="Delete Attendance Record"
        message={`Are you sure you want to remove the attendance log for ${deletingRecord?.staffName} on ${deletingRecord?.date}?`}
      />
    </div>
  );
}
