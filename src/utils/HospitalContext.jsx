import { useCallback, useEffect, useState } from 'react';
import { HospitalContext } from './useHospital';
import {
  INITIAL_APPOINTMENTS,
  INITIAL_ATTENDANCE,
  INITIAL_DOCTORS,
  INITIAL_PATIENTS,
  INITIAL_SETTINGS,
  INITIAL_STAFF,
  STORAGE_KEYS,
  loadFromStorage,
  saveToStorage,
} from './storage';

export function HospitalProvider({ children }) {
  const [doctors, setDoctors] = useState(() =>
    loadFromStorage(STORAGE_KEYS.DOCTORS, INITIAL_DOCTORS)
  );
  const [staff, setStaff] = useState(() =>
    loadFromStorage(STORAGE_KEYS.STAFF, INITIAL_STAFF)
  );
  const [patients, setPatients] = useState(() =>
    loadFromStorage(STORAGE_KEYS.PATIENTS, INITIAL_PATIENTS)
  );
  const [appointments, setAppointments] = useState(() =>
    loadFromStorage(STORAGE_KEYS.APPOINTMENTS, INITIAL_APPOINTMENTS)
  );
  const [attendance, setAttendance] = useState(() =>
    loadFromStorage(STORAGE_KEYS.ATTENDANCE, INITIAL_ATTENDANCE)
  );
  const [settings, setSettings] = useState(() =>
    loadFromStorage(STORAGE_KEYS.SETTINGS, INITIAL_SETTINGS)
  );
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.DOCTORS, doctors);
  }, [doctors]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.STAFF, staff);
  }, [staff]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.PATIENTS, patients);
  }, [patients]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.APPOINTMENTS, appointments);
  }, [appointments]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.ATTENDANCE, attendance);
  }, [attendance]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.SETTINGS, settings);
  }, [settings]);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback((message, type = 'success', title) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const resolvedTitle =
      title || (type === 'error' ? 'Error' : type === 'info' ? 'Notice' : 'Success');

    setToasts((prev) => [...prev, { id, message, type, title: resolvedTitle }]);

    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3600);
  }, []);

  return (
    <HospitalContext.Provider
      value={{
        doctors,
        setDoctors,
        staff,
        setStaff,
        patients,
        setPatients,
        appointments,
        setAppointments,
        attendance,
        setAttendance,
        settings,
        setSettings,
        toasts,
        showToast,
        dismissToast,
      }}
    >
      {children}
    </HospitalContext.Provider>
  );
}
