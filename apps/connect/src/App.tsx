import { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Providers } from './contexts/Providers';
import { Layout } from './components/layout/Layout';
import { AuthGuard } from './components/auth/AuthGuard';
import { AdminGuard } from './components/auth/AdminGuard';

// Public pages
const Landing = lazy(() => import('./pages/Landing').then(m => ({ default: m.Landing })));
const Login = lazy(() => import('./pages/auth/Login').then(m => ({ default: m.Login })));
const Register = lazy(() => import('./pages/auth/Register').then(m => ({ default: m.Register })));
const ForgotPassword = lazy(() => import('./pages/auth/ForgotPassword').then(m => ({ default: m.ForgotPassword })));
const ResetPassword = lazy(() => import('./pages/auth/ResetPassword').then(m => ({ default: m.ResetPassword })));
const VerifyEmail = lazy(() => import('./pages/auth/VerifyEmail').then(m => ({ default: m.VerifyEmail })));

// Onboarding
const Onboarding = lazy(() => import('./pages/onboarding/Onboarding').then(m => ({ default: m.Onboarding })));

// Authenticated pages
const Dashboard = lazy(() => import('./pages/Dashboard').then(m => ({ default: m.Dashboard })));
const Opportunities = lazy(() => import('./pages/Opportunities').then(m => ({ default: m.Opportunities })));
const Marketplace = lazy(() => import('./pages/Marketplace').then(m => ({ default: m.Marketplace })));
const CreateListing = lazy(() => import('./pages/marketplace/CreateListing').then(m => ({ default: m.CreateListing })));
const ListingDetail = lazy(() => import('./pages/marketplace/ListingDetail').then(m => ({ default: m.ListingDetail })));
const Conversations = lazy(() => import('./pages/conversations/Conversations').then(m => ({ default: m.Conversations })));
const Chat = lazy(() => import('./pages/conversations/Chat').then(m => ({ default: m.Chat })));
const Intelligence = lazy(() => import('./pages/Intelligence').then(m => ({ default: m.Intelligence })));
const MapPage = lazy(() => import('./pages/Map').then(m => ({ default: m.MapPage })));
const Profile = lazy(() => import('./pages/Profile').then(m => ({ default: m.Profile })));
const CompanyProfile = lazy(() => import('./pages/CompanyProfile').then(m => ({ default: m.CompanyProfile })));
const Settings = lazy(() => import('./pages/Settings').then(m => ({ default: m.Settings })));

// Admin pages
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard').then(m => ({ default: m.AdminDashboard })));
const AdminUsers = lazy(() => import('./pages/admin/AdminUsers').then(m => ({ default: m.AdminUsers })));
const AdminCompanies = lazy(() => import('./pages/admin/AdminCompanies').then(m => ({ default: m.AdminCompanies })));
const AdminDeals = lazy(() => import('./pages/admin/AdminDeals').then(m => ({ default: m.AdminDeals })));
const AdminSubscriptions = lazy(() => import('./pages/admin/AdminSubscriptions').then(m => ({ default: m.AdminSubscriptions })));
const AdminKYC = lazy(() => import('./pages/admin/AdminKYC').then(m => ({ default: m.AdminKYC })));
const AdminAlerts = lazy(() => import('./pages/admin/AdminAlerts').then(m => ({ default: m.AdminAlerts })));
const AdminSettings = lazy(() => import('./pages/admin/AdminSettings').then(m => ({ default: m.AdminSettings })));

function LoadingFallback() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        <p className="text-body text-muted-foreground">A carregar...</p>
      </div>
    </div>
  );
}

export function App() {
  return (
    <Providers>
      <Suspense fallback={<LoadingFallback />}>
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/verify-email" element={<VerifyEmail />} />

          {/* Onboarding - requires auth but not completed profile */}
          <Route
            path="/onboarding/*"
            element={
              <AuthGuard requireProfile={false}>
                <Onboarding />
              </AuthGuard>
            }
          />

          {/* Authenticated routes with profile required */}
          <Route
            element={
              <AuthGuard requireProfile={true}>
                <Layout />
              </AuthGuard>
            }
          >
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/opportunities" element={<Opportunities />} />
            <Route path="/marketplace" element={<Marketplace />} />
            <Route path="/marketplace/create" element={<CreateListing />} />
            <Route path="/marketplace/:id" element={<ListingDetail />} />
            <Route path="/conversations" element={<Conversations />} />
            <Route path="/conversations/:dealId" element={<Chat />} />
            <Route path="/intelligence" element={<Intelligence />} />
            <Route path="/map" element={<MapPage />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/company/:slug" element={<CompanyProfile />} />
            <Route path="/settings" element={<Settings />} />
          </Route>

          {/* Admin routes */}
          <Route
            element={
              <AuthGuard requireProfile={true}>
                <AdminGuard>
                  <Layout />
                </AdminGuard>
              </AuthGuard>
            }
          >
            <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
            <Route path="/admin/users" element={<AdminUsers />} />
            <Route path="/admin/companies" element={<AdminCompanies />} />
            <Route path="/admin/deals" element={<AdminDeals />} />
            <Route path="/admin/subscriptions" element={<AdminSubscriptions />} />
            <Route path="/admin/kyc" element={<AdminKYC />} />
            <Route path="/admin/alerts" element={<AdminAlerts />} />
            <Route path="/admin/settings" element={<AdminSettings />} />
          </Route>

          {/* 404 */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </Providers>
  );
}