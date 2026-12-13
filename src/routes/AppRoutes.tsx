import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import MainLayout from '../components/layout/MainLayout';
import Login from '../Pages/Login';
import Dashboard from '../Pages/Lead_Flow/Dashboard';
import Leads from '../Pages/Lead_Flow/Leads';
import Pipeline from '../Pages/Lead_Flow/Pipeline';
import Analytics from '../Pages/Lead_Flow/Analytics';
import FollowUps from '../Pages/Lead_Flow/FollowUps';
import Team from '../Pages/Lead_Flow/Team';

// Billing module pages
import BillingDashboard from '../Pages/Bill_Flow/BillingDashboard';
import RevenueReports from '../Pages/Bill_Flow/RevenueReports';
import ProjectionLog from '../Pages/Bill_Flow/ProjectionLog';
import BillLog from '../Pages/Bill_Flow/BillLog';
import BuildInvoice from '../Pages/Bill_Flow/BuildInvoice';
import ViewInvoice from '../Pages/Bill_Flow/ViewInvoice';
import InvoicePrintPreview from '../Pages/Bill_Flow/InvoicePrintPreview';

// Fluid Stack module pages
import WebAppDashboard from '../Pages/Fluid_Stack/WebAppDashboard';
import FluidStack from '../Pages/Fluid_Stack/FluidStack';
import RenewalSystem from '../Pages/Fluid_Stack/RenewalSystem';
import Settings from '../Pages/Settings';
import UserPortal from '../Pages/UserPortal';

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      {/* Standalone Invoice Preview in new tab */}
      <Route path="billing/invoice-preview" element={<InvoicePrintPreview />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<MainLayout />}>
          {/* Leads Module (Default) */}
          <Route index element={<Dashboard />} />
          <Route path="leads" element={<Leads />} />
          <Route path="pipeline" element={<Pipeline />} />
          <Route path="analytics" element={<Analytics />} />
          <Route path="follow-ups" element={<FollowUps />} />
          <Route path="team" element={<Team />} />

          {/* Billing Log Module */}
          <Route path="billing" element={<BillingDashboard />} />
          <Route path="billing/revenue-reports" element={<RevenueReports />} />
          <Route path="billing/projection-log" element={<ProjectionLog />} />
          <Route path="billing/bill-log" element={<BillLog />} />
          <Route path="billing/build-invoice" element={<BuildInvoice />} />
          <Route path="billing/view-invoice" element={<ViewInvoice />} />

          {/* Fluid Stack Module */}
          <Route path="web-app" element={<WebAppDashboard />} />
          <Route path="web-app/app-suite" element={<FluidStack />} />
          <Route path="web-app/renewals" element={<RenewalSystem />} />
          <Route path="renewals" element={<RenewalSystem />} />

          {/* Settings & User Portal Hub */}
          <Route path="settings" element={<Settings />} />
          <Route path="user-portal" element={<UserPortal />} />
          <Route path="staff" element={<UserPortal />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
