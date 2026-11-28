import { useState } from 'react';
import { Building2, CheckCircle2, KeyRound, Save, UserCog } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import {
  FormInput,
  FormTextarea,
  ImageUploadField,
} from '../components/FormInput';
import { useHospital } from '../utils/useHospital';
import {
  validatePasswordForm,
  validateSettingsForm,
} from '../utils/validation';
import '../styles/pages.css';

export default function Settings() {
  const { settings, setSettings, showToast } = useHospital();

  const [hospitalForm, setHospitalForm] = useState({
    hospitalName: settings.hospitalName,
    hospitalLogo: settings.hospitalLogo,
    hospitalAddress: settings.hospitalAddress,
    contactNumber: settings.contactNumber,
    email: settings.email,
    adminName: settings.adminName,
    adminRole: settings.adminRole,
    adminProfileImage: settings.adminProfileImage,
  });

  const [formErrors, setFormErrors] = useState({});
  const [profileAlert, setProfileAlert] = useState(null);

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [passwordErrors, setPasswordErrors] = useState({});
  const [passwordAlert, setPasswordAlert] = useState(null);

  const handleHospitalChange = (event) => {
    const { name, value } = event.target;
    setHospitalForm((prev) => ({ ...prev, [name]: value }));
    if (formErrors[name]) {
      setFormErrors((prev) => ({ ...prev, [name]: '' }));
    }
    setProfileAlert(null);
  };

  const handleSaveHospitalAndAdmin = (event) => {
    event.preventDefault();
    const errors = validateSettingsForm(hospitalForm);
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      setProfileAlert({
        type: 'error',
        message: 'Please resolve the highlighted validation errors before saving.',
      });
      showToast('Settings contain invalid fields.', 'error');
      return;
    }

    setSettings((prev) => ({
      ...prev,
      ...hospitalForm,
      hospitalName: hospitalForm.hospitalName.trim(),
      hospitalAddress: hospitalForm.hospitalAddress.trim(),
      contactNumber: hospitalForm.contactNumber.trim(),
      email: hospitalForm.email.trim(),
      adminName: hospitalForm.adminName.trim(),
      adminRole: hospitalForm.adminRole.trim() || 'Hospital Administrator',
    }));

    setProfileAlert({
      type: 'success',
      message: 'Hospital details and administrator profile updated.',
    });
    showToast('Hospital & admin settings saved.', 'success');
  };

  const handlePasswordChange = (event) => {
    const { name, value } = event.target;
    setPasswordForm((prev) => ({ ...prev, [name]: value }));
    if (passwordErrors[name]) {
      setPasswordErrors((prev) => ({ ...prev, [name]: '' }));
    }
    setPasswordAlert(null);
  };

  const handlePasswordSubmit = (event) => {
    event.preventDefault();
    const errors = validatePasswordForm(passwordForm, settings.adminPassword);
    if (Object.keys(errors).length > 0) {
      setPasswordErrors(errors);
      setPasswordAlert({
        type: 'error',
        message: 'Unable to update password. Please verify the inputs below.',
      });
      showToast('Password validation failed.', 'error');
      return;
    }

    setSettings((prev) => ({
      ...prev,
      adminPassword: passwordForm.newPassword,
    }));

    setPasswordForm({
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    });
    setPasswordErrors({});
    setPasswordAlert({
      type: 'success',
      message: 'Admin password changed successfully.',
    });
    showToast('Admin password updated successfully.', 'success');
  };

  return (
    <div className="page-container">
      <PageHeader
        title="Hospital Settings"
        subtitle="Configure hospital identity, contact details, admin profile, and password."
      />

      <div className="settings-grid">
        {/* Hospital Configuration Card */}
        <form className="card" onSubmit={handleSaveHospitalAndAdmin} noValidate>
          <div className="card-header">
            <div>
              <h2 className="card-title">
                <Building2 size={18} />
                <span>Hospital Information</span>
              </h2>
              <p className="card-subtitle">
                Updates appear immediately in the sidebar and portal header
              </p>
            </div>
          </div>

          <div className="card-body">
            {profileAlert && (
              <div className={`inline-alert ${profileAlert.type}`}>
                <CheckCircle2 size={16} />
                <span>{profileAlert.message}</span>
              </div>
            )}

            <div className="form-grid">
              <FormInput
                label="Hospital Name"
                name="hospitalName"
                value={hospitalForm.hospitalName}
                onChange={handleHospitalChange}
                placeholder="Enter hospital name"
                required
                fullWidth
                error={formErrors.hospitalName}
              />

              <ImageUploadField
                label="Hospital Logo"
                name="hospitalLogo"
                value={hospitalForm.hospitalLogo}
                fallbackText={hospitalForm.hospitalName}
                onChangeUrl={handleHospitalChange}
                onUploadDataUrl={(dataUrl) =>
                  setHospitalForm((prev) => ({ ...prev, hospitalLogo: dataUrl }))
                }
              />

              <FormTextarea
                label="Hospital Address"
                name="hospitalAddress"
                value={hospitalForm.hospitalAddress}
                onChange={handleHospitalChange}
                placeholder="Street, City, State, ZIP"
                required
                error={formErrors.hospitalAddress}
              />

              <FormInput
                label="Contact Number"
                name="contactNumber"
                value={hospitalForm.contactNumber}
                onChange={handleHospitalChange}
                placeholder="+1 (555) 400-8200"
                required
                error={formErrors.contactNumber}
              />

              <FormInput
                label="Hospital Email"
                name="email"
                type="email"
                value={hospitalForm.email}
                onChange={handleHospitalChange}
                placeholder="admin@hospital.org"
                required
                error={formErrors.email}
              />
            </div>

            <div className="settings-card-footer">
              <button type="submit" className="btn btn-primary">
                <Save size={16} />
                <span>Save Hospital Settings</span>
              </button>
            </div>
          </div>
        </form>

        {/* Admin Profile & Password Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <form className="card" onSubmit={handleSaveHospitalAndAdmin} noValidate>
            <div className="card-header">
              <div>
                <h2 className="card-title">
                  <UserCog size={18} />
                  <span>Admin Profile</span>
                </h2>
                <p className="card-subtitle">Manage administrator display profile</p>
              </div>
            </div>

            <div className="card-body">
              <div className="form-grid">
                <ImageUploadField
                  label="Admin Profile Photo"
                  name="adminProfileImage"
                  value={hospitalForm.adminProfileImage}
                  fallbackText={hospitalForm.adminName}
                  onChangeUrl={handleHospitalChange}
                  onUploadDataUrl={(dataUrl) =>
                    setHospitalForm((prev) => ({
                      ...prev,
                      adminProfileImage: dataUrl,
                    }))
                  }
                />

                <FormInput
                  label="Admin Name"
                  name="adminName"
                  value={hospitalForm.adminName}
                  onChange={handleHospitalChange}
                  placeholder="Enter administrator name"
                  required
                  error={formErrors.adminName}
                />

                <FormInput
                  label="Admin Role / Title"
                  name="adminRole"
                  value={hospitalForm.adminRole}
                  onChange={handleHospitalChange}
                  placeholder="Chief Hospital Administrator"
                />
              </div>

              <div className="settings-card-footer">
                <button type="submit" className="btn btn-primary">
                  <Save size={16} />
                  <span>Update Admin Profile</span>
                </button>
              </div>
            </div>
          </form>

          <form className="card" onSubmit={handlePasswordSubmit} noValidate>
            <div className="card-header">
              <div>
                <h2 className="card-title">
                  <KeyRound size={18} />
                  <span>Change Password</span>
                </h2>
                <p className="card-subtitle">
                  Demo current password: <code>{settings.adminPassword}</code>
                </p>
              </div>
            </div>

            <div className="card-body">
              {passwordAlert && (
                <div className={`inline-alert ${passwordAlert.type}`}>
                  <CheckCircle2 size={16} />
                  <span>{passwordAlert.message}</span>
                </div>
              )}

              <div className="form-grid">
                <FormInput
                  label="Current Password"
                  name="currentPassword"
                  type="password"
                  value={passwordForm.currentPassword}
                  onChange={handlePasswordChange}
                  placeholder="Enter current password"
                  required
                  fullWidth
                  error={passwordErrors.currentPassword}
                />
                <FormInput
                  label="New Password"
                  name="newPassword"
                  type="password"
                  value={passwordForm.newPassword}
                  onChange={handlePasswordChange}
                  placeholder="Minimum 6 characters"
                  required
                  error={passwordErrors.newPassword}
                />
                <FormInput
                  label="Confirm Password"
                  name="confirmPassword"
                  type="password"
                  value={passwordForm.confirmPassword}
                  onChange={handlePasswordChange}
                  placeholder="Re-enter new password"
                  required
                  error={passwordErrors.confirmPassword}
                />
              </div>

              <div className="settings-card-footer">
                <button type="submit" className="btn btn-primary">
                  <KeyRound size={16} />
                  <span>Change Password</span>
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
