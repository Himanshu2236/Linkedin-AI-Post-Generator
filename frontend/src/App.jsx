import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import LandingPage   from './pages/LandingPage';
import LoginPage     from './pages/LoginPage';
import SignupPage    from './pages/SignupPage';
import Dashboard     from './pages/Dashboard';
import GeneratorPage from './pages/GeneratorPage';
import HistoryPage   from './pages/HistoryPage';

function PrivateRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className='flex items-center justify-center h-screen'>
    <div className='animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full'/></div>;
  return user ? children : <Navigate to='/login' />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster position='top-right' />
        <Routes>
          <Route path='/'          element={<LandingPage />} />
          <Route path='/login'     element={<LoginPage />} />
          <Route path='/signup'    element={<SignupPage />} />
          <Route path='/dashboard' element={<PrivateRoute><Dashboard /></PrivateRoute>} />
          <Route path='/generate'  element={<PrivateRoute><GeneratorPage /></PrivateRoute>} />
          <Route path='/history'   element={<PrivateRoute><HistoryPage /></PrivateRoute>} />
          <Route path='*'          element={<Navigate to='/' />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
