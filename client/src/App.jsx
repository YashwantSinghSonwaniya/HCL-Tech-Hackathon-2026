import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import LandingPage from './features/landing/LandingPage.jsx';
import CustomerPortalPage from './features/customer/CustomerPortalPage.jsx';
import EmployeeDashboardPage from './features/employee/EmployeeDashboardPage.jsx';
import ApplicationDetailPage from './features/employee/ApplicationDetailPage.jsx';

export default function App() {
  return (
    <>
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/customer" element={<CustomerPortalPage />} />
          <Route path="/employee" element={<EmployeeDashboardPage />} />
          <Route path="/employee/:accountId" element={<ApplicationDetailPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </>
  );
}
