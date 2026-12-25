import { Suspense } from "react";
import { Outlet } from "react-router-dom";
import { PageSpinner } from "../ui/Spinner.jsx";
import Sidebar from "./Sidebar.jsx";

const AppLayout = () => (
  <div className="min-h-screen md:flex">
    <Sidebar />
    <main className="mx-auto w-full max-w-6xl min-w-0 flex-1 p-4 pb-24 md:p-10">
      <Suspense fallback={<PageSpinner />}>
        <Outlet />
      </Suspense>
    </main>
  </div>
);

export default AppLayout;
