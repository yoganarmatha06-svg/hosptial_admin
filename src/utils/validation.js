const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[+\d][\d\s()-]{6,18}$/;

export function isValidEmail(email) {
  return EMAIL_REGEX.test(String(email || '').trim());
}

export function isValidPhone(phone) {
  return PHONE_REGEX.test(String(phone || '').trim());
}

export function isValidIndianPhone(phone) {
  if (!phone) return false;
  const digits = String(phone).replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return /^[6-9]\d{9}$/.test(digits.slice(2));
  }
  if (digits.length === 10) {
    return /^[6-9]\d{9}$/.test(digits);
  }
  return false;
}

export function validateDoctorForm(form) {
  const errors = {};

  if (!form.name?.trim()) errors.name = 'Doctor name is required.';
  if (!form.gender) errors.gender = 'Please select gender.';
  if (!form.specialization) errors.specialization = 'Specialization is required.';
  if (!form.qualification?.trim()) errors.qualification = 'Qualification is required.';

  const exp = Number(form.experience);
  if (form.experience === '' || !Number.isFinite(exp) || exp < 0 || exp > 70) {
    errors.experience = 'Enter valid years of experience (0-70).';
  }

  if (!form.phone?.trim()) {
    errors.phone = 'Phone number is required.';
  } else if (!isValidIndianPhone(form.phone)) {
    errors.phone = 'Enter a valid 10-digit Indian phone number (e.g. +91 98765 43210).';
  }

  if (!isValidEmail(form.email)) errors.email = 'Enter a valid email address.';

  const fee = Number(form.consultationFee);
  if (form.consultationFee === '' || !Number.isFinite(fee) || fee <= 0) {
    errors.consultationFee = 'Enter a valid consultation fee.';
  }

  if (!Array.isArray(form.availableDays) || form.availableDays.length === 0) {
    errors.availableDays = 'Select at least one available day.';
  }

  if (!form.availableTime?.trim()) errors.availableTime = 'Available time is required.';
  if (!form.status) errors.status = 'Status is required.';

  return errors;
}

export function validateStaffForm(form) {
  const errors = {};

  if (!form.name?.trim()) errors.name = 'Staff name is required.';
  if (!form.gender) errors.gender = 'Please select gender.';
  if (!form.phone?.trim()) {
    errors.phone = 'Phone number is required.';
  } else if (!isValidIndianPhone(form.phone)) {
    errors.phone = 'Enter a valid 10-digit Indian phone number (e.g. +91 98765 43210).';
  }
  if (!isValidEmail(form.email)) errors.email = 'Enter a valid email address.';
  if (!form.designation) errors.designation = 'Designation is required.';
  if (!form.joiningDate) errors.joiningDate = 'Joining date is required.';

  const salary = Number(form.salary);
  if (form.salary === '' || !Number.isFinite(salary) || salary <= 0) {
    errors.salary = 'Enter a valid monthly salary.';
  }

  return errors;
}

export function validateAttendanceForm(form, options = {}) {
  const { existingRecords = [], isEditing = false, currentId = '' } = options;
  const errors = {};

  if (!form.staffId || !form.staffName?.trim()) {
    errors.staffId = 'Please select a staff member.';
  }

  if (!form.date) {
    errors.date = 'Attendance date is required.';
  }

  if (!form.status) {
    errors.status = 'Attendance status is required.';
  }

  // Prevent duplicate attendance for the same staff on the same date
  if (form.staffId && form.date) {
    const isDuplicate = existingRecords.some((record) => {
      if (isEditing && record.id === currentId) return false;
      return (
        String(record.staffId).trim().toLowerCase() ===
          String(form.staffId).trim().toLowerCase() &&
        record.date === form.date
      );
    });

    if (isDuplicate) {
      errors.staffId = `Attendance for ${form.staffName} on ${form.date} has already been recorded.`;
    }
  }

  if (form.status === 'Present' || form.status === 'Late' || form.status === 'Half Day') {
    if (!form.checkIn?.trim()) {
      errors.checkIn = 'Check In time is required.';
    }
  }

  return errors;
}

export function validateAppointmentForm(form, options = {}) {
  const {
    todayISO,
    isEditing = false,
    originalDate = '',
    originalId = '',
    existingIds = [],
  } = options;
  const errors = {};

  const trimmedId = String(form.id || '').trim();
  if (!trimmedId) {
    errors.id = 'Appointment ID is required.';
  } else if (
    existingIds.some(
      (existingId) =>
        String(existingId).trim().toLowerCase() === trimmedId.toLowerCase() &&
        (!isEditing ||
          String(originalId).trim().toLowerCase() !== trimmedId.toLowerCase())
    )
  ) {
    errors.id = 'This Appointment ID already exists.';
  }

  if (!form.patientName?.trim()) {
    errors.patientName = 'Patient name is required.';
  }

  const ageNum = Number(form.age);
  if (
    form.age === '' ||
    form.age === null ||
    form.age === undefined ||
    !Number.isFinite(ageNum) ||
    ageNum < 1 ||
    ageNum > 120
  ) {
    errors.age = 'Enter a valid age (1-120).';
  }

  if (!form.gender) {
    errors.gender = 'Please select gender.';
  }

  if (!form.phone?.trim()) {
    errors.phone = 'Patient phone number is required.';
  } else if (!isValidIndianPhone(form.phone)) {
    errors.phone = 'Enter a valid 10-digit Indian phone number (e.g. +91 98765 43210).';
  }

  if (!form.doctorId?.trim() && !form.doctorName?.trim()) {
    errors.doctorId = 'Doctor selection is required.';
  }

  if (!form.date) {
    errors.date = 'Appointment date is required.';
  } else if (todayISO && form.date < todayISO && (!isEditing || form.date !== originalDate)) {
    errors.date = 'Appointment date cannot be in the past.';
  }

  if (!form.time?.trim()) errors.time = 'Appointment time is required.';

  if (!form.reason?.trim()) {
    errors.reason = 'Reason for visit is required.';
  }

  return errors;
}

export function validateSettingsForm(form) {
  const errors = {};

  if (!form.hospitalName?.trim()) errors.hospitalName = 'Hospital name is required.';
  if (!form.hospitalAddress?.trim()) errors.hospitalAddress = 'Hospital address is required.';
  if (!isValidPhone(form.contactNumber)) errors.contactNumber = 'Enter a valid contact number.';
  if (!isValidEmail(form.email)) errors.email = 'Enter a valid email address.';
  if (!form.adminName?.trim()) errors.adminName = 'Admin name is required.';

  return errors;
}

export function validatePasswordForm(form, currentStoredPassword) {
  const errors = {};

  if (!form.currentPassword) {
    errors.currentPassword = 'Current password is required.';
  } else if (form.currentPassword !== currentStoredPassword) {
    errors.currentPassword = 'Current password does not match.';
  }

  if (!form.newPassword || form.newPassword.length < 6) {
    errors.newPassword = 'New password must be at least 6 characters.';
  }

  if (form.confirmPassword !== form.newPassword) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  return errors;
}
