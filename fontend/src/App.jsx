import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { homeFor } from './utils/helpers';
import ProtectedRoute from './components/ProtectedRoute';
import Spinner from './components/Spinner';

import AuthPage from './pages/AuthPage';
import EmergencyPage from './pages/EmergencyPage';

import PatientOverview from './pages/patient/Overview';
import PatientRecords from './pages/patient/Records';
import PatientDoctors from './pages/patient/Doctors';
import PatientFamily from './pages/patient/Family';
import PatientQR from './pages/patient/MyQR';
import PatientProfile from './pages/patient/Profile';

import DoctorPatients from './pages/doctor/Patients';
import DoctorFind from './pages/doctor/FindPatient';
import DoctorPatientView from './pages/doctor/PatientView';
import DoctorRequestAccess from './pages/doctor/RequestAccess';

import LabUpload from './pages/lab/Upload';
import LabUploads from './pages/lab/MyUploads';

import AdminApprovals from './pages/admin/Approvals';

function RedirectHome() {
  const { user, loading } = useAuth();
  if (loading) return <Spinner />;
  return <Navigate to={user ? homeFor(user.role) : '/login'} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<RedirectHome />} />
      <Route path="/login" element={<AuthPage />} />
      <Route path="/emergency/:token" element={<EmergencyPage />} />

      <Route path="/patient" element={<ProtectedRoute role="patient" />}>
        <Route index element={<PatientOverview />} />
        <Route path="records" element={<PatientRecords />} />
        <Route path="doctors" element={<PatientDoctors />} />
        <Route path="family" element={<PatientFamily />} />
        <Route path="qr" element={<PatientQR />} />
        <Route path="profile" element={<PatientProfile />} />
      </Route>

      <Route path="/doctor" element={<ProtectedRoute role="doctor" />}>
        <Route index element={<DoctorPatients />} />
        <Route path="find" element={<DoctorFind />} />
        <Route path="patient/:patientId" element={<DoctorPatientView />} />
        <Route path="request/:patientId" element={<DoctorRequestAccess />} />
      </Route>

      <Route path="/lab" element={<ProtectedRoute role="lab" />}>
        <Route index element={<LabUpload />} />
        <Route path="uploads" element={<LabUploads />} />
      </Route>

      <Route path="/admin" element={<ProtectedRoute role="admin" />}>
        <Route index element={<AdminApprovals />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
