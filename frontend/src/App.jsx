import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import LoginPage from './pages/auth/LoginPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';
import ResetPasswordPage from './pages/auth/ResetPasswordPage';
import Dashboard from './pages/Dashboard';
import CerdasPage from './pages/CerdasPage';
import MadresPage from './pages/MadresPage';
import RazasPage from './pages/RazasPage';
import DuenosPage from './pages/DuenosPage';
import CochinitosPage from './pages/CochinitosPage';
import MedicamentosPage from './pages/MedicamentosPage';
import SanidadPage from './pages/SanidadPage';
import AlimentosPage from './pages/AlimentosPage';
import AlimentacionPage from './pages/AlimentacionPage';
import CalendarioPage from './pages/CalendarioPage';
import MataderoPage from './pages/MataderoPage';
import PelaPage from './pages/PelaPage';
import ReportesPage from './pages/ReportesPage';
import MainLayout from './components/layout/MainLayout';
import { MdFemale } from 'react-icons/md';
import ProveedoresPage from './pages/ProveedoresPage';
import AlmacenPage from './pages/AlmacenPage';

// Componente para proteger rutas
const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

import PadrillosPage from './pages/PadrillosPage';
import UsersAdminPage from './pages/auth/UsersAdminPage';
import ProfilePage from './pages/auth/ProfilePage';

function App() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      <Toaster position="top-right" />
      <Routes>
        {/* Rutas Públicas */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />

        {/* Rutas Protegidas */}
        <Route path="/" element={
          <ProtectedRoute>
            <MainLayout>
              <Dashboard />
            </MainLayout>
          </ProtectedRoute>
        } />
        <Route path="/usuarios" element={
          <ProtectedRoute>
            <MainLayout>
              <UsersAdminPage />
            </MainLayout>
          </ProtectedRoute>
        } />
        <Route path="/perfil" element={
          <ProtectedRoute>
            <MainLayout>
              <ProfilePage />
            </MainLayout>
          </ProtectedRoute>
        } />
        <Route path="/cerdas" element={
          <ProtectedRoute>
            <MainLayout>
              <CerdasPage />
            </MainLayout>
          </ProtectedRoute>
        } />
        <Route path="/padrillos" element={
          <ProtectedRoute>
            <MainLayout>
              <PadrillosPage />
            </MainLayout>
          </ProtectedRoute>
        } />
        <Route path="/cerdas/madres" element={
          <ProtectedRoute>
            <MainLayout>
              <MadresPage />
            </MainLayout>
          </ProtectedRoute>
        } />
        <Route path="/razas" element={
          <ProtectedRoute>
            <MainLayout>
              <RazasPage />
            </MainLayout>
          </ProtectedRoute>
        } />
        <Route path="/duenos" element={
          <ProtectedRoute>
            <MainLayout>
              <DuenosPage />
            </MainLayout>
          </ProtectedRoute>
        } />
        <Route path="/cochinitos" element={
          <ProtectedRoute>
            <MainLayout>
              <CochinitosPage />
            </MainLayout>
          </ProtectedRoute>
        } />
        <Route path="/medicamentos" element={
          <ProtectedRoute>
            <MainLayout>
              <MedicamentosPage />
            </MainLayout>
          </ProtectedRoute>
        } />
        <Route path="/sanidad" element={
          <ProtectedRoute>
            <MainLayout>
              <SanidadPage />
            </MainLayout>
          </ProtectedRoute>
        } />
        <Route path="/alimentos" element={
          <ProtectedRoute>
            <MainLayout>
              <AlimentosPage />
            </MainLayout>
          </ProtectedRoute>
        } />
        <Route path="/alimentacion" element={
          <ProtectedRoute>
            <MainLayout>
              <AlimentacionPage />
            </MainLayout>
          </ProtectedRoute>
        } />
        <Route path="/calendario" element={
          <ProtectedRoute>
            <MainLayout>
              <CalendarioPage />
            </MainLayout>
          </ProtectedRoute>
        } />
        <Route path="/matadero" element={
          <ProtectedRoute>
            <MainLayout>
              <MataderoPage />
            </MainLayout>
          </ProtectedRoute>
        } />
        <Route path="/matadero/pela" element={
          <ProtectedRoute>
            <MainLayout>
              <PelaPage />
            </MainLayout>
          </ProtectedRoute>
        } />
        <Route path="/reportes" element={
          <ProtectedRoute>
            <MainLayout>
              <ReportesPage />
            </MainLayout>
          </ProtectedRoute>
        } />
        <Route
          path="/proveedores"
          element={
            <ProtectedRoute>
              <MainLayout>
                <ProveedoresPage />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/almacen"
          element={
            <ProtectedRoute>
              <MainLayout>
                <AlmacenPage />
              </MainLayout>
            </ProtectedRoute>
          }
        />
      </Routes>
    </div>
  );
}

export default App;
