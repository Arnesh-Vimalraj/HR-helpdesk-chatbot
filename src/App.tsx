import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider, useAppState } from './context/AppContext';
import StaffHome from './pages/staff/StaffHome';
import AiChatbot from './pages/staff/AiChatbot';
import HrInformationCenter from './pages/staff/HrInformationCenter';
import LeavePolicies from './pages/staff/LeavePolicies';
import EmployeeGrievanceSupport from './pages/staff/EmployeeGrievanceSupport';
import WorkingHoursAndHolidays from './pages/staff/WorkingHoursAndHolidays';
import EmployeeBenefits from './pages/staff/EmployeeBenefits';
import FaqCenter from './pages/staff/FaqCenter';
import PayrollInformation from './pages/staff/PayrollInformation';
import AdminLogin from './pages/admin/AdminLogin';
import AdminDashboard from './pages/admin/AdminDashboard';
import DocumentManagement from './pages/admin/DocumentManagement';
import AddEditDocument from './pages/admin/AddEditDocument';
import FaqManagement from './pages/admin/FaqManagement';
import AddEditFaq from './pages/admin/AddEditFaq';
import ChatbotAnalytics from './pages/admin/ChatbotAnalytics';
import AdminSettings from './pages/admin/AdminSettings';

function RequireAdmin({ children }: { children: React.ReactNode }) {
  const { isAdminAuthenticated } = useAppState();
  if (!isAdminAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }
  return <>{children}</>;
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          {/* Staff Portal */}
          <Route path="/" element={<StaffHome />} />
          <Route path="/ai-chatbot" element={<AiChatbot />} />
          <Route path="/hr-information" element={<HrInformationCenter />} />
          <Route path="/leave-policies" element={<LeavePolicies />} />
          <Route
            path="/complaint-support"
            element={<EmployeeGrievanceSupport />}
          />
          <Route
            path="/working-hours-holidays"
            element={<WorkingHoursAndHolidays />}
          />
          <Route path="/employee-benefits" element={<EmployeeBenefits />} />
          <Route path="/faqs" element={<FaqCenter />} />
          <Route path="/payroll" element={<PayrollInformation />} />
          <Route
            path="/payroll-information"
            element={<Navigate to="/payroll" replace />}
          />

          {/* Admin Portal */}
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route
            path="/admin/dashboard"
            element={
              <RequireAdmin>
                <AdminDashboard />
              </RequireAdmin>
            }
          />
          <Route
            path="/admin/documents"
            element={
              <RequireAdmin>
                <DocumentManagement />
              </RequireAdmin>
            }
          />
          <Route
            path="/admin/documents/new"
            element={
              <RequireAdmin>
                <AddEditDocument />
              </RequireAdmin>
            }
          />
          <Route
            path="/admin/documents/edit/:id"
            element={
              <RequireAdmin>
                <AddEditDocument />
              </RequireAdmin>
            }
          />
          <Route
            path="/admin/faqs"
            element={
              <RequireAdmin>
                <FaqManagement />
              </RequireAdmin>
            }
          />
          <Route
            path="/admin/faqs/new"
            element={
              <RequireAdmin>
                <AddEditFaq />
              </RequireAdmin>
            }
          />
          <Route
            path="/admin/faqs/edit/:id"
            element={
              <RequireAdmin>
                <AddEditFaq />
              </RequireAdmin>
            }
          />
          <Route
            path="/admin/analytics"
            element={
              <RequireAdmin>
                <ChatbotAnalytics />
              </RequireAdmin>
            }
          />
          <Route
            path="/admin/settings"
            element={
              <RequireAdmin>
                <AdminSettings />
              </RequireAdmin>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}
