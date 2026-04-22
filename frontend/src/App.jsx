



import { BrowserRouter as Router, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import NavBar from './Components/NavBar.jsx';
import Footer from './Components/Footer.jsx';
import Login from './Pages/Login';
import Signup from './Pages/Signup';
import Dashboard from './Pages/Dashboard';
import Cars from './Cars';
import ParkingRecord from './ParkingRecord';
import Payments from './Payments';
import Slots from './Slots';
import Reports from './Reports';

const AppContent = () => {
  const location = useLocation();
  const hideNavbarPaths = ['/login', '/signup', '/'];
  const showNavbar = !hideNavbarPaths.includes(location.pathname);

  return (
    <>
      {showNavbar && <NavBar />}
      <Routes>
        <Route path="/" element={<Navigate to="/signup" />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/cars" element={<Cars />} />
        <Route path="/slots" element={<Slots />} />
        <Route path="/records" element={<ParkingRecord />} />
        <Route path="/payments" element={<Payments />} />
        <Route path="/reports" element={<Reports />} />
      </Routes>
      <Footer/>
    </>
  );
};

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;