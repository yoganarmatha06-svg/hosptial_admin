const getTodayISO = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const shiftDateISO = (days) => {
  const now = new Date();
  now.setDate(now.getDate() + days);
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

export const STORAGE_KEYS = {
  DOCTORS: 'hospital_admin_doctors_v1',
  STAFF: 'hospital_admin_staff_v1',
  PATIENTS: 'hospital_admin_patients_v1',
  APPOINTMENTS: 'hospital_admin_appointments_v1',
  ATTENDANCE: 'hospital_admin_attendance_v1',
  SETTINGS: 'hospital_admin_settings_v1',
};

export const ATTENDANCE_STATUSES = [
  'Present',
  'Absent',
  'Half Day',
  'Leave',
  'Late',
];

export const SPECIALIZATIONS = [
  'Cardiology',
  'Neurology',
  'Orthopedics',
  'Pediatrics',
  'Dermatology',
  'General Medicine',
  'Gynecology',
  'Ophthalmology',
];

export const DOCTOR_STATUSES = ['Available', 'On Leave', 'Busy', 'Inactive'];

export const STAFF_DEPARTMENTS = [
  'Emergency',
  'ICU',
  'OPD',
  'Pharmacy',
  'Laboratory',
  'Administration',
  'Accounts',
  'Maintenance',
  'Security',
];

export const STAFF_DESIGNATIONS = [
  'Nurse',
  'Receptionist',
  'Lab Technician',
  'Pharmacist',
  'Accountant',
  'Ward Boy',
  'Security',
  'Housekeeping',
];

export const STAFF_STATUSES = ['Active', 'On Leave', 'Inactive'];

export const APPOINTMENT_STATUSES = ['Pending', 'Confirmed', 'Completed', 'Cancelled'];

export const WEEK_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const INITIAL_DOCTORS = [
  {
    id: 'DOC-101',
    name: 'Dr. Marcus Holloway',
    profileImage: '',
    gender: 'Male',
    specialization: 'Cardiology',
    qualification: 'MD, DM (Cardiology)',
    experience: '14',
    phone: '+91 98401 23488',
    email: 'm.holloway@hospitaladmin.org',
    consultationFee: '180',
    availableDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
    availableTime: '09:00 AM - 02:00 PM',
    status: 'Available',
  },
  {
    id: 'DOC-102',
    name: 'Dr. Priya Nair',
    profileImage: '',
    gender: 'Female',
    specialization: 'Neurology',
    qualification: 'MD, DNB (Neurology)',
    experience: '11',
    phone: '+91 98402 39144',
    email: 'p.nair@hospitaladmin.org',
    consultationFee: '165',
    availableDays: ['Mon', 'Wed', 'Fri', 'Sat'],
    availableTime: '10:00 AM - 04:00 PM',
    status: 'Available',
  },
  {
    id: 'DOC-103',
    name: 'Dr. Samuel Okafor',
    profileImage: '',
    gender: 'Male',
    specialization: 'Orthopedics',
    qualification: 'MS (Orthopedics)',
    experience: '9',
    phone: '+91 98403 48219',
    email: 's.okafor@hospitaladmin.org',
    consultationFee: '150',
    availableDays: ['Tue', 'Thu', 'Sat'],
    availableTime: '11:00 AM - 05:00 PM',
    status: 'Busy',
  },
  {
    id: 'DOC-104',
    name: 'Dr. Hannah Lindqvist',
    profileImage: '',
    gender: 'Female',
    specialization: 'Pediatrics',
    qualification: 'MD (Pediatrics)',
    experience: '8',
    phone: '+91 98404 61033',
    email: 'h.lindqvist@hospitaladmin.org',
    consultationFee: '120',
    availableDays: ['Mon', 'Tue', 'Thu', 'Fri'],
    availableTime: '08:30 AM - 01:30 PM',
    status: 'Available',
  },
  {
    id: 'DOC-105',
    name: 'Dr. Daniel Chen',
    profileImage: '',
    gender: 'Male',
    specialization: 'Dermatology',
    qualification: 'MD (Dermatology)',
    experience: '7',
    phone: '+91 98405 74590',
    email: 'd.chen@hospitaladmin.org',
    consultationFee: '130',
    availableDays: ['Mon', 'Wed', 'Fri'],
    availableTime: '02:00 PM - 06:30 PM',
    status: 'On Leave',
  },
  {
    id: 'DOC-106',
    name: 'Dr. Sophia Morales',
    profileImage: '',
    gender: 'Female',
    specialization: 'General Medicine',
    qualification: 'MBBS, MD (Internal Medicine)',
    experience: '12',
    phone: '+91 98406 81266',
    email: 's.morales@hospitaladmin.org',
    consultationFee: '110',
    availableDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    availableTime: '09:00 AM - 03:00 PM',
    status: 'Available',
  },
];

export const INITIAL_PATIENTS = [
  { id: 'PAT-401', name: 'Jonathan Blake', phone: '+91 98401 22331' },
  { id: 'PAT-402', name: 'Amara Singh', phone: '+91 98402 45582' },
  { id: 'PAT-403', name: 'Lucas Meyer', phone: '+91 98403 67740' },
  { id: 'PAT-404', name: 'Evelyn Carter', phone: '+91 98404 88891' },
  { id: 'PAT-405', name: 'Noah Alvarez', phone: '+91 98405 33304' },
  { id: 'PAT-406', name: 'Grace Liu', phone: '+91 98406 55529' },
  { id: 'PAT-407', name: 'Benjamin Reed', phone: '+91 98407 71194' },
  { id: 'PAT-408', name: 'Maya Lin', phone: '+91 98408 14488' },
  { id: 'PAT-409', name: 'Oliver Bennett', phone: '+91 98409 36671' },
  { id: 'PAT-410', name: 'Chloe Laurent', phone: '+91 98410 59910' },
];

export const INITIAL_STAFF = [
  {
    id: 'STF-201',
    name: 'Claire Bennett',
    profileImage: '',
    gender: 'Female',
    phone: '+1 (555) 210-1145',
    email: 'c.bennett@hospitaladmin.org',
    department: 'ICU',
    designation: 'Nurse',
    joiningDate: '2021-03-15',
    salary: '45000',
    status: 'Active',
  },
  {
    id: 'STF-202',
    name: 'Rachel Kim',
    profileImage: '',
    gender: 'Female',
    phone: '+1 (555) 210-1198',
    email: 'r.kim@hospitaladmin.org',
    department: 'OPD',
    designation: 'Receptionist',
    joiningDate: '2022-07-01',
    salary: '28000',
    status: 'Active',
  },
  {
    id: 'STF-203',
    name: 'Omar Farooq',
    profileImage: '',
    gender: 'Male',
    phone: '+1 (555) 210-2240',
    email: 'o.farooq@hospitaladmin.org',
    department: 'Laboratory',
    designation: 'Lab Technician',
    joiningDate: '2020-11-10',
    salary: '35000',
    status: 'Active',
  },
  {
    id: 'STF-204',
    name: 'Meera Patel',
    profileImage: '',
    gender: 'Female',
    phone: '+1 (555) 210-3351',
    email: 'm.patel@hospitaladmin.org',
    department: 'Pharmacy',
    designation: 'Pharmacist',
    joiningDate: '2021-09-20',
    salary: '42000',
    status: 'Active',
  },
  {
    id: 'STF-205',
    name: 'David Mercer',
    profileImage: '',
    gender: 'Male',
    phone: '+1 (555) 210-4480',
    email: 'd.mercer@hospitaladmin.org',
    department: 'Accounts',
    designation: 'Accountant',
    joiningDate: '2019-05-12',
    salary: '38000',
    status: 'Active',
  },
  {
    id: 'STF-206',
    name: 'Ramesh Verma',
    profileImage: '',
    gender: 'Male',
    phone: '+1 (555) 210-5572',
    email: 'r.verma@hospitaladmin.org',
    department: 'Emergency',
    designation: 'Ward Boy',
    joiningDate: '2023-01-18',
    salary: '22000',
    status: 'On Leave',
  },
  {
    id: 'STF-207',
    name: 'Carlos Mendez',
    profileImage: '',
    gender: 'Male',
    phone: '+1 (555) 210-6619',
    email: 'c.mendez@hospitaladmin.org',
    department: 'Security',
    designation: 'Security',
    joiningDate: '2020-02-24',
    salary: '25000',
    status: 'Active',
  },
  {
    id: 'STF-208',
    name: 'Anita Brooks',
    profileImage: '',
    gender: 'Female',
    phone: '+1 (555) 210-7743',
    email: 'a.brooks@hospitaladmin.org',
    department: 'Maintenance',
    designation: 'Housekeeping',
    joiningDate: '2022-04-05',
    salary: '20000',
    status: 'Active',
  },
];

export const INITIAL_APPOINTMENTS = [
  {
    id: 'APT-301',
    patientName: 'Jonathan Blake',
    phone: '+91 98401 22331',
    doctorId: 'DOC-101',
    doctorName: 'Dr. Marcus Holloway',
    department: 'Cardiology',
    date: getTodayISO(),
    time: '09:30 AM',
    reason: 'Follow-up consultation for recurring chest pain and hypertension.',
    status: 'Confirmed',
  },
  {
    id: 'APT-302',
    patientName: 'Amara Singh',
    phone: '+91 98402 45582',
    doctorId: 'DOC-102',
    doctorName: 'Dr. Priya Nair',
    department: 'Neurology',
    date: getTodayISO(),
    time: '11:00 AM',
    reason: 'Frequent migraines and blurred vision during work hours.',
    status: 'Pending',
  },
  {
    id: 'APT-303',
    patientName: 'Lucas Meyer',
    phone: '+91 98403 67740',
    doctorId: 'DOC-104',
    doctorName: 'Dr. Hannah Lindqvist',
    department: 'Pediatrics',
    date: getTodayISO(),
    time: '12:15 PM',
    reason: 'Routine pediatric checkup and seasonal flu vaccination.',
    status: 'Confirmed',
  },
  {
    id: 'APT-304',
    patientName: 'Evelyn Carter',
    phone: '+91 98404 88891',
    doctorId: 'DOC-106',
    doctorName: 'Dr. Sophia Morales',
    department: 'General Medicine',
    date: shiftDateISO(-1),
    time: '10:30 AM',
    reason: 'Persistent dry cough, mild fever, and throat irritation.',
    status: 'Completed',
  },
  {
    id: 'APT-305',
    patientName: 'Noah Alvarez',
    phone: '+91 98405 33304',
    doctorId: 'DOC-103',
    doctorName: 'Dr. Samuel Okafor',
    department: 'Orthopedics',
    date: shiftDateISO(1),
    time: '02:00 PM',
    reason: 'Severe right knee pain and swelling after gym workout.',
    status: 'Pending',
  },
  {
    id: 'APT-306',
    patientName: 'Grace Liu',
    phone: '+91 98406 55529',
    doctorId: 'DOC-105',
    doctorName: 'Dr. Daniel Chen',
    department: 'Dermatology',
    date: shiftDateISO(-2),
    time: '03:30 PM',
    reason: 'Acute skin allergy reaction with itching on arms.',
    status: 'Cancelled',
  },
  {
    id: 'APT-307',
    patientName: 'Benjamin Reed',
    phone: '+91 98407 71194',
    doctorId: 'DOC-101',
    doctorName: 'Dr. Marcus Holloway',
    department: 'Cardiology',
    date: getTodayISO(),
    time: '01:00 PM',
    reason: 'Routine ECG review and prescription refill.',
    status: 'Completed',
  },
];

export const INITIAL_SETTINGS = {
  hospitalName: 'Hospital Admin',
  hospitalLogo: '',
  hospitalAddress: '450 Slate Avenue, Medical District, Boston, MA 02115',
  contactNumber: '+1 (555) 400-8200',
  email: 'admin@hospitaladmin.org',
  adminName: 'Dr. Elena Vance',
  adminRole: 'Chief Hospital Administrator',
  adminProfileImage: '',
  adminPassword: 'Password123',
};

export function loadFromStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(fallback));
      return fallback;
    }
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') {
      if (parsed.hospitalName === 'Crestview Medical Center') {
        parsed.hospitalName = 'Hospital Admin';
        localStorage.setItem(key, JSON.stringify(parsed));
      }
    }
    if (Array.isArray(parsed) && key === STORAGE_KEYS.STAFF) {
      let updated = false;
      parsed.forEach((member) => {
        const s = Number(member.salary);
        if (s > 0 && s < 10000) {
          member.salary = String(Math.round(s * 8));
          updated = true;
        }
      });
      if (updated) {
        localStorage.setItem(key, JSON.stringify(parsed));
      }
    }
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

export function saveToStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota or storage restriction errors
  }
}

export function generateNextId(items, prefix, startNumber) {
  const maxNum = items.reduce((max, item) => {
    const parts = String(item.id || '').split('-');
    const num = parseInt(parts[parts.length - 1], 10);
    return Number.isFinite(num) && num > max ? num : max;
  }, startNumber - 1);
  return `${prefix}-${maxNum + 1}`;
}

export function getInitials(name) {
  if (!name) return 'HA';
  const cleaned = name.replace(/^Dr\.\s+/i, '').trim();
  const words = cleaned.split(/\s+/).filter(Boolean);
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[words.length - 1][0]).toUpperCase();
}

export function formatCurrency(amount) {
  const num = Number(amount);
  if (!Number.isFinite(num)) return '₹0';
  return `₹${num.toLocaleString('en-IN')}`;
}

export function to24HourTime(timeValue) {
  if (!timeValue) return '';
  const trimmed = String(timeValue).trim();
  if (/^\d{2}:\d{2}$/.test(trimmed)) return trimmed;

  const match = trimmed.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return '';

  let hours = parseInt(match[1], 10);
  const minutes = match[2];
  const period = match[3].toUpperCase();

  if (period === 'PM' && hours !== 12) hours += 12;
  if (period === 'AM' && hours === 12) hours = 0;

  return `${String(hours).padStart(2, '0')}:${minutes}`;
}

export function formatTime12Hour(timeValue) {
  if (!timeValue) return '';
  const trimmed = String(timeValue).trim();
  if (/(AM|PM)$/i.test(trimmed)) return trimmed;

  const match = trimmed.match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return trimmed;

  const h = parseInt(match[1], 10);
  const minutes = match[2];
  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 || 12;

  return `${String(hour12).padStart(2, '0')}:${minutes} ${period}`;
}

export function formatIndianPhoneInput(value) {
  if (!value) return '';
  const cleaned = String(value).replace(/[^\d+]/g, '');

  let rawDigits;
  if (cleaned.startsWith('+91')) {
    rawDigits = cleaned.slice(3).replace(/\D/g, '');
  } else if (cleaned.startsWith('91') && cleaned.length > 10) {
    rawDigits = cleaned.slice(2).replace(/\D/g, '');
  } else if (cleaned.startsWith('+')) {
    rawDigits = cleaned.slice(1).replace(/\D/g, '');
  } else {
    rawDigits = cleaned.replace(/\D/g, '');
  }

  const digits = rawDigits.slice(0, 10);

  if (digits.length === 0) {
    return cleaned.startsWith('+') ? '+91 ' : '';
  }
  if (digits.length <= 5) {
    return `+91 ${digits}`;
  }
  return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
}

export function deduplicateByName(records) {
  const seen = new Map();
  records.forEach((record) => {
    const key = String(record.name || '').trim().toLowerCase();
    if (key && !seen.has(key)) {
      seen.set(key, record);
    }
  });
  return Array.from(seen.values());
}

export function calculateWorkingHours(checkIn, checkOut, status) {
  if (status === 'Absent' || status === 'Leave') return '0.0 hrs';
  if (!checkIn || !checkOut) {
    if (status === 'Half Day') return '4.0 hrs';
    return '—';
  }

  const toMinutes = (timeStr) => {
    if (!timeStr) return null;
    const trimmed = String(timeStr).trim();
    const match24 = trimmed.match(/^(\d{1,2}):(\d{2})$/);
    if (match24) {
      return parseInt(match24[1], 10) * 60 + parseInt(match24[2], 10);
    }
    const match12 = trimmed.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
    if (match12) {
      let h = parseInt(match12[1], 10);
      const m = parseInt(match12[2], 10);
      const meridiem = match12[3].toUpperCase();
      if (meridiem === 'PM' && h < 12) h += 12;
      if (meridiem === 'AM' && h === 12) h = 0;
      return h * 60 + m;
    }
    return null;
  };

  const inMins = toMinutes(checkIn);
  const outMins = toMinutes(checkOut);
  if (inMins === null || outMins === null) {
    if (status === 'Half Day') return '4.0 hrs';
    return '—';
  }

  let diff = outMins - inMins;
  if (diff < 0) diff += 24 * 60;
  const hrs = (diff / 60).toFixed(1);
  return `${hrs} hrs`;
}

export const INITIAL_ATTENDANCE = [
  {
    id: 'ATT-501',
    staffId: 'STF-201',
    staffName: 'Claire Bennett',
    date: getTodayISO(),
    checkIn: '08:30 AM',
    checkOut: '05:00 PM',
    workingHours: '8.5 hrs',
    status: 'Present',
    notes: 'Regular shift completed',
  },
  {
    id: 'ATT-502',
    staffId: 'STF-202',
    staffName: 'Rachel Kim',
    date: getTodayISO(),
    checkIn: '08:50 AM',
    checkOut: '05:00 PM',
    workingHours: '8.2 hrs',
    status: 'Present',
    notes: 'Front desk reception duty',
  },
  {
    id: 'ATT-503',
    staffId: 'STF-203',
    staffName: 'Omar Farooq',
    date: getTodayISO(),
    checkIn: '09:00 AM',
    checkOut: '05:30 PM',
    workingHours: '8.5 hrs',
    status: 'Present',
    notes: 'Lab sample processing shift',
  },
  {
    id: 'ATT-504',
    staffId: 'STF-204',
    staffName: 'Meera Patel',
    date: getTodayISO(),
    checkIn: '09:45 AM',
    checkOut: '06:00 PM',
    workingHours: '8.3 hrs',
    status: 'Late',
    notes: 'Delayed due to traffic transit',
  },
  {
    id: 'ATT-505',
    staffId: 'STF-205',
    staffName: 'David Mercer',
    date: getTodayISO(),
    checkIn: '09:00 AM',
    checkOut: '05:00 PM',
    workingHours: '8.0 hrs',
    status: 'Present',
    notes: 'Finance & accounts review',
  },
  {
    id: 'ATT-506',
    staffId: 'STF-206',
    staffName: 'Ramesh Verma',
    date: getTodayISO(),
    checkIn: '',
    checkOut: '',
    workingHours: '0.0 hrs',
    status: 'Leave',
    notes: 'Approved medical leave',
  },
  {
    id: 'ATT-507',
    staffId: 'STF-207',
    staffName: 'Carlos Mendez',
    date: getTodayISO(),
    checkIn: '08:00 AM',
    checkOut: '04:00 PM',
    workingHours: '8.0 hrs',
    status: 'Present',
    notes: 'Morning security patrol',
  },
  {
    id: 'ATT-508',
    staffId: 'STF-208',
    staffName: 'Anita Brooks',
    date: getTodayISO(),
    checkIn: '08:30 AM',
    checkOut: '12:30 PM',
    workingHours: '4.0 hrs',
    status: 'Half Day',
    notes: 'First half housekeeping schedule',
  },
  {
    id: 'ATT-509',
    staffId: 'STF-201',
    staffName: 'Claire Bennett',
    date: shiftDateISO(-1),
    checkIn: '08:30 AM',
    checkOut: '05:00 PM',
    workingHours: '8.5 hrs',
    status: 'Present',
    notes: '',
  },
  {
    id: 'ATT-510',
    staffId: 'STF-202',
    staffName: 'Rachel Kim',
    date: shiftDateISO(-1),
    checkIn: '09:00 AM',
    checkOut: '05:00 PM',
    workingHours: '8.0 hrs',
    status: 'Present',
    notes: '',
  },
  {
    id: 'ATT-511',
    staffId: 'STF-203',
    staffName: 'Omar Farooq',
    date: shiftDateISO(-1),
    checkIn: '09:00 AM',
    checkOut: '05:00 PM',
    workingHours: '8.0 hrs',
    status: 'Present',
    notes: '',
  },
  {
    id: 'ATT-512',
    staffId: 'STF-204',
    staffName: 'Meera Patel',
    date: shiftDateISO(-1),
    checkIn: '09:00 AM',
    checkOut: '05:00 PM',
    workingHours: '8.0 hrs',
    status: 'Present',
    notes: '',
  },
  {
    id: 'ATT-513',
    staffId: 'STF-205',
    staffName: 'David Mercer',
    date: shiftDateISO(-1),
    checkIn: '09:15 AM',
    checkOut: '05:30 PM',
    workingHours: '8.3 hrs',
    status: 'Late',
    notes: 'Commute delay',
  },
  {
    id: 'ATT-514',
    staffId: 'STF-206',
    staffName: 'Ramesh Verma',
    date: shiftDateISO(-1),
    checkIn: '',
    checkOut: '',
    workingHours: '0.0 hrs',
    status: 'Leave',
    notes: 'Medical leave',
  },
  {
    id: 'ATT-515',
    staffId: 'STF-207',
    staffName: 'Carlos Mendez',
    date: shiftDateISO(-1),
    checkIn: '08:00 AM',
    checkOut: '04:00 PM',
    workingHours: '8.0 hrs',
    status: 'Present',
    notes: '',
  },
  {
    id: 'ATT-516',
    staffId: 'STF-208',
    staffName: 'Anita Brooks',
    date: shiftDateISO(-1),
    checkIn: '08:30 AM',
    checkOut: '04:30 PM',
    workingHours: '8.0 hrs',
    status: 'Present',
    notes: '',
  },
  {
    id: 'ATT-517',
    staffId: 'STF-201',
    staffName: 'Claire Bennett',
    date: shiftDateISO(-2),
    checkIn: '08:30 AM',
    checkOut: '05:00 PM',
    workingHours: '8.5 hrs',
    status: 'Present',
    notes: '',
  },
  {
    id: 'ATT-518',
    staffId: 'STF-202',
    staffName: 'Rachel Kim',
    date: shiftDateISO(-2),
    checkIn: '',
    checkOut: '',
    workingHours: '0.0 hrs',
    status: 'Absent',
    notes: 'Unplanned absence',
  },
  {
    id: 'ATT-519',
    staffId: 'STF-203',
    staffName: 'Omar Farooq',
    date: shiftDateISO(-2),
    checkIn: '09:00 AM',
    checkOut: '05:00 PM',
    workingHours: '8.0 hrs',
    status: 'Present',
    notes: '',
  },
  {
    id: 'ATT-520',
    staffId: 'STF-207',
    staffName: 'Carlos Mendez',
    date: shiftDateISO(-2),
    checkIn: '08:00 AM',
    checkOut: '04:00 PM',
    workingHours: '8.0 hrs',
    status: 'Present',
    notes: '',
  },
  {
    id: 'ATT-521',
    staffId: 'STF-201',
    staffName: 'Claire Bennett',
    date: '2026-11-01',
    checkIn: '',
    checkOut: '',
    workingHours: '0.0 hrs',
    status: 'Holiday',
    notes: 'Sunday Hospital Routine Holiday',
  },
  {
    id: 'ATT-522',
    staffId: 'STF-201',
    staffName: 'Claire Bennett',
    date: '2026-11-02',
    checkIn: '08:30 AM',
    checkOut: '05:00 PM',
    workingHours: '8.5 hrs',
    status: 'Present',
    notes: 'On duty',
  },
  {
    id: 'ATT-523',
    staffId: 'STF-201',
    staffName: 'Claire Bennett',
    date: '2026-11-03',
    checkIn: '',
    checkOut: '',
    workingHours: '0.0 hrs',
    status: 'Absent',
    notes: 'Unplanned absence',
  },
  {
    id: 'ATT-524',
    staffId: 'STF-201',
    staffName: 'Claire Bennett',
    date: '2026-11-04',
    checkIn: '08:30 AM',
    checkOut: '05:00 PM',
    workingHours: '8.5 hrs',
    status: 'Present',
    notes: '',
  },
  {
    id: 'ATT-525',
    staffId: 'STF-201',
    staffName: 'Claire Bennett',
    date: '2026-11-05',
    checkIn: '',
    checkOut: '',
    workingHours: '0.0 hrs',
    status: 'Leave',
    notes: 'Approved personal leave',
  },
  {
    id: 'ATT-526',
    staffId: 'STF-201',
    staffName: 'Claire Bennett',
    date: '2026-11-06',
    checkIn: '08:30 AM',
    checkOut: '05:00 PM',
    workingHours: '8.5 hrs',
    status: 'Present',
    notes: '',
  },
  {
    id: 'ATT-527',
    staffId: 'STF-201',
    staffName: 'Claire Bennett',
    date: '2026-11-07',
    checkIn: '08:30 AM',
    checkOut: '01:00 PM',
    workingHours: '4.5 hrs',
    status: 'Half Day',
    notes: 'Saturday half-day shift',
  },
  {
    id: 'ATT-528',
    staffId: 'STF-201',
    staffName: 'Claire Bennett',
    date: '2026-11-09',
    checkIn: '08:30 AM',
    checkOut: '05:00 PM',
    workingHours: '8.5 hrs',
    status: 'Present',
    notes: '',
  },
  {
    id: 'ATT-529',
    staffId: 'STF-201',
    staffName: 'Claire Bennett',
    date: '2026-11-10',
    checkIn: '08:30 AM',
    checkOut: '05:00 PM',
    workingHours: '8.5 hrs',
    status: 'Present',
    notes: '',
  },
  {
    id: 'ATT-530',
    staffId: 'STF-201',
    staffName: 'Claire Bennett',
    date: '2026-11-11',
    checkIn: '08:45 AM',
    checkOut: '05:00 PM',
    workingHours: '8.2 hrs',
    status: 'Late',
    notes: 'Traffic delay',
  },
];

export { getTodayISO };
