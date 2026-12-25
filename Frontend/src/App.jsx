import { lazy, useEffect } from "react";
import { Toaster } from "react-hot-toast";
import { Route, Routes } from "react-router-dom";
import { setSessionExpiredHandler } from "./api/axiosInstance.js";
import AppLayout from "./components/layout/AppLayout.jsx";
import AcceptInvite from "./pages/AcceptInvite.jsx";
import Login from "./pages/Login.jsx";
import NotFound from "./pages/NotFound.jsx";
import Register from "./pages/Register.jsx";
import { ProtectedRoute, PublicRoute } from "./routes/guards.jsx";
import { useAuthStore } from "./store/authStore.js";

// Login ke baad wale pages alag chunks mein
const Dashboard = lazy(() => import("./pages/Dashboard.jsx"));
const InvoiceList = lazy(() => import("./pages/InvoiceList.jsx"));
const InvoiceCreate = lazy(() => import("./pages/InvoiceCreate.jsx"));
const InvoiceEdit = lazy(() => import("./pages/InvoiceEdit.jsx"));
const InvoiceDetail = lazy(() => import("./pages/InvoiceDetail.jsx"));
const Clients = lazy(() => import("./pages/Clients.jsx"));
const Settings = lazy(() => import("./pages/Settings.jsx"));

const App = () => {
  const init = useAuthStore((state) => state.init);
  const sessionExpired = useAuthStore((state) => state.sessionExpired);

  useEffect(() => {
    setSessionExpiredHandler(sessionExpired);
    init();
  }, [init, sessionExpired]);

  return (
    <>
      <Toaster
        position="bottom-center"
        containerClassName="max-md:!bottom-20"
        toastOptions={{ style: { background: "var(--ink)", color: "var(--canvas)", fontSize: 14, fontWeight: 600 } }}
      />
      <Routes>
        <Route element={<PublicRoute />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Route>
        <Route path="/invite/:token" element={<AcceptInvite />} />
        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="invoices" element={<InvoiceList />} />
            <Route path="invoices/new" element={<InvoiceCreate />} />
            <Route path="invoices/:id" element={<InvoiceDetail />} />
            <Route path="invoices/:id/edit" element={<InvoiceEdit />} />
            <Route path="clients" element={<Clients />} />
            <Route path="settings" element={<Settings />} />
          </Route>
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
};

export default App;
