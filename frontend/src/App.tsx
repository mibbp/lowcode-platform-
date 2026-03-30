import React, { useEffect } from 'react';
import { Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import Layout from './components/Layout/Layout';
import { useAuthStore } from './store/authStore';

import Login from './pages/Login';
import PermissionManage from './pages/PermissionManage';
import ConfigManage from './pages/ConfigManage';
import DataManage from './pages/DataManage';
import ProcessManage from './pages/ProcessManage';
import TaskManage from './pages/TaskManage';
import PreviewPage from './pages/Preview';

import Home from './pages/Home';

// Component to protect private routes
const ProtectedRoute = ({ children }: { children: React.ReactElement }) => {
  const { isAuthenticated } = useAuthStore();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  return children;
};

function App() {
  const { token, logout } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    // Set up Axios interceptors globally
    const requestInterceptor = axios.interceptors.request.use(
      (config) => {
        if (token && config.headers) {
          config.headers['Authorization'] = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    const responseInterceptor = axios.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response && error.response.status === 401) {
           logout();
           navigate('/login');
        }
        return Promise.reject(error);
      }
    );

    return () => {
      axios.interceptors.request.eject(requestInterceptor);
      axios.interceptors.response.eject(responseInterceptor);
    };
  }, [token, logout, navigate]);

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
        <Route index element={<Home />} />
        <Route path="config" element={<ConfigManage />} />
        <Route path="data" element={<DataManage />} />
        <Route path="permission" element={<PermissionManage />} />
        <Route path="process" element={<ProcessManage />} />
        <Route path="task" element={<TaskManage />} />
        <Route path="preview" element={<PreviewPage />} />
      </Route>
    </Routes>
  );
}

export default App;
