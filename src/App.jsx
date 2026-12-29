import { BrowserRouter, Routes, Route } from "react-router-dom";
import Layout from "./components/shared/Layout";
import Dashboard from "./components/dashboard/Dashboard.jsx";
import Alerts from "./components/dashboard/AlertManagement.jsx";
import AttendanceHistory from "./components/attendance/AttendanceHistory.jsx";
import QRScanner from "./components/attendance/QRScanner.jsx";
import Success from "./components/attendance/Success.jsx";
import Failure from "./components/attendance/Failure.jsx";
import { AlertProvider } from "./components/dashboard/AlertContext.jsx";
import Inside from "./components/dashboard/Inside.jsx";
import Outside from "./components/dashboard/Outside.jsx";

export default function App() {
  return (
    <div>
      <BrowserRouter>
      <AlertProvider>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="inside" element={<Inside />} />
          <Route path="outside" element={<Outside />} />
          <Route path="attendance" element={<AttendanceHistory />} />
          <Route path="alerts" element={<Alerts />} />
          <Route path="scan" element={<QRScanner />} />
          <Route path="success" element={<Success />} />
          <Route path="failure" element={<Failure />} />
        </Route>
      </Routes>
      </AlertProvider>
    </BrowserRouter>
    </div>
    
  );
}