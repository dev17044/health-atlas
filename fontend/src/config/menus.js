import {
  LayoutDashboard, FileText, Stethoscope, Users, QrCode, User,
  Search, Upload, FolderOpen, ShieldCheck,
} from 'lucide-react';

export const menus = {
  patient: [
    { to: '/patient', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/patient/records', label: 'Records', icon: FileText },
    { to: '/patient/doctors', label: 'Doctors', icon: Stethoscope },
    { to: '/patient/family', label: 'Family', icon: Users },
    { to: '/patient/qr', label: 'My QR', icon: QrCode },
    { to: '/patient/profile', label: 'Profile', icon: User },
  ],
  doctor: [
    { to: '/doctor', label: 'Patients', icon: Users, end: true },
    { to: '/doctor/find', label: 'Find patient', icon: Search },
  ],
  lab: [
    { to: '/lab', label: 'Upload', icon: Upload, end: true },
    { to: '/lab/uploads', label: 'My uploads', icon: FolderOpen },
  ],
  admin: [
    { to: '/admin', label: 'Approvals', icon: ShieldCheck, end: true },
  ],
};
