import { useMemo, useState } from 'react';
import {
  BarChart3,
  Calendar,
  CalendarCheck,
  CheckCircle2,
  Clock,
  DollarSign,
  Download,
  Eye,
  FileSpreadsheet,
  Filter,
  Printer,
  Stethoscope,
  TrendingUp,
  UserCheck,
  Users,
  XCircle,
} from 'lucide-react';
import PageHeader from '../components/PageHeader';
import StatCard from '../components/StatCard';
import SearchBar from '../components/SearchBar';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import StatusBadge from '../components/StatusBadge';
import Avatar from '../components/Avatar';
import { useHospital } from '../utils/useHospital';
import {
  formatCurrency,
  getTodayISO,
} from '../utils/storage';
import '../styles/reports.css';
import '../styles/attendance.css';
import '../styles/pages.css';

// Helper to calculate date ranges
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

// CSV Export Utility
function downloadCSV(filename, rows) {
  if (!rows || rows.length === 0) return;
  const separator = ',';
  const keys = Object.keys(rows[0]);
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

export default function Reports() {
  const { appointments, doctors, patients, staff, attendance, settings, showToast } = useHospital();
  const todayISO = getTodayISO();

  // Date Filter State
  const [dateFilterMode, setDateFilterMode] = useState('month');
  const [customStart, setCustomStart] = useState(getStartOfMonthISO());
  const [customEnd, setCustomEnd] = useState(todayISO);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewingReportId, setViewingReportId] = useState(null);

  // Compute active date boundaries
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
    // Custom range
    return {
      start: customStart,
      end: customEnd,
      label: `Custom (${customStart} to ${customEnd})`,
    };
  }, [dateFilterMode, todayISO, customStart, customEnd]);

  // Doctor lookup map for consultation fees
  const doctorFeeMap = useMemo(() => {
    const map = new Map();
    doctors.forEach((doc) => {
      const fee = Number(doc.consultationFee) || 120;
      map.set(doc.name.toLowerCase().trim(), {
        fee,
        specialization: doc.specialization,
        id: doc.id,
      });
      if (doc.id) {
        map.set(doc.id.toLowerCase().trim(), {
          fee,
          specialization: doc.specialization,
          id: doc.id,
        });
      }
    });
    return map;
  }, [doctors]);

  // Filter appointments within active date range
  const filteredAppointments = useMemo(() => {
    const { start, end } = activeDateRange;
    return appointments.filter((apt) => {
      if (!apt.date) return false;
      return apt.date >= start && apt.date <= end;
    });
  }, [appointments, activeDateRange]);

  // Filter attendance records within active date range
  const filteredAttendance = useMemo(() => {
    const { start, end } = activeDateRange;
    return attendance.filter((rec) => {
      if (!rec.date) return false;
      return rec.date >= start && rec.date <= end;
    });
  }, [attendance, activeDateRange]);

  // Attendance metrics calculation
  const attendanceMetrics = useMemo(() => {
    const workingDaysSet = new Set(filteredAttendance.map((r) => r.date));
    const totalWorkingDays = workingDaysSet.size || 1;

    let presentDays = 0;
    let absentDays = 0;
    let leaveDays = 0;
    let lateDays = 0;
    let halfDays = 0;

    filteredAttendance.forEach((r) => {
      if (r.status === 'Present') presentDays += 1;
      else if (r.status === 'Absent') absentDays += 1;
      else if (r.status === 'Leave') leaveDays += 1;
      else if (r.status === 'Late') lateDays += 1;
      else if (r.status === 'Half Day') halfDays += 1;
    });

    const totalLogged = filteredAttendance.length;
    const effectivePresent = presentDays + lateDays + halfDays * 0.5;
    const attendancePercentage =
      totalLogged > 0
        ? `${((effectivePresent / totalLogged) * 100).toFixed(1)}%`
        : '100.0%';

    return {
      totalWorkingDays,
      presentDays,
      absentDays,
      leaveDays,
      lateDays,
      halfDays,
      totalLogged,
      attendancePercentage,
    };
  }, [filteredAttendance]);

  // Monthly Staff-wise Attendance Summary
  const monthlyStaffAttendanceSummary = useMemo(() => {
    return staff.map((member) => {
      const records = filteredAttendance.filter(
        (r) =>
          r.staffId === member.id ||
          r.staffName.toLowerCase().trim() === member.name.toLowerCase().trim()
      );
      let present = 0;
      let absent = 0;
      let leave = 0;
      let late = 0;
      let half = 0;

      records.forEach((r) => {
        if (r.status === 'Present') present += 1;
        else if (r.status === 'Absent') absent += 1;
        else if (r.status === 'Leave') leave += 1;
        else if (r.status === 'Late') late += 1;
        else if (r.status === 'Half Day') half += 1;
      });

      const total = records.length;
      const rate =
        total > 0
          ? Math.round(((present + late + half * 0.5) / total) * 100)
          : 100;

      return {
        id: member.id,
        name: member.name,
        department: member.department || 'General',
        designation: member.designation || 'Staff',
        profileImage: member.profileImage || '',
        presentDays: present,
        absentDays: absent,
        leaveDays: leave,
        lateDays: late,
        halfDays: half,
        totalLogged: total,
        percentage: rate,
      };
    });
  }, [staff, filteredAttendance]);

  // Calculate Revenue from filtered appointments
  const revenueMetrics = useMemo(() => {
    let totalGross = 0;
    let completedRevenue = 0;
    let pendingRevenue = 0;
    let billableVisits = 0;

    filteredAppointments.forEach((apt) => {
      if (apt.status === 'Cancelled') return;
      const docInfo =
        (apt.doctorName && doctorFeeMap.get(apt.doctorName.toLowerCase().trim())) ||
        (apt.doctorId && doctorFeeMap.get(apt.doctorId.toLowerCase().trim()));
      const fee = docInfo ? docInfo.fee : 120;

      totalGross += fee;
      billableVisits += 1;
      if (apt.status === 'Completed') {
        completedRevenue += fee;
      } else {
        pendingRevenue += fee;
      }
    });

    return { totalGross, completedRevenue, pendingRevenue, billableVisits };
  }, [filteredAppointments, doctorFeeMap]);

  // Unique Patients computation
  const uniquePatientsList = useMemo(() => {
    const patientMap = new Map();

    // From patients master list
    patients.forEach((p) => {
      patientMap.set(p.name.toLowerCase().trim(), {
        id: p.id,
        name: p.name,
        phone: p.phone,
        totalVisits: 0,
        latestVisit: '—',
        latestDoctor: '—',
      });
    });

    // Populate from appointments
    appointments.forEach((apt) => {
      const key = (apt.patientName || '').toLowerCase().trim();
      if (!key) return;

      const existing = patientMap.get(key) || {
        id: `PAT-${100 + patientMap.size + 1}`,
        name: apt.patientName,
        phone: apt.phone || '—',
        totalVisits: 0,
        latestVisit: '—',
        latestDoctor: '—',
      };

      existing.totalVisits += 1;
      if (existing.latestVisit === '—' || (apt.date && apt.date > existing.latestVisit)) {
        existing.latestVisit = apt.date;
        existing.latestDoctor = apt.doctorName || 'General';
      }
      patientMap.set(key, existing);
    });

    return Array.from(patientMap.values());
  }, [patients, appointments]);

  // Doctor Consultation Performance
  const doctorPerformanceList = useMemo(() => {
    return doctors.map((doc) => {
      const docAppts = appointments.filter(
        (apt) =>
          (apt.doctorId && apt.doctorId === doc.id) ||
          (apt.doctorName && apt.doctorName.toLowerCase() === doc.name.toLowerCase())
      );
      const fee = Number(doc.consultationFee) || 120;
      const completedCount = docAppts.filter((a) => a.status === 'Completed').length;
      const totalEarned = completedCount * fee;

      return {
        id: doc.id,
        name: doc.name,
        specialization: doc.specialization,
        experience: `${doc.experience || 5} yrs`,
        status: doc.status,
        consultationFee: formatCurrency(fee),
        totalConsultations: docAppts.length,
        completedConsultations: completedCount,
        generatedRevenue: formatCurrency(totalEarned),
        rawEarned: totalEarned,
      };
    });
  }, [doctors, appointments]);

  // Department Workload & Revenue Breakdown for Minimal Chart
  const departmentStats = useMemo(() => {
    const deptMap = new Map();
    filteredAppointments.forEach((apt) => {
      const dept = apt.department || 'General Medicine';
      const docInfo =
        (apt.doctorName && doctorFeeMap.get(apt.doctorName.toLowerCase().trim())) ||
        (apt.doctorId && doctorFeeMap.get(apt.doctorId.toLowerCase().trim()));
      const fee = docInfo ? docInfo.fee : 120;

      const current = deptMap.get(dept) || { count: 0, revenue: 0 };
      current.count += 1;
      if (apt.status !== 'Cancelled') {
        current.revenue += fee;
      }
      deptMap.set(dept, current);
    });

    const list = Array.from(deptMap.entries()).map(([dept, data]) => ({
      department: dept,
      count: data.count,
      revenue: data.revenue,
    }));

    list.sort((a, b) => b.count - a.count);
    const maxCount = Math.max(...list.map((d) => d.count), 1);
    return { list, maxCount };
  }, [filteredAppointments, doctorFeeMap]);

  // Master Reports Definition
  const reportsList = useMemo(() => {
    return [
      {
        id: 'patients',
        name: 'Patient Report',
        description: 'Comprehensive patient directory, contact details, and historical consultation frequency',
        totalCount: `${uniquePatientsList.length} Patients`,
        date: 'All Registered',
        icon: Users,
        iconClass: 'patients',
        recordsCount: uniquePatientsList.length,
        getData: () =>
          uniquePatientsList.map((p) => ({
            'Patient ID': p.id,
            'Patient Name': p.name,
            'Phone Number': p.phone,
            'Total Consultations': p.totalVisits,
            'Latest Visit Date': p.latestVisit,
            'Consulting Doctor': p.latestDoctor,
          })),
      },
      {
        id: 'appointments',
        name: 'Appointment Report',
        description: 'Detailed booking logs, schedule dates, doctor assignments, and visit reasons',
        totalCount: `${filteredAppointments.length} Appointments`,
        date: activeDateRange.label,
        icon: CalendarCheck,
        iconClass: 'appointments',
        recordsCount: filteredAppointments.length,
        getData: () =>
          filteredAppointments.map((apt) => ({
            'Appointment ID': apt.id,
            'Patient Name': apt.patientName,
            'Patient Phone': apt.phone,
            'Doctor Name': apt.doctorName || '—',
            Department: apt.department || '—',
            'Visit Date': apt.date,
            'Visit Time': apt.time,
            'Reason for Visit': apt.reason || '—',
            Status: apt.status,
          })),
      },
      {
        id: 'doctors',
        name: 'Doctor Report',
        description: 'Physician roster, departmental specializations, fee rates, and consultation metrics',
        totalCount: `${doctors.length} Doctors`,
        date: 'Active Medical Staff',
        icon: Stethoscope,
        iconClass: 'doctors',
        recordsCount: doctors.length,
        getData: () =>
          doctorPerformanceList.map((doc) => ({
            'Doctor ID': doc.id,
            'Doctor Name': doc.name,
            Specialization: doc.specialization,
            Experience: doc.experience,
            'Consultation Fee': doc.consultationFee,
            'Total Appointments': doc.totalConsultations,
            'Completed Consultations': doc.completedConsultations,
            'Generated Revenue': doc.generatedRevenue,
            Status: doc.status,
          })),
      },
      {
        id: 'revenue',
        name: 'Revenue Report',
        description: 'Earned and projected consultation fee collections organized by department and doctor',
        totalCount: formatCurrency(revenueMetrics.totalGross),
        date: activeDateRange.label,
        icon: DollarSign,
        iconClass: 'revenue',
        recordsCount: revenueMetrics.billableVisits,
        getData: () =>
          departmentStats.list.map((dept) => ({
            Department: dept.department,
            'Consultation Visits': dept.count,
            'Collected Revenue (₹)': formatCurrency(dept.revenue),
          })),
      },
      {
        id: 'attendance',
        name: 'Staff Attendance Report',
        description: 'Employee shift presences, punctuality logs, leave balances, and working hours compliance',
        totalCount: `${attendanceMetrics.attendancePercentage} Rate`,
        date: activeDateRange.label,
        icon: UserCheck,
        iconClass: 'attendance',
        recordsCount: filteredAttendance.length,
        getData: () =>
          monthlyStaffAttendanceSummary.map((item) => ({
            'Staff ID': item.id,
            'Staff Name': item.name,
            Department: item.department,
            'Present Days': item.presentDays,
            'Absent Days': item.absentDays,
            'Leave Days': item.leaveDays,
            'Late Days': item.lateDays,
            'Half Days': item.halfDays,
            'Total Logged Days': item.totalLogged,
            'Attendance Rate': `${item.percentage}%`,
          })),
      },
    ];
  }, [
    uniquePatientsList,
    filteredAppointments,
    activeDateRange,
    doctors.length,
    doctorPerformanceList,
    revenueMetrics,
    departmentStats.list,
    attendanceMetrics,
    filteredAttendance.length,
    monthlyStaffAttendanceSummary,
  ]);

  // Filtered reports list for live search
  const filteredReportsList = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return reportsList;
    return reportsList.filter(
      (rep) =>
        rep.name.toLowerCase().includes(q) ||
        rep.description.toLowerCase().includes(q) ||
        rep.totalCount.toLowerCase().includes(q)
    );
  }, [reportsList, searchQuery]);

  // Quick Export Handlers
  const handleExportCSV = (report) => {
    const data = report.getData();
    if (!data || data.length === 0) {
      showToast(`No records found for ${report.name} in this period.`, 'info');
      return;
    }
    const safeName = report.name.replace(/\s+/g, '_');
    downloadCSV(`HospitalAdmin_${safeName}_${todayISO}.csv`, data);
    showToast(`${report.name} downloaded as Excel CSV.`, 'success');
  };

  const handleExportAllReportsCSV = () => {
    // Export combined executive summary
    const summaryRows = reportsList.map((r) => ({
      'Report Type': r.name,
      'Active Period': r.date,
      'Total Value / Count': r.totalCount,
      Description: r.description,
      'Exported At': new Date().toLocaleString(),
    }));
    downloadCSV(`HospitalAdmin_Executive_Summary_${todayISO}.csv`, summaryRows);
    showToast('Executive summary downloaded as Excel CSV.', 'success');
  };

  const handlePrint = () => {
    window.print();
  };

  // Currently viewing report
  const activeModalReport = useMemo(() => {
    return reportsList.find((r) => r.id === viewingReportId) || null;
  }, [reportsList, viewingReportId]);

  // Columns for the Reports List DataTable
  const reportColumns = [
    {
      key: 'name',
      label: 'Report Name',
      render: (row) => {
        const IconComponent = row.icon;
        return (
          <div className="report-title-cell">
            <div className={`report-icon-box ${row.iconClass}`}>
              <IconComponent size={20} />
            </div>
            <div>
              <div className="report-name-primary">{row.name}</div>
              <div className="report-name-secondary">{row.description}</div>
            </div>
          </div>
        );
      },
    },
    {
      key: 'totalCount',
      label: 'Total Count',
      render: (row) => (
        <span
          className={`report-count-chip ${row.id === 'revenue' ? 'revenue' : ''}`}
        >
          {row.totalCount}
        </span>
      ),
    },
    {
      key: 'date',
      label: 'Date',
      render: (row) => (
        <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
          {row.date}
        </span>
      ),
    },
    {
      key: 'actions',
      label: 'Action',
      className: 'text-right',
      render: (row) => (
        <div className="report-actions-cell">
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => setViewingReportId(row.id)}
            title={`View ${row.name}`}
          >
            <Eye size={14} />
            <span>View</span>
          </button>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => handleExportCSV(row)}
            title={`Download ${row.name} as Excel CSV`}
          >
            <Download size={14} />
            <span>Download</span>
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="page-container reports-page">
      {/* Print-only hospital banner */}
      <div className="print-header">
        <h1>{settings.hospitalName || 'Hospital Admin'}</h1>
        <p>Official Performance & Administrative Report • Generated {new Date().toLocaleString()}</p>
        <p>Filter Period: {activeDateRange.label}</p>
      </div>

      {/* Page Header */}
      <PageHeader
        title="Reports & Analytics"
        subtitle="Review hospital key indicators, audit visit records, and export department reports."
        actions={
          <>
            <button
              type="button"
              className="btn btn-outline"
              onClick={handlePrint}
              title="Print report or save as PDF"
            >
              <Printer size={16} />
              <span>Print Report</span>
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleExportAllReportsCSV}
              title="Export all reports summary to Excel CSV"
            >
              <FileSpreadsheet size={16} />
              <span>Export Excel</span>
            </button>
          </>
        }
      />

      {/* 1. Summary Cards */}
      <section className="stats-grid" aria-label="Hospital Report Metrics">
        <StatCard
          title="Total Patients"
          value={uniquePatientsList.length}
          trend={`${uniquePatientsList.filter((p) => p.totalVisits > 0).length} active visitors`}
          trendPositive
          icon={Users}
          tone="sky"
        />

        <StatCard
          title="Total Appointments"
          value={filteredAppointments.length}
          trend={`${activeDateRange.label}`}
          icon={CalendarCheck}
          tone="emerald"
        />

        <StatCard
          title="Total Doctors"
          value={doctors.length}
          trend={`${doctors.filter((d) => d.status === 'Available').length} currently available`}
          trendPositive
          icon={Stethoscope}
          tone="indigo"
        />

        <StatCard
          title="Total Revenue"
          value={formatCurrency(revenueMetrics.totalGross)}
          trend={`${formatCurrency(revenueMetrics.completedRevenue)} collected`}
          trendPositive
          icon={DollarSign}
          tone="emerald"
        />
      </section>

      {/* 2. Date Filter Toolbar */}
      <div className="reports-filter-card">
        <div className="reports-filter-group">
          <span className="reports-filter-label">
            <Filter size={15} />
            <span>Date Range:</span>
          </span>

          <div className="date-pill-group" role="group" aria-label="Date range options">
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
          </div>

          {dateFilterMode === 'custom' && (
            <div className="custom-date-inputs">
              <input
                type="date"
                className="custom-date-input"
                value={customStart}
                onChange={(e) => setCustomStart(e.target.value)}
                aria-label="Start date"
              />
              <span className="custom-date-sep">to</span>
              <input
                type="date"
                className="custom-date-input"
                value={customEnd}
                onChange={(e) => setCustomEnd(e.target.value)}
                aria-label="End date"
              />
            </div>
          )}
        </div>

        <div className="date-range-badge">
          <Calendar size={13} />
          <span>{activeDateRange.label}</span>
        </div>
      </div>

      {/* 3. Reports Table & Search Toolbar */}
      <div className="toolbar-card">
        <SearchBar
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Search reports by title, keyword, or summary..."
        />
        <div className="toolbar-filters">
          <span className="records-count">
            {filteredReportsList.length}{' '}
            {filteredReportsList.length === 1 ? 'Report' : 'Reports'} Available
          </span>
        </div>
      </div>

      <DataTable
        columns={reportColumns}
        data={filteredReportsList}
        rowKey="id"
        emptyTitle="No reports match your search"
        emptyMessage="Try clearing your search query to see all available hospital reports."
        minWidth="860px"
      />

      {/* 4. Minimalist Department Workload & Revenue Chart */}
      <div className="reports-chart-card">
        <div className="reports-chart-header">
          <div>
            <div className="reports-chart-title">
              <BarChart3 size={17} />
              <span>Department Activity & Consultation Load</span>
            </div>
            <div className="reports-chart-subtitle">
              Breakdown of appointment visits and revenue for {activeDateRange.label}
            </div>
          </div>
          <div className="date-range-badge">
            <TrendingUp size={13} />
            <span>
              {revenueMetrics.billableVisits} visits • {formatCurrency(revenueMetrics.totalGross)}
            </span>
          </div>
        </div>

        <div className="department-bars-grid">
          {departmentStats.list.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '24px', color: 'var(--text-muted)' }}>
              No department appointments recorded for this date range.
            </div>
          ) : (
            departmentStats.list.map((dept) => {
              const percentage = Math.round((dept.count / departmentStats.maxCount) * 100);
              return (
                <div key={dept.department} className="department-bar-item">
                  <div className="department-bar-meta">
                    <span>{dept.department}</span>
                    <span className="department-bar-sub">
                      {dept.count} {dept.count === 1 ? 'visit' : 'visits'} • {formatCurrency(dept.revenue)}
                    </span>
                  </div>
                  <div className="department-bar-track">
                    <div
                      className="department-bar-fill"
                      style={{ width: `${Math.max(percentage, 6)}%` }}
                    />
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* 5. Staff Attendance Report Section */}
      <div className="reports-chart-card">
        <div className="reports-card-header">
          <div>
            <h3 className="reports-card-title">Staff Attendance Report</h3>
            <p className="reports-card-subtitle">
              Monthly Staff-wise Attendance Summary & Compliance ({activeDateRange.label})
            </p>
          </div>
          <div className="reports-card-actions">
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={handlePrint}
            >
              <Printer size={14} />
              <span>Print / PDF</span>
            </button>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => {
                const attReport = reportsList.find((r) => r.id === 'attendance');
                if (attReport) handleExportCSV(attReport);
              }}
            >
              <FileSpreadsheet size={14} />
              <span>Export Excel</span>
            </button>
          </div>
        </div>

        {/* Attendance Summary Cards */}
        <div className="stat-cards-grid" style={{ marginBottom: '20px' }}>
          <StatCard
            title="Total Working Days"
            value={attendanceMetrics.totalWorkingDays}
            trend="Active shifts"
            icon={Calendar}
            tone="slate"
          />
          <StatCard
            title="Present Days"
            value={attendanceMetrics.presentDays}
            trend={`${attendanceMetrics.lateDays} marked late`}
            trendPositive
            icon={UserCheck}
            tone="emerald"
          />
          <StatCard
            title="Absent Days"
            value={attendanceMetrics.absentDays}
            trend="Unexcused"
            icon={XCircle}
            tone="rose"
          />
          <StatCard
            title="Leave Days"
            value={attendanceMetrics.leaveDays}
            trend={`${attendanceMetrics.halfDays} half-day`}
            icon={Clock}
            tone="amber"
          />
          <StatCard
            title="Attendance Rate"
            value={attendanceMetrics.attendancePercentage}
            trend="Punctuality score"
            trendPositive
            icon={TrendingUp}
            tone="sky"
          />
        </div>

        {/* Monthly Staff-wise Attendance Summary Table */}
        <DataTable
          columns={[
            {
              key: 'staff',
              label: 'Staff Member',
              render: (r) => (
                <div className="table-entity-cell">
                  <Avatar src={r.profileImage} name={r.name} />
                  <div>
                    <div className="table-entity-name">{r.name}</div>
                    <div className="table-entity-sub">{r.id}</div>
                  </div>
                </div>
              ),
            },
            { key: 'department', label: 'Department' },
            {
              key: 'presentDays',
              label: 'Present Days',
              render: (r) => <strong style={{ color: '#059669' }}>{r.presentDays}</strong>,
            },
            {
              key: 'absentDays',
              label: 'Absent Days',
              render: (r) => (
                <span style={{ color: r.absentDays > 0 ? '#dc2626' : 'var(--text-muted)' }}>
                  {r.absentDays}
                </span>
              ),
            },
            {
              key: 'leaveDays',
              label: 'Leave Days',
              render: (r) => (
                <span style={{ color: r.leaveDays > 0 ? '#d97706' : 'var(--text-muted)' }}>
                  {r.leaveDays}
                </span>
              ),
            },
            {
              key: 'lateDays',
              label: 'Late Days',
              render: (r) => (
                <span style={{ color: r.lateDays > 0 ? '#ea580c' : 'var(--text-muted)' }}>
                  {r.lateDays}
                </span>
              ),
            },
            {
              key: 'percentage',
              label: 'Attendance %',
              render: (r) => (
                <div className="attendance-rate-pill">
                  <div className="attendance-rate-track">
                    <div
                      className={`attendance-rate-fill ${
                        r.percentage < 70 ? 'danger' : r.percentage < 85 ? 'warning' : ''
                      }`}
                      style={{ width: `${r.percentage}%` }}
                    />
                  </div>
                  <span>{r.percentage}%</span>
                </div>
              ),
            },
          ]}
          data={monthlyStaffAttendanceSummary}
          rowKey="id"
          emptyTitle="No staff attendance summary"
          emptyMessage="No attendance logs found for the selected time period."
          minWidth="720px"
        />
      </div>

      {/* 6. View Report Detail Modal */}
      <Modal
        isOpen={Boolean(activeModalReport)}
        onClose={() => setViewingReportId(null)}
        title={activeModalReport?.name || 'Report Details'}
        subtitle={`Period: ${activeModalReport?.date} • ${activeModalReport?.recordsCount || 0} Records`}
        size="lg"
        footer={
          <>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setViewingReportId(null)}
            >
              Close
            </button>
            <button
              type="button"
              className="btn btn-outline"
              onClick={handlePrint}
            >
              <Printer size={15} />
              <span>Print / PDF</span>
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                if (activeModalReport) handleExportCSV(activeModalReport);
              }}
            >
              <Download size={15} />
              <span>Export CSV</span>
            </button>
          </>
        }
      >
        {activeModalReport && (
          <div>
            <div className="report-modal-stats">
              <div className="report-modal-stat-pill">
                <div className="report-modal-stat-label">Total Volume</div>
                <div className="report-modal-stat-value">
                  {activeModalReport.totalCount}
                </div>
              </div>
              <div className="report-modal-stat-pill">
                <div className="report-modal-stat-label">Coverage Period</div>
                <div className="report-modal-stat-value" style={{ fontSize: '14px' }}>
                  {dateFilterMode.toUpperCase()}
                </div>
              </div>
              <div className="report-modal-stat-pill">
                <div className="report-modal-stat-label">Generated Timestamp</div>
                <div className="report-modal-stat-value" style={{ fontSize: '14px' }}>
                  {todayISO}
                </div>
              </div>
            </div>

            {/* Modal Specific Table Content */}
            {activeModalReport.id === 'patients' && (
              <DataTable
                columns={[
                  { key: 'id', label: 'Patient ID', render: (r) => <span className="table-id-badge">{r.id}</span> },
                  { key: 'name', label: 'Patient Name', render: (r) => <strong>{r.name}</strong> },
                  { key: 'phone', label: 'Phone Number', render: (r) => <span className="table-phone-cell">{r.phone}</span> },
                  { key: 'totalVisits', label: 'Total Visits', render: (r) => `${r.totalVisits} visits` },
                  { key: 'latestVisit', label: 'Latest Visit' },
                  { key: 'latestDoctor', label: 'Doctor Consulted' },
                ]}
                data={uniquePatientsList}
                rowKey="id"
                minWidth="650px"
              />
            )}

            {activeModalReport.id === 'appointments' && (
              <DataTable
                columns={[
                  { key: 'id', label: 'ID', render: (r) => <span className="table-id-badge">{r.id}</span> },
                  { key: 'patientName', label: 'Patient' },
                  { key: 'doctorName', label: 'Doctor' },
                  { key: 'department', label: 'Department' },
                  { key: 'date', label: 'Date' },
                  { key: 'time', label: 'Time' },
                  { key: 'reason', label: 'Reason for Visit', render: (r) => r.reason || '—' },
                  { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
                ]}
                data={filteredAppointments}
                rowKey="id"
                minWidth="750px"
              />
            )}

            {activeModalReport.id === 'doctors' && (
              <DataTable
                columns={[
                  { key: 'id', label: 'Doctor ID', render: (r) => <span className="table-id-badge">{r.id}</span> },
                  { key: 'name', label: 'Doctor Name', render: (r) => <strong>{r.name}</strong> },
                  { key: 'specialization', label: 'Specialization' },
                  { key: 'consultationFee', label: 'Fee' },
                  { key: 'totalConsultations', label: 'Total Visits' },
                  { key: 'generatedRevenue', label: 'Revenue Earned' },
                  { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
                ]}
                data={doctorPerformanceList}
                rowKey="id"
                minWidth="700px"
              />
            )}

            {activeModalReport.id === 'revenue' && (
              <DataTable
                columns={[
                  { key: 'department', label: 'Department', render: (r) => <strong>{r.department}</strong> },
                  { key: 'count', label: 'Appointments Count' },
                  { key: 'revenue', label: 'Total Revenue', render: (r) => <strong>{formatCurrency(r.revenue)}</strong> },
                ]}
                data={departmentStats.list}
                rowKey="department"
                minWidth="500px"
              />
            )}

            {activeModalReport.id === 'attendance' && (
              <DataTable
                columns={[
                  {
                    key: 'staff',
                    label: 'Staff Member',
                    render: (r) => (
                      <div className="table-entity-cell">
                        <Avatar src={r.profileImage} name={r.name} />
                        <div>
                          <div className="table-entity-name">{r.name}</div>
                          <div className="table-entity-sub">{r.id}</div>
                        </div>
                      </div>
                    ),
                  },
                  { key: 'department', label: 'Department' },
                  { key: 'presentDays', label: 'Present', render: (r) => `${r.presentDays}d` },
                  { key: 'absentDays', label: 'Absent', render: (r) => `${r.absentDays}d` },
                  { key: 'leaveDays', label: 'Leave', render: (r) => `${r.leaveDays}d` },
                  { key: 'lateDays', label: 'Late', render: (r) => `${r.lateDays}d` },
                  {
                    key: 'percentage',
                    label: 'Attendance Rate',
                    render: (r) => (
                      <div className="attendance-rate-pill">
                        <div className="attendance-rate-track">
                          <div
                            className={`attendance-rate-fill ${
                              r.percentage < 70 ? 'danger' : r.percentage < 85 ? 'warning' : ''
                            }`}
                            style={{ width: `${r.percentage}%` }}
                          />
                        </div>
                        <span>{r.percentage}%</span>
                      </div>
                    ),
                  },
                ]}
                data={monthlyStaffAttendanceSummary}
                rowKey="id"
                minWidth="650px"
              />
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
