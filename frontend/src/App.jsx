import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useParams } from 'react-router-dom';

// Wrapper that forces EvaluationPage to fully remount when the script/barcode changes
function KeyedEvaluationPage() {
  const { scriptId, subjectId } = useParams();
  return <EvaluationPage key={scriptId || subjectId || 'default'} />;
}

// Shared Pages & Components
import RoleSelectionPage from './shared/pages/RoleSelectionPage';
import Home from './shared/pages/Home';
import DashboardLayout from './shared/layouts/DashboardLayout';
import InstitutionLoginPage from './shared/pages/InstitutionLoginPage';
import InstitutionDashboardPage from './shared/pages/InstitutionDashboardPage';
import SuperAdminLoginPage from './shared/pages/SuperAdminLoginPage';
import SuperAdminDashboardPage from './shared/pages/SuperAdminDashboardPage';

// Admin Module Pages
import AdminLoginPage from './admin/pages/AdminLoginPage';
import AdminDashboard from './admin/pages/AdminDashboard';
import AdminProfile from './admin/pages/AdminProfile';
import AuditLogs from './admin/pages/AuditLogs';
import CreateExaminer from './admin/pages/CreateExaminer';
import ExaminerManagement from './admin/pages/ExaminerManagement';
import RejectedScripts from './admin/pages/RejectedScripts';
import RejectedScriptReview from './admin/pages/RejectedScriptReview';
import UFMCases from './admin/pages/UFMCases';
import UFMReview from './admin/pages/UFMReview';
import CredentialManagement from './admin/pages/CredentialManagement';

// Examiner Module Pages
import ExaminerLoginPage from './examiner/pages/ExaminerLoginPage';
import ExaminerSubjectPage from './examiner/pages/ExaminerSubjectPage';
import EvaluationPage from './examiner/pages/EvaluationPage';
import InstructionPage from './examiner/pages/InstructionPage';
import BankDetails from './examiner/pages/BankDetails';
import DayWiseReport from './examiner/pages/DayWiseReport';
import EvaluatorScriptReport from './examiner/pages/EvaluatorScriptReport';
import MainAssessment from './examiner/pages/MainAssessment';
import ExaminerRejectedScripts from './examiner/pages/ExaminerRejectedScripts';
import ExaminerRejectedQueue from './examiner/pages/RejectedQueue';

// Uploader Module Pages
import UploaderLoginPage from './uploader/pages/UploaderLoginPage';
import UploaderDashboardPage from './uploader/pages/UploaderDashboardPage';
import UploadedCopies from './uploader/pages/UploadedCopies';
import PreviewPage from './uploader/pages/PreviewPage';
import RejectedQueue from './uploader/pages/RejectedQueue';

import AdminProtectedRoute from './admin/components/AdminProtectedRoute';
import PortalProtectedRoute from './shared/components/PortalProtectedRoute';

const SUPER_ADMIN_TOKEN_KEYS = ['super_admin_token'];
const INSTITUTION_TOKEN_KEYS = ['institution_token'];
const EXAMINER_TOKEN_KEYS = ['examinerToken', 'examiner_token'];
const UPLOADER_TOKEN_KEYS = ['uploader_token', 'uploaderToken'];

import './App.css';

function App() {
  return (
    <Router>
      <Routes>

        {/* ================= PUBLIC & ROLE SELECTOR ROUTES ================= */}
        <Route path="/" element={<RoleSelectionPage />} />
        <Route path="/home" element={<Home />} />
        <Route path="/super-admin/login" element={<SuperAdminLoginPage />} />
        <Route path="/institution/login" element={<InstitutionLoginPage />} />

        <Route
          element={
            <PortalProtectedRoute
              tokenKeys={SUPER_ADMIN_TOKEN_KEYS}
              redirectTo="/super-admin/login"
            />
          }
        >
          <Route path="/super-admin/dashboard" element={<SuperAdminDashboardPage />} />
        </Route>

        <Route
          element={
            <PortalProtectedRoute
              tokenKeys={INSTITUTION_TOKEN_KEYS}
              redirectTo="/institution/login"
            />
          }
        >
          <Route path="/institution/dashboard" element={<InstitutionDashboardPage />} />
        </Route>


        {/* ================= PUBLIC ADMIN ROUTES ================= */}
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route path="/admin-login" element={<AdminLoginPage />} />


        {/* ================= PROTECTED ADMIN ROUTES ================= */}
        <Route element={<AdminProtectedRoute />}>
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/profile" element={<AdminProfile />} />
          <Route path="/admin/audit-logs" element={<AuditLogs />} />
          <Route path="/admin/create-examiner" element={<CreateExaminer />} />
          <Route path="/admin/examiners" element={<ExaminerManagement />} />

          <Route path="/admin/rejected-review" element={<RejectedScriptReview />} />
          <Route path="/admin/rejected-review/:rejectionId" element={<RejectedScriptReview />} />
          <Route path="/admin/ufm-cases" element={<UFMCases />} />
          <Route path="/admin/ufm-review" element={<UFMReview />} />
          <Route path="/admin/ufm-review/:ufmId" element={<UFMReview />} />
          <Route path="/admin/credentials" element={<CredentialManagement />} />
          <Route path="/admin/credential-management" element={<CredentialManagement />} />
          <Route path="/admin/rejected-scripts" element={<RejectedScripts />} />
        </Route>


        {/* ================= EXAMINER ROUTES WITH DASHBOARD LAYOUT ================= */}
        <Route element={<DashboardLayout />}>

          <Route
            path="/examiner/dashboard"
            element={<ExaminerSubjectPage />}
          />

          <Route
            path="/examiner/subjects"
            element={<ExaminerSubjectPage />}
          />

          <Route
            path="/examiner/instructions"
            element={<InstructionPage />}
          />

          <Route
            path="/examiner/bank-details"
            element={<BankDetails />}
          />

          <Route
            path="/examiner/day-wise-report"
            element={<DayWiseReport />}
          />

          <Route
            path="/examiner/evaluator-report"
            element={<EvaluatorScriptReport />}
          />

          <Route
            path="/examiner/assessment"
            element={<MainAssessment />}
          />

          <Route
            path="/examiner/rejected-scripts"
            element={<ExaminerRejectedScripts />}
          />

          <Route
            path="/examiner/rejected-queue"
            element={<ExaminerRejectedQueue />}
          />


          {/* Legacy Examiner Route Aliases */}

          <Route
            path="/instruction"
            element={<InstructionPage />}
          />

          <Route
            path="/bank-details"
            element={<BankDetails />}
          />

          <Route
            path="/subject-assignment"
            element={<ExaminerSubjectPage />}
          />

          <Route
            path="/main-assessment"
            element={<MainAssessment />}
          />

          <Route
            path="/day-report"
            element={<DayWiseReport />}
          />

          <Route
            path="/script-report"
            element={<EvaluatorScriptReport />}
          />

        </Route>


        {/* ================= STANDALONE EXAMINER PAGES ================= */}

        <Route
          path="/examiner/login"
          element={<ExaminerLoginPage />}
        />

        <Route
          path="/login"
          element={<ExaminerLoginPage />}
        />

        <Route
          element={
            <PortalProtectedRoute
              tokenKeys={EXAMINER_TOKEN_KEYS}
              redirectTo="/examiner/login"
            />
          }
        >
          <Route
            path="/examiner/evaluation"
            element={<EvaluationPage />}
          />

          <Route
            path="/examiner/evaluation/:scriptId"
            element={<KeyedEvaluationPage />}
          />

          <Route
            path="/evaluation/:subjectId"
            element={<KeyedEvaluationPage />}
          />

          <Route
            path="/rejected-queue"
            element={<ExaminerRejectedQueue />}
          />
        </Route>


        {/* ================= UPLOADER ROUTES ================= */}

        <Route
          path="/uploader/login"
          element={<UploaderLoginPage />}
        />

        <Route
          path="/uploader-login"
          element={<UploaderLoginPage />}
        />

        <Route
          element={
            <PortalProtectedRoute
              tokenKeys={UPLOADER_TOKEN_KEYS}
              redirectTo="/uploader/login"
            />
          }
        >
          <Route
            path="/uploader/dashboard"
            element={<UploaderDashboardPage />}
          />

          <Route
            path="/uploader/uploads"
            element={<UploadedCopies />}
          />

          <Route
            path="/uploader/uploaded-copies"
            element={<UploadedCopies />}
          />

          <Route
            path="/uploader/preview"
            element={<PreviewPage />}
          />

          <Route
            path="/uploader/preview/:docId"
            element={<PreviewPage />}
          />

          <Route
            path="/uploader/rejected-queue"
            element={<RejectedQueue />}
          />
        </Route>


        {/* ================= FALLBACK ================= */}

        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />

      </Routes>
    </Router>
  );
}

export default App;