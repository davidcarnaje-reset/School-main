import React, { lazy, Suspense } from 'react';
// React Required Libraries
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

// Account Auth
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/routing/ProtectedRoute';
import PublicRoute from './components/routing/PublicRoute';
const SetupPassword = lazy(() => import('./pages/auth/SetupPassword')); 
const ForgotPassword = lazy(() => import('./pages/auth/ForgotPassword')); 
const ResetPassword = lazy(() => import('./pages/auth/ResetPassword'));

// ==========================================
// REGISTRAR PAGES
// ==========================================
const RegistrarDashboard = lazy(() => import('./pages/registrar/RegistrarDashboard'));
const StudentManagement = lazy(() => import('./pages/registrar/StudentManagement'));
const EnrollmentModule = lazy(() => import('./pages/registrar/EnrollmentModule'));   
const TeacherAssignments = lazy(() => import('./pages/registrar/ClassAssignments'));
const StudentRequests = lazy(() => import('./pages/registrar/StudentRequests'));
const AcademicPrograms = lazy(() => import('./pages/registrar/AcademicPrograms'));
const ScholarshipApplications = lazy(() => import('./pages/registrar/ScholarshipApplications'));
const RegistrarSubjects = lazy(() => import('./pages/registrar/RegistrarSubjects'));
const SectionManagement = lazy(() => import('./pages/registrar/SectionManagement'));
const StudentGradesView = lazy(() => import('./pages/registrar/StudentGradesView'));
const RegistrarSetup = lazy(() => import('./pages/registrar/RegistrarSetup'));
const DepEdReportsModule = lazy(() => import('./pages/registrar/DepEdReportsModule'));

// ==========================================
// STUDENT PAGES
// ==========================================
const StudentDashboard = lazy(() => import('./pages/student/StudentDashboard'));
const StudentAccounting = lazy(() => import('./pages/student/StudentAccounting'));
const StudentLms = lazy(() => import('./pages/student/StudentLms'));
const StudentScholarship = lazy(() => import('./pages/student/StudentScholarship'));
const StudentGuidance = lazy(() => import('./pages/student/StudentGuidance'));
const StudentHealth = lazy(() => import('./pages/student/StudentHealth'));

// ==========================================
// LMS PAGES (BAGO)
// ==========================================
const LmsDashboard = lazy(() => import('./pages/lms/LmsDashboard'));
const StudentGrades = lazy(() => import('./pages/student/StudentGrades'));
const LmsSchedule = lazy(() => import('./pages/lms/LmsSchedule'));
const LmsCourses = lazy(() => import('./pages/lms/LmsCourses'));
const LmsSingleSubject = lazy(() => import('./pages/lms/LmsSingleSubject'));
const LmsProfile = lazy(() => import('./pages/lms/LmsProfile'));
const LmsTakeExam = lazy(() => import('./pages/lms/LmsTakeExam'));
const ProfileOverview = lazy(() => import('./components/lms/ProfileOverview'));
const ProfileMessages = lazy(() => import('./components/lms/ProfileMessages'));
const ProfilePerformance = lazy(() => import('./components/lms/ProfilePerformance'));
const ProfileSettings = lazy(() => import('./components/lms/ProfileSettings'));
// ==========================================
// CASHIER PAGES
// ==========================================
const PaymentDashboard = lazy(() => import('./pages/cashier/PaymentDashboard'));
const CashierDashboard = lazy(() => import('./pages/cashier/CashierDashboard'));
const StudentBilling = lazy(() => import('./pages/cashier/StudentBilling'));
const FeeCatalog = lazy(() => import('./pages/cashier/FeeCatalog'));
const Scholarships = lazy(() => import('./pages/cashier/Scholarships'));
const CollectionReports = lazy(() => import('./pages/cashier/CollectionReports'));
const ScholarshipCatalog = lazy(() => import('./pages/cashier/ScholarshipCatalog'));
const Payroll = lazy(() => import('./pages/cashier/Payroll'));

// ==========================================
// TEACHER PAGES
// ==========================================
const TeacherDashboard = lazy(() => import('./pages/teacher/teacherdashboard'));
const TeacherNotify = lazy(() => import('./pages/teacher/TeacherNotify')); 
const TeacherProfile = lazy(() => import('./pages/teacher/TeacherProfile'));
const TeacherClasses = lazy(() => import('./pages/teacher/TeacherClasses'));
const GradeManagement = lazy(() => import('./pages/teacher/GradeManagement'));
const TeacherDTR = lazy(() => import('./pages/teacher/TeacherDTR'));
const TeacherActivities = lazy(() => import('./pages/teacher/TeacherActivities'));
const TeacherActivityGrading = lazy(() => import('./pages/teacher/TeacherActivityGrading'));
const CreateExam = lazy(() => import('./components/shared/CreateExam'));

// ==========================================
// LAYOUTS (Pansinin: Idinagdag ko rito ang LmsLayout)
// ==========================================
const AdminLayout = lazy(() => import('./layouts/AdminLayout'));
const StudentLayout = lazy(() => import('./layouts/StudentLayout'));
const TeacherLayout = lazy(() => import('./layouts/TeacherLayout'));
const LmsLayout = lazy(() => import('./layouts/LmsLayout')); // <--- ETO ANG NAWAWALA KANINA

// Pages
const LandingPage = lazy(() => import('./pages/landingpage')); 
const Login = lazy(() => import('./pages/auth/Login'));

// Admin Pages
const UserManagement = lazy(() => import('./pages/admin/UserManagement'));
const BrandingSettings = lazy(() => import('./pages/admin/BrandingSettings'));
const RoomManagement = lazy(() => import('./pages/admin/RoomManagement'));
const SchoolSetup = lazy(() => import('./pages/admin/SchoolSetup'));
const CashierLayout = lazy(() => import('./layouts/CashierLayout'));
const LandingPromotions = lazy(() => import('./pages/admin/LandingPromotions'));
const SchoolManagement = lazy(() => import('./pages/admin/SchoolManagement'));
const SchoolPermissions = lazy(() => import('./pages/admin/SchoolPermissions'));
const AdminAuditLogs = lazy(() => import('./pages/admin/AdminAuditLogs'));

// Guidance Pages
const GuidanceDashboard = lazy(() => import('./pages/guidance/GuidanceDashboard'));
const GuidanceCases = lazy(() => import('./pages/guidance/GuidanceCases'));
const GuidanceAppointments = lazy(() => import('./pages/guidance/GuidanceAppointments'));
const GuidanceTests = lazy(() => import('./pages/guidance/GuidanceTests'));
const GuidanceIncidentsPage = lazy(() => import('./pages/guidance/GuidanceIncidents'));

// Nurse Health Pages
const NurseDashboard = lazy(() => import('./pages/health/NurseDashboard'));
const StudentHealthRecords = lazy(() => import('./pages/health/StudentHealthRecords'));
const ClinicVisits = lazy(() => import('./pages/health/ClinicVisits'));
const ClinicInventory = lazy(() => import('./pages/health/ClinicInventory'));

// IT Pages
const ItDashboard = lazy(() => import('./pages/it/ItDashboard'));
const ItHelpDesk = lazy(() => import('./pages/it/ItHelpDesk'));
const ItInventory = lazy(() => import('./pages/it/ItInventory'));
const ItBorrowing = lazy(() => import('./pages/it/ItBorrowing'));
const ItMaintenance = lazy(() => import('./pages/it/ItMaintenance'));
const ItSoftware = lazy(() => import('./pages/it/ItSoftware'));
const ItNetwork = lazy(() => import('./pages/it/ItNetwork'));
const ItUserSupport = lazy(() => import('./pages/it/ItUserSupport'));
const ItAnnouncements = lazy(() => import('./pages/it/ItAnnouncements'));
const ItReports = lazy(() => import('./pages/it/ItReports'));
const ItAuditLogs = lazy(() => import('./pages/it/ItAuditLogs'));
const ItTicketMonitor = lazy(() => import('./pages/it/ItTicketMonitor'));

// HR Pages
const HrHome = lazy(() => import('./pages/hr/HrHome'));
const HrDashboard = lazy(() => import('./pages/hr/HrDashboard'));
const HrEmployees = lazy(() => import('./pages/hr/HrEmployees'));
const HrOnboarding = lazy(() => import('./pages/hr/HrOnboarding'));

// Employee Portal Page
const EmployeePortal = lazy(() => import('./pages/shared/EmployeePortal'));
const HrAttendance = lazy(() => import('./pages/hr/HrAttendance'));
const HrSchedules = lazy(() => import('./pages/hr/HrSchedules'));
const HrLeave = lazy(() => import('./pages/hr/HrLeave'));
const HrPayrollSupport = lazy(() => import('./pages/hr/HrPayrollSupport'));
const HrPerformance = lazy(() => import('./pages/hr/HrPerformance'));
const HrTraining = lazy(() => import('./pages/hr/HrTraining'));
const HrDocuments = lazy(() => import('./pages/hr/HrDocuments'));
const HrDisciplinary = lazy(() => import('./pages/hr/HrDisciplinary'));
const HrClearance = lazy(() => import('./pages/hr/HrClearance'));
const HrBenefits = lazy(() => import('./pages/hr/HrBenefits'));
const HrReports = lazy(() => import('./pages/hr/HrReports'));

// Custodian Pages
const CustodianDashboard = lazy(() => import('./pages/custodian/CustodianDashboard'));
const CustodianInventory = lazy(() => import('./pages/custodian/CustodianInventory'));
const CustodianBorrowing = lazy(() => import('./pages/custodian/CustodianBorrowing'));
const CustodianReservations = lazy(() => import('./pages/custodian/CustodianReservations'));
const CustodianMaintenance = lazy(() => import('./pages/custodian/CustodianMaintenance'));
const CustodianPreventive = lazy(() => import('./pages/custodian/CustodianPreventive'));
const CustodianInspection = lazy(() => import('./pages/custodian/CustodianInspection'));
const CustodianLostFound = lazy(() => import('./pages/custodian/CustodianLostFound'));
const CustodianSupplies = lazy(() => import('./pages/custodian/CustodianSupplies'));
const CustodianDisposal = lazy(() => import('./pages/custodian/CustodianDisposal'));
const CustodianReports = lazy(() => import('./pages/custodian/CustodianReports'));


// Placeholder Components
const AdminDashboard = () => (
  <div className="p-10">
    <h1 className="text-3xl font-bold text-blue-600 tracking-tight">Admin Dashboard</h1>
    <p className="mt-2 text-slate-600 font-medium">Welcome to the Command Center.</p>
  </div>
);

// HR Portal Placeholder Components is removed as they are fully built standalone pages now

// IT Portal Placeholder Components is removed as they are fully built standalone pages now

// School Admin Portal Placeholder Components
const SchoolAdminDashboard = () => (
  <div className="space-y-8 animate-in fade-in duration-500">
    <div className="bg-gradient-to-r from-teal-600 to-emerald-600 rounded-[2rem] p-8 text-white shadow-xl shadow-teal-100/50">
      <h1 className="text-3xl font-black tracking-tight leading-none">School Operations Panel</h1>
      <p className="mt-2 text-teal-100 font-medium text-sm">Manage utility payments, service vendor contracts, and physical school facilities.</p>
    </div>
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-xl shadow-slate-100/50 flex flex-col justify-between h-40">
        <div>
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Electricity Bill (Current Month)</p>
          <h3 className="text-2xl font-black text-slate-800 mt-1">₱18,450.00</h3>
        </div>
        <p className="text-xs text-amber-500 font-bold">Due in 5 days</p>
      </div>
      <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-xl shadow-slate-100/50 flex flex-col justify-between h-40">
        <div>
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Active Vendor Contracts</p>
          <h3 className="text-2xl font-black text-slate-800 mt-1">4 Vendors</h3>
        </div>
        <p className="text-xs text-slate-500 font-bold">All contracts active</p>
      </div>
      <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-xl shadow-slate-100/50 flex flex-col justify-between h-40">
        <div>
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Facility Repair Logs</p>
          <h3 className="text-2xl font-black text-slate-800 mt-1">1 Pending</h3>
        </div>
        <p className="text-xs text-blue-500 font-bold">Assigned to Custodian</p>
      </div>
    </div>
  </div>
);

const SchoolAdminUtilities = () => (
  <div className="bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-xl space-y-6">
    <div>
      <h2 className="text-2xl font-black text-slate-800 tracking-tight">Utility Bills & Invoices</h2>
      <p className="text-slate-400 text-sm font-medium">Record electricity, water, internet, and maintenance invoices.</p>
    </div>
    <div className="p-8 rounded-[2rem] bg-slate-50 border border-slate-200 text-center text-slate-500 font-medium text-sm">
      Wala pang natatanggap na bagong bill statement para sa linggong ito.
    </div>
  </div>
);

const SchoolAdminContracts = () => (
  <div className="bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-xl space-y-6">
    <div>
      <h2 className="text-2xl font-black text-slate-800 tracking-tight">Vendor & Third-Party Service Contracts</h2>
      <p className="text-slate-400 text-sm font-medium">Monitor partnerships with security providers, internet lines, and cleaning agencies.</p>
    </div>
    <div className="p-8 rounded-[2rem] bg-slate-50 border border-slate-200 text-center text-slate-500 font-medium text-sm">
      Lahat ng kasunduan (Contracts) ay kasalukuyang sumusunod sa itinakdang schedule.
    </div>
  </div>
);

const SchoolAdminFacilities = () => (
  <div className="bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-xl space-y-6">
    <div>
      <h2 className="text-2xl font-black text-slate-800 tracking-tight">Physical Facilities Coordination</h2>
      <p className="text-slate-400 text-sm font-medium">Assign cleaning requests, building maintenance, and classroom upgrades.</p>
    </div>
    <div className="p-8 rounded-[2rem] bg-slate-50 border border-slate-200 text-center text-slate-500 font-medium text-sm">
      Lahat ng pasilidad ng school ay ligtas at maayos.
    </div>
  </div>
);

// Custodian Portal Placeholder Components is removed as they are fully built standalone pages now

const Unauthorized = () => (
  <div className="h-screen flex flex-col items-center justify-center p-10 text-center bg-slate-50">
    <h1 className="text-6xl font-black text-slate-200 mb-4">403</h1>
    <h2 className="text-2xl font-bold text-red-600 mb-2">Unauthorized Access</h2>
    <p className="text-slate-500 mb-6">Wala kang permiso na makita ang page na ito.</p>
    <a href="/" className="bg-blue-600 text-white px-6 py-2 rounded-xl font-bold shadow-lg shadow-blue-200">Balik sa Home</a>
  </div>
);


const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center bg-slate-50">
    <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
  </div>
);

function App() {
  return (
    <AuthProvider>
      <Router>
        <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* 1. THE FRONT DOOR (Default Page) */}
          <Route path="/" element={<PublicRoute><LandingPage /></PublicRoute>} />
          
          {/* 2. AUTHENTICATION ROUTES */}
          <Route path="/login" element={<PublicRoute><Login portal="student" /></PublicRoute>} />
          <Route path="/staff/login" element={<PublicRoute><Login portal="staff" /></PublicRoute>} />
          <Route path="/portal/admin-access" element={<PublicRoute><Login portal="admin" /></PublicRoute>} />

          {/* ACCOUNT SETUP ROUTE (Public) */}
          <Route path="/setup-password" element={<PublicRoute><SetupPassword /></PublicRoute>} />
          <Route path="/forgot-password" element={<PublicRoute><ForgotPassword /></PublicRoute>} />
          <Route path="/reset-password" element={<PublicRoute><ResetPassword /></PublicRoute>} />

          <Route path="/unauthorized" element={<Unauthorized />} />
          
          {/* 3. ADMIN ROUTES */}
          <Route path="/admin" element={
            <ProtectedRoute allowedRoles={['admin', 'super_admin']}>
              <AdminLayout />
            </ProtectedRoute>
          }>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="users" element={<UserManagement />} />
            <Route path="school-setup" element={<SchoolSetup />} />
            <Route path="branding" element={<Navigate to="../school-setup" replace />} />
            <Route path="rooms" element={<Navigate to="../school-setup" replace />} />
            <Route path="promotions" element={<LandingPromotions />} />
            <Route path="schools" element={<SchoolManagement />} />
            <Route path="permissions" element={<SchoolPermissions />} />
            <Route path="audit-logs" element={<AdminAuditLogs />} />
            <Route path="helpdesk" element={<ItHelpDesk />} />
          </Route>

          {/* 4. CASHIER ROUTES */}
          <Route path="/cashier" element={
            <ProtectedRoute allowedRoles={['cashier']}>
              <CashierLayout />
            </ProtectedRoute>
          }>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<CashierDashboard />} />
            <Route path="billing" element={<StudentBilling />} />    
            <Route path="payments" element={<PaymentDashboard />} />
            <Route path="fees" element={<FeeCatalog />} />
            <Route path="scholarships" element={<Scholarships />} />  
            <Route path="scholarship-catalog" element={<ScholarshipCatalog />} />
            <Route path="reports" element={<CollectionReports />} />  
            <Route path="payroll" element={<Payroll />} />
            <Route path="helpdesk" element={<ItHelpDesk />} />
          </Route>

          {/* 5. LMS / TEACHER ROUTES */}
          <Route path="/teacher" element={
            <ProtectedRoute allowedRoles={['teacher']}>
              <TeacherLayout />
            </ProtectedRoute>
          }>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<TeacherDashboard />} />
            <Route path="announcements" element={<TeacherNotify />} />
            <Route path="classes" element={<TeacherClasses />} />
            <Route path="dtr" element={<Navigate to="/employee-portal" replace />} />
            <Route path="profile" element={<TeacherProfile />} />
            <Route path="/teacher/sections/:classId" element={<GradeManagement />} />
            <Route path="/teacher/grades/:classId" element={<GradeManagement />} />
            <Route path="activities" element={<TeacherActivities />} />
            <Route path="activities/:classId" element={<TeacherActivities />} />
            <Route path="/teacher/activities/create-exam" element={<CreateExam />} />
          <Route path="activities/:activityId/grading" element={<TeacherActivityGrading />} />
            <Route path="helpdesk" element={<ItHelpDesk />} />
          </Route>

          {/* =======================================================
              6. STUDENT PORTAL ROUTES (Lobby)
              ======================================================= */}
          <Route path="/student" element={
            <ProtectedRoute allowedRoles={['student']}>
              <StudentLayout/>
            </ProtectedRoute>
          }>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<StudentDashboard />} />
            <Route path="lms" element={<StudentLms />} />
            <Route path="accounting" element={<StudentAccounting />} />
            <Route path="scholarship" element={<StudentScholarship />} />
            <Route path="grades" element={<StudentGrades />} /> 
            <Route path="guidance" element={<StudentGuidance />} />
            <Route path="health" element={<StudentHealth />} />
          </Route>


          {/* =======================================================
              7. REGISTRAR ROUTES
              ======================================================= */}
          <Route path="/registrar" element={
            <ProtectedRoute allowedRoles={['registrar']}>
              <AdminLayout />
            </ProtectedRoute>
          }>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<RegistrarDashboard />} />
            <Route path="students" element={<StudentManagement />} />
            <Route path="requests" element={<StudentRequests />} />
            <Route path="enrollment" element={<EnrollmentModule />} />
            <Route path="programs" element={<AcademicPrograms />} />
            <Route path="assignments" element={<TeacherAssignments />} />
            <Route path="scholarships" element={<ScholarshipApplications />} />
            <Route path="subjects" element={<RegistrarSubjects />} />
            <Route path="sections" element={<SectionManagement />} />
            <Route path="grades" element={<StudentGradesView />} />
            <Route path="deped-reports" element={<DepEdReportsModule />} />
            <Route path="setup" element={<RegistrarSetup />} />
            <Route path="helpdesk" element={<ItHelpDesk />} />
          </Route>

          {/* =======================================================
              7.5. HR ROUTES
              ======================================================= */}
          <Route path="/hr" element={
            <ProtectedRoute allowedRoles={['hr']}>
              <AdminLayout />
            </ProtectedRoute>
          }>
            <Route index element={<Navigate to="home" replace />} />
            <Route path="home" element={<HrHome />} />
            <Route path="dashboard" element={<HrDashboard />} />
            <Route path="employees" element={<HrEmployees />} />
            <Route path="onboarding" element={<HrOnboarding />} />
            <Route path="attendance" element={<HrAttendance />} />
            <Route path="schedules" element={<HrSchedules />} />
            <Route path="leave" element={<HrLeave />} />
            <Route path="payroll-support" element={<HrPayrollSupport />} />
            <Route path="performance" element={<HrPerformance />} />
            <Route path="training" element={<HrTraining />} />
            <Route path="documents" element={<HrDocuments />} />
            <Route path="disciplinary" element={<HrDisciplinary />} />
            <Route path="clearance" element={<HrClearance />} />
            <Route path="benefits" element={<HrBenefits />} />
            <Route path="reports" element={<HrReports />} />
            <Route path="helpdesk" element={<ItHelpDesk />} />
          </Route>

          {/* =======================================================
              7.6. IT PORTAL ROUTES
              ======================================================= */}
          <Route path="/it" element={
            <ProtectedRoute allowedRoles={['it']}>
              <AdminLayout />
            </ProtectedRoute>
          }>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<ItDashboard />} />
            <Route path="monitor" element={<ItTicketMonitor />} />
            <Route path="helpdesk" element={<ItHelpDesk mode="manage" />} />
            <Route path="my-tickets" element={<ItHelpDesk mode="submit" />} />
            <Route path="inventory" element={<ItInventory />} />
            <Route path="borrowing" element={<ItBorrowing />} />
            <Route path="maintenance" element={<ItMaintenance />} />
            <Route path="software" element={<ItSoftware />} />
            <Route path="network" element={<ItNetwork />} />
            <Route path="support" element={<ItUserSupport />} />
            <Route path="announcements" element={<ItAnnouncements />} />
            <Route path="reports" element={<ItReports />} />
            <Route path="audits" element={<ItAuditLogs />} />
          </Route>

          {/* =======================================================
              7.7. SCHOOL ADMIN OPERATIONS ROUTES
              ======================================================= */}
          <Route path="/school-admin" element={
            <ProtectedRoute allowedRoles={['school_admin']}>
              <AdminLayout />
            </ProtectedRoute>
          }>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<SchoolAdminDashboard />} />
            <Route path="utilities" element={<SchoolAdminUtilities />} />
            <Route path="contracts" element={<SchoolAdminContracts />} />
            <Route path="facilities" element={<SchoolAdminFacilities />} />
            <Route path="helpdesk" element={<ItHelpDesk />} />
          </Route>

          {/* =======================================================
              7.8. CUSTODIAN OPERATIONS ROUTES
              ======================================================= */}
          <Route path="/custodian" element={
            <ProtectedRoute allowedRoles={['custodian']}>
              <AdminLayout />
            </ProtectedRoute>
          }>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<CustodianDashboard />} />
            <Route path="inventory" element={<CustodianInventory />} />
            <Route path="borrowing" element={<CustodianBorrowing />} />
            <Route path="reservations" element={<CustodianReservations />} />
            <Route path="maintenance" element={<CustodianMaintenance />} />
            <Route path="preventive" element={<CustodianPreventive />} />
            <Route path="inspection" element={<CustodianInspection />} />
            <Route path="lost-found" element={<CustodianLostFound />} />
            <Route path="supplies" element={<CustodianSupplies />} />
            <Route path="disposal" element={<CustodianDisposal />} />
            <Route path="reports" element={<CustodianReports />} />
            <Route path="helpdesk" element={<ItHelpDesk />} />
          </Route>

          {/* =======================================================
              7.9. GUIDANCE PORTAL ROUTES
              ======================================================= */}
          <Route path="/guidance" element={
            <ProtectedRoute allowedRoles={['guidance']}>
              <AdminLayout />
            </ProtectedRoute>
          }>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<GuidanceDashboard />} />
            <Route path="cases" element={<GuidanceCases />} />
            <Route path="appointments" element={<GuidanceAppointments />} />
            <Route path="tests" element={<GuidanceTests />} />
            <Route path="incidents" element={<GuidanceIncidentsPage />} />
            <Route path="helpdesk" element={<ItHelpDesk />} />
          </Route>

          {/* =======================================================
              7.10. SCHOOL NURSE / HEALTH PORTAL ROUTES
              ======================================================= */}
          <Route path="/nurse" element={
            <ProtectedRoute allowedRoles={['nurse']}>
              <AdminLayout />
            </ProtectedRoute>
          }>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<NurseDashboard />} />
            <Route path="records" element={<StudentHealthRecords />} />
            <Route path="visits" element={<ClinicVisits />} />
            <Route path="inventory" element={<ClinicInventory />} />
            <Route path="helpdesk" element={<ItHelpDesk />} />
          </Route>

          {/* =======================================================
              8. DIGITAL CLASSROOM (LMS) ROUTES
          ======================================================= */}
          <Route path="/lms" element={
            <ProtectedRoute allowedRoles={['student']}>
              <LmsLayout />
            </ProtectedRoute>
          }>
            <Route path="dashboard" element={<LmsDashboard />} />
            <Route path="calendar" element={<LmsSchedule />} />
            <Route path="courses" element={<LmsCourses />} />
            <Route path="course/:id" element={<LmsSingleSubject />} />

            {/* ARCHITECT FIX: Isang 'profile' route lang dapat na may children inside */}
            <Route path="profile" element={<LmsProfile />}>
              <Route index element={<ProfileOverview />} /> 
              <Route path="overview" element={<ProfileOverview />} />
              <Route path="messages" element={<ProfileMessages />} />
              {/* Dito mo na rin pwedeng idagdag yung iba pang tabs sa susunod */}
              <Route path="performance" element={<ProfilePerformance />} />
              <Route path="settings" element={<ProfileSettings />} />
            </Route>
          </Route>

          {/* 9. LMS Exam Route */}
          <Route path="/lms/exam/:activityId" element={
            <ProtectedRoute allowedRoles={['student']}>
              <LmsTakeExam />
            </ProtectedRoute>
          } />

          {/* Employee Payroll & Self-Service Portal (Access blocked for students) */}
          <Route path="/employee-portal" element={
            <ProtectedRoute allowedRoles={['admin', 'super_admin', 'registrar', 'hr', 'it', 'school_admin', 'custodian', 'guidance', 'nurse', 'teacher', 'cashier']}>
              <EmployeePortal />
            </ProtectedRoute>
          } />

          {/* 10. FALLBACK */}
          <Route path="*" element={<Navigate to="/" replace />} />
          
        </Routes>
        </Suspense>
      </Router>
    </AuthProvider>
  );
}

export default App;