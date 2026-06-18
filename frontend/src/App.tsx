import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/authStore';
import Layout from './components/Layout/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import ContainerList from './pages/containers/ContainerList';
import LocationList from './pages/locations/LocationList';
import MovementList from './pages/movements/MovementList';
import StorageList from './pages/storage/StorageList';
import RouteList from './pages/routes/RouteList';
import TariffList from './pages/tariffs/TariffList';
import VendorList from './pages/vendors/VendorList';
import ShippingLineList from './pages/shippingLines/ShippingLineList';
import DemurrageList from './pages/demurrages/DemurrageList';
import UserManagement from './pages/users/UserManagement';
import Reports from './pages/reports/Reports';
import ContainerHistory from './pages/containers/ContainerHistory';

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuthStore();
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />;
}

function AdminRoute({ children }: { children: React.ReactNode }) {
  const { user, isAuthenticated } = useAuthStore();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (user?.role !== 'ADMIN') return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
}

function ManagerOrAdminRoute({ children }: { children: React.ReactNode }) {
  const { user, isAuthenticated } = useAuthStore();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!['ADMIN', 'MANAGER'].includes(user?.role || '')) return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route
          path="/"
          element={
            <PrivateRoute>
              <Layout />
            </PrivateRoute>
          }
        >
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />

          {/* Semua role — Operasional */}
          <Route path="movements" element={<MovementList />} />
          <Route path="storage"   element={<StorageList />} />

          {/* ADMIN & MANAGER — Keuangan */}
          <Route path="demurrages" element={<ManagerOrAdminRoute><DemurrageList /></ManagerOrAdminRoute>} />
          <Route path="tariffs"    element={<ManagerOrAdminRoute><TariffList /></ManagerOrAdminRoute>} />
          <Route path="reports"    element={<ManagerOrAdminRoute><Reports /></ManagerOrAdminRoute>} />

          {/* ADMIN only — Master Data */}
          <Route path="containers"     element={<AdminRoute><ContainerList /></AdminRoute>} />
          <Route path="containers/:id/history" element={<AdminRoute><ContainerHistory /></AdminRoute>} />
          <Route path="locations"      element={<AdminRoute><LocationList /></AdminRoute>} />
          <Route path="shipping-lines" element={<AdminRoute><ShippingLineList /></AdminRoute>} />
          <Route path="vendors"        element={<AdminRoute><VendorList /></AdminRoute>} />
          <Route path="routes"         element={<AdminRoute><RouteList /></AdminRoute>} />

          {/* ADMIN only — Administrasi */}
          <Route path="users" element={<AdminRoute><UserManagement /></AdminRoute>} />
        </Route>
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
