
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { Box, CircularProgress, Typography, Paper } from '@mui/material';

import LoginPage from './pages/LoginPage';
import SignUpPage from './pages/SignUpPage';
import DashboardPage from './pages/DashboardPage';
import PasswordResetPage from './pages/PasswordResetPage';
import ProfilePage from './pages/ProfilePage';
import PatientsPage from './pages/PatientsPage';
import ReportsPage from './pages/ReportsPage';
import RolesPage from './pages/admin/RolesPage';
import UsersPage from './pages/admin/UsersPage';
import RequestAccessPage from './pages/RequestAccessPage';

import AuthWrapper from './components/AuthWrapper';
import { AuthContext } from './context/AuthContext';
import React, { useContext } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { Transition } from 'framer-motion';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';

// Import the custom theme
import theme from './theme';

const queryClient = new QueryClient();

const pageVariants = {
  initial: { opacity: 0, x: "-100vw" },
  in: { opacity: 1, x: 0 },
  out: { opacity: 0, x: "100vw" },
};

const pageTransition: Transition = {
  type: 'tween',
  ease: 'anticipate',
  duration: 0.6,
};

const AnimatedPage: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <motion.div initial="initial" animate="in" exit="out" variants={pageVariants} transition={pageTransition}>
      {children}
    </motion.div>
  );

const StatusWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const { user, userData, loading } = useContext(AuthContext);
    const location = useLocation();

    if (loading) {
        return <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}><CircularProgress /></Box>;
    }

    if (!user) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    if (!userData) { // Still loading userData
        return <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}><CircularProgress /></Box>;
    }

    switch (userData.status) {
        case 'Pendiente':
        case 'pre_aprobado':
            if (location.pathname !== '/request-access') {
                return <Navigate to="/request-access" replace />;
            }
            break;
        case 'Aprobado':
            if (location.pathname === '/request-access') {
                return <Navigate to="/" replace />;
            }
            break;
        case 'Denegado':
            return (
                <Box sx={{ p: 4, textAlign: 'center', mt: 8 }}>
                    <Paper elevation={3} sx={{p:4, maxWidth: 600, mx: 'auto'}}>
                        <Typography variant="h5" color="error">Acceso Denegado</Typography>
                        <Typography>Tu solicitud de acceso ha sido denegada. Por favor, contacta al administrador para más información.</Typography>
                    </Paper>
                </Box>
            );
        default:
             return <Navigate to="/login" replace />;
    }

    return <>{children}</>;
};

const PrivateRoutes = () => {
    const { userData } = useContext(AuthContext);
    const location = useLocation();
    return (
        <AnimatePresence mode="wait">
            <Routes location={location} key={location.pathname}>
                 <Route path="/" element={<AnimatedPage><DashboardPage /></AnimatedPage>} />
                 <Route path="/profile" element={<AnimatedPage><ProfilePage /></AnimatedPage>} />
                 <Route path="/patients" element={<AnimatedPage><PatientsPage /></AnimatedPage>} />
                 <Route path="/reports" element={<AnimatedPage><ReportsPage /></AnimatedPage>} />

                {userData?.role === 'superadmin' && (
                    <>
                        <Route path="/admin/roles" element={<AnimatedPage><RolesPage /></AnimatedPage>} />
                        <Route path="/admin/users" element={<AnimatedPage><UsersPage /></AnimatedPage>} />
                    </>
                )}
                 <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </AnimatePresence>
    )
}

function App() {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/login" element={<AnimatedPage><LoginPage /></AnimatedPage>} />
        <Route path="/signup" element={<AnimatedPage><SignUpPage /></AnimatedPage>} />
        <Route path="/reset-password" element={<AnimatedPage><PasswordResetPage /></AnimatedPage>} />

        {/* The StatusWrapper protects all authenticated routes */}
        <Route path="/request-access" element={<StatusWrapper><AnimatedPage><RequestAccessPage /></AnimatedPage></StatusWrapper>} />
        <Route path="/*" element={<StatusWrapper><PrivateRoutes /></StatusWrapper>} />
      </Routes>
    </AnimatePresence>
  );
}

const Root = () => (
    <QueryClientProvider client={queryClient}>
        <ThemeProvider theme={theme}>
            <CssBaseline />
            <Router>
                <AuthWrapper> { /* AuthWrapper provides the context */ }
                    <App />
                </AuthWrapper>
            </Router>
        </ThemeProvider>
        <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
)

export default Root;
