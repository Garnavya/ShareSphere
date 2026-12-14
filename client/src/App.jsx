import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { AlertProvider } from './context/AlertContext';
import Navbar from './components/common/Navbar';
import ProtectedRoute from './components/common/ProtectedRoute';

import Home from './pages/Home';
import Catalog from './pages/Catalog';
import ItemDetails from './pages/ItemDetails';
import Login from './pages/Login';
import Register from './pages/Register';
import InfoPage from './pages/InfoPages';
import NotFound from './pages/NotFound';

const Dashboard = lazy(() => import('./pages/Dashboard'));
const ListingForm = lazy(() => import('./pages/ListingForm'));
const DeliveryPortal = lazy(() => import('./pages/DeliveryPortal'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));
const Profile = lazy(() => import('./pages/Profile'));

function RouteLoader() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12" aria-busy="true">
      <div className="h-40 rounded-2xl bg-[var(--color-surface-muted)]" />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AlertProvider>
        <Router>
          <div className="min-h-screen flex flex-col bg-[var(--color-bg)] text-[var(--color-fg)]">
            <Navbar />
            <main id="main-content" className="flex-1 flex flex-col w-full min-w-0">
              <Suspense fallback={<RouteLoader />}>
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/catalog" element={<Catalog />} />
                  <Route path="/items/:id" element={<ItemDetails />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/register" element={<Register />} />
                  <Route path="/how-it-works" element={<InfoPage pageKey="how-it-works" />} />
                  <Route path="/safety" element={<InfoPage pageKey="safety" />} />
                  <Route path="/terms" element={<InfoPage pageKey="terms" />} />
                  <Route path="/privacy" element={<InfoPage pageKey="privacy" />} />

                  <Route
                    path="/dashboard"
                    element={
                      <ProtectedRoute>
                        <Dashboard />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/create-listing"
                    element={
                      <ProtectedRoute>
                        <ListingForm />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/items/:id/edit"
                    element={
                      <ProtectedRoute>
                        <ListingForm />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/profile"
                    element={
                      <ProtectedRoute>
                        <Profile />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/delivery"
                    element={
                      <ProtectedRoute roles={['DELIVERY_PARTNER']}>
                        <DeliveryPortal />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin"
                    element={
                      <ProtectedRoute roles={['ADMIN']}>
                        <AdminDashboard />
                      </ProtectedRoute>
                    }
                  />
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </Suspense>
            </main>

            <footer className="border-t border-[var(--color-border)] bg-[var(--color-surface)] py-8">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[var(--color-fg-muted)]">
                <p>ShareSphere © 2026 · Peer-to-Peer Community Borrowing Platform</p>
                <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-5">
                  <Link to="/how-it-works" className="hover:text-[var(--color-primary)]">
                    How It Works
                  </Link>
                  <Link to="/safety" className="hover:text-[var(--color-primary)]">
                    Safety Guidelines
                  </Link>
                  <Link to="/terms" className="hover:text-[var(--color-primary)]">
                    Terms
                  </Link>
                  <Link to="/privacy" className="hover:text-[var(--color-primary)]">
                    Privacy
                  </Link>
                </nav>
              </div>
            </footer>
          </div>
        </Router>
      </AlertProvider>
    </AuthProvider>
  );
}
