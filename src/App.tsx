/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { BottomNav } from './components/BottomNav';
import { Footer } from './components/Footer';

import { Home } from './pages/Home';
import { DonorsPage } from './pages/DonorsPage';
import { DonorRegisterPage } from './pages/DonorRegisterPage';
import { BloodRequestsPage } from './pages/BloodRequestsPage';
import { BloodRequestCreatePage } from './pages/BloodRequestCreatePage';
import { CommunityPage } from './pages/CommunityPage';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { AdminPage } from './pages/AdminPage';
import { AppInstallPage } from './pages/AppInstallPage';
import { DonatePage } from './pages/DonatePage';
import { StaticPages } from './pages/StaticPages';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="min-h-screen bg-[#f6f8fb] text-[#242424] flex flex-col font-['Hind_Siliguri',sans-serif]">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/donors" element={<DonorsPage />} />
              <Route path="/register-donor" element={<DonorRegisterPage />} />
              <Route path="/blood-requests" element={<BloodRequestsPage />} />
              <Route path="/request-blood" element={<BloodRequestCreatePage />} />
              <Route path="/community" element={<CommunityPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/admin" element={<AdminPage />} />
              <Route path="/app" element={<AppInstallPage />} />
              <Route path="/donate" element={<DonatePage />} />
              <Route path="/privacy-policy" element={<StaticPages />} />
              <Route path="/terms" element={<StaticPages />} />
              <Route path="/community-guidelines" element={<StaticPages />} />
              <Route path="/about" element={<StaticPages />} />
              <Route path="/contact" element={<StaticPages />} />
            </Routes>
          </main>
          <Footer />
          <BottomNav />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
