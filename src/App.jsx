import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { ProtectedRoute, UnProtectedRoute } from './services/protectedRoute.jsx';
import 'react-image-crop/dist/ReactCrop.css'

import Login from './pages/Login/Login.jsx'
import Home from './pages/Home.jsx';
import Routines from './pages/Routines/Routines.jsx';
import Exercises from './pages/Exercises/Exercises.jsx';
import ExerciseDetails from './pages/Exercises/ExerciseDetails.jsx';
import Profile from './pages/User/Profile.jsx';
import Workout from './pages/Workouts/Workout.jsx';
import Settings from './pages/Settings.jsx';
import SignUp from './pages/Login/Signup.jsx';
import ForgotPassword from './pages/Login/ForgotPassword.jsx';
import ResetPassword from './pages/Login/ResetPassword.jsx';

import Sidebar from './mainComponents/Sidebar.jsx';
import './App.css';

const AppWrapper = () => {
  const location = useLocation()
  const isAuthPage = location.pathname === '/login' || location.pathname === '/signup' || location.pathname === '/forgot-password' || location.pathname === '/reset-password'

  return (
    <div className="app-layout">
      {!isAuthPage && <Sidebar />}
      
      <div className="app-inner-layout">
        <Routes>
          <Route path="/login" element={<UnProtectedRoute><Login /></UnProtectedRoute>} />
          <Route path="/signup" element={<UnProtectedRoute><SignUp /></UnProtectedRoute>} />
          <Route path="/forgot-password" element={<UnProtectedRoute><ForgotPassword /></UnProtectedRoute>} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/" element={<ProtectedRoute><Home /></ProtectedRoute>} />
          <Route path="/routines" element={<ProtectedRoute><Routines /></ProtectedRoute>} />
          <Route path="/exercise" element={<ProtectedRoute><Exercises /></ProtectedRoute>} />
          <Route path="/exercise/:id" element={<ProtectedRoute><Exercises /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="/workout" element={<ProtectedRoute><Workout /></ProtectedRoute>} />
          <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
        </Routes>
      </div>
    </div>
  );
};

const App = () => {
  return (
    <Router>
      <AppWrapper />
    </Router>
  )
}

export default App;