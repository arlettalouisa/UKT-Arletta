import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Login from "./Login"; 
import Dashboard from "./Dashboard";

function App() {
  return (
    <Router>
      <Routes>
        {/* 1. Jalur Utama: Pas buka web, langsung diarahkan ke Login */}
        <Route path="/" element={<Navigate to="/ogin" />} />

        {/* 2. Jalur Halaman Login */}
        <Route path="/login" element={<Login />} />

        {/* 3. Jalur Halaman Dashboard */}
        <Route path="/dashboard" element={<Dashboard />} />

        {/* 4. Jalur "Nyasar": Kalau ngetik URL asal, balik ke Login */}
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    </Router>
  );
}

export default App;