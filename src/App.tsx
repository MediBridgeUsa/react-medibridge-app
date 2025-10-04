
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { Box, CircularProgress } from '@mui/material';

// Page Imports
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import DashboardPage from './pages/DashboardPage';
import PasswordResetPage from './pages/PasswordResetPage';
import ProfilePage from './pages/ProfilePage';
import PatientsPage from './pages/PatientsPage';
import ReportsPage from './pages/ReportsPage';
import RolesPage from './pages/admin/RolesPage';
import UsersPage from './pages/admin/UsersPage';
import CompaniesPage from './pages/admin/CompaniesPage'; // Importa la nueva página
import RequestAccessPage from './pages/RequestAccessPage';
import RoleDetailsPage from './pages/admin/RoleDetailsPage';

// Component & Context Imports
import AuthWrapper from './components/AuthWrapper';
import { AuthContext } from './context/AuthContext'; // Corrected Import Path
import React, { useContext } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { Transition } from 'framer-motion';

// Third-party Library Imports
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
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

// AuthGuard now correctly uses the well-defined AuthContext
const AuthGuard: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const authContext = useContext(AuthContext);
    const location = useLocation();

    // The context provider now handles the loading state reliably.
    if (authContext?.loading) {
        return <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}><CircularProgress /></Box>;
    }

    // If not loading and no user, redirect to login.
    if (!authContext?.user) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    return <>{children}</>;
};


const AppRoutes = () => {
    const authContext = useContext(AuthContext);
    const location = useLocation();

    // We must handle the case where context is undefined during initial render
    if (!authContext) {
        return <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}><CircularProgress /></Box>;
    }

    const { permissions, loading } = authContext;

    if (loading) {
        return <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}><CircularProgress /></Box>;
    }

    return (
        <AnimatePresence mode="wait">
            <Routes location={location} key={location.pathname}>
                {/* Public Routes */}
                <Route path="/login" element={<AnimatedPage><LoginPage /></AnimatedPage>} />
                <Route path="/signup" element={<AnimatedPage><SignupPage /></AnimatedPage>} />
                <Route path="/reset-password" element={<AnimatedPage><PasswordResetPage /></AnimatedPage>} />

                {/* Protected Routes */}
                <Route path="/*" element={
                    <AuthGuard>
                        <Routes>
                            <Route path="/" element={<AnimatedPage><DashboardPage /></AnimatedPage>} />
                            <Route path="/request-access" element={<AnimatedPage><RequestAccessPage /></AnimatedPage>} />
                            
                            {permissions?.perfil?.leer && <Route path="/profile" element={<AnimatedPage><ProfilePage /></AnimatedPage>} />}

                            {permissions?.pacientes?.leer && <Route path="/patients" element={<AnimatedPage><PatientsPage /></AnimatedPage>} />}
                            {permissions?.reportes?.leer && <Route path="/reports" element={<AnimatedPage><ReportsPage /></AnimatedPage>} />}
                            {permissions?.usuarios?.leer && <Route path="/admin/users" element={<AnimatedPage><UsersPage /></AnimatedPage>} />}
                            
                            {permissions?.roles?.leer && (
                                <>
                                    <Route path="/admin/roles" element={<AnimatedPage><RolesPage /></AnimatedPage>} />
                                    <Route path="/admin/roles/detalle/:roleId" element={<AnimatedPage><RoleDetailsPage /></AnimatedPage>} />
                                </>
                            )}

                            {/* Nueva ruta para la gestión de compañías */}
                            {permissions?.companies?.leer && <Route path="/admin/companies" element={<AnimatedPage><CompaniesPage /></AnimatedPage>} />}

                            <Route path="*" element={<Navigate to="/" replace />} />
                        </Routes>
                    </AuthGuard>
                } />
            </Routes>
        </AnimatePresence>
    );
}

const Root = () => (
    <QueryClientProvider client={queryClient}>
        <ThemeProvider theme={theme}>
            <CssBaseline />
            <Router>
                <AuthWrapper>
                    <AppRoutes />
                </AuthWrapper>
            </Router>
        </ThemeProvider>
        <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
);

export default Root;
