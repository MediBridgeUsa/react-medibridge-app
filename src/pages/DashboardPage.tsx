
import React from 'react';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import { signOut } from 'firebase/auth';
import { auth } from '../firebase';
import { useAuth } from '../context/AuthContext'; // Correct: Use the new custom hook
import {
  Toolbar,
  Typography,
  Box,
  Paper,
  Grid,
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Card,
  CardContent,
  Avatar,
  Chip,
  CircularProgress,
  useTheme,
  Container,
  Button,
  Divider,
  ListSubheader
} from '@mui/material';
import { motion } from 'framer-motion';
import CountUp from 'react-countup';
import DashboardIcon from '@mui/icons-material/Dashboard';
import PeopleIcon from '@mui/icons-material/People';
import AssessmentIcon from '@mui/icons-material/Assessment';
import ExitToAppIcon from '@mui/icons-material/ExitToApp';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import SupervisorAccountIcon from '@mui/icons-material/SupervisorAccount';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import BusinessIcon from '@mui/icons-material/Business'; // Importa el nuevo ícono
import MailOutlineIcon from '@mui/icons-material/MailOutline';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';
import AssignmentIcon from '@mui/icons-material/Assignment';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const drawerWidth = 240;

const patientData = [
  { month: 'Ene', "Pacientes": 65, "Nuevos": 20 },
  { month: 'Feb', "Pacientes": 59, "Nuevos": 15 },
  { month: 'Mar', "Pacientes": 80, "Nuevos": 25 },
  { month: 'Abr', "Pacientes": 81, "Nuevos": 30 },
  { month: 'May', "Pacientes": 56, "Nuevos": 18 },
  { month: 'Jun', "Pacientes": 55, "Nuevos": 12 },
];

interface StatusCardProps {
  icon: React.ReactNode;
  title: string;
  message: string;
  action?: React.ReactNode;
  email?: string;
}

const StatusCard: React.FC<StatusCardProps> = ({ icon, title, message, action, email }) => (
    <Container maxWidth="md">
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5 }}>
            <Paper elevation={6} sx={{ p: { xs: 3, sm: 5 }, mt: 8, borderRadius: 3, textAlign: 'center' }}>
                {icon}
                <Typography variant="h4" component="h1" gutterBottom fontWeight="bold" sx={{ mt: 2 }}>{title}</Typography>
                <Typography variant="body1" color="textSecondary" sx={{ mb: 4 }}>{message}</Typography>
                {action}
                {email && (
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', p: 2, mt: 3, borderRadius: 2, background: '#f5f5f5'}}>
                        <MailOutlineIcon sx={{ mr: 1.5, color: 'text.secondary' }} />
                        <Typography variant="body2" color="text.secondary">
                            Si requiere más ayuda, envíe un email a <a href={`mailto:${email}`} style={{color: '#1976d2', textDecoration: 'none', fontWeight:'bold'}}>{email}</a>
                        </Typography>
                    </Box>
                )}
            </Paper>
        </motion.div>
    </Container>
);


const DashboardContent = () => {
  const theme = useTheme();
  const { userData } = useAuth(); // Safer access to context
  
  // No need for a null check here because the parent component already handles it.
  const { displayName, email, role } = userData!;
  const name = displayName || email;

  return (
    <Box>
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <Typography variant="h4" component="h1" fontWeight="bold" gutterBottom>
            Bienvenido de nuevo, {name}!
          </Typography>
          <Typography variant="subtitle1" color="text.secondary" sx={{ mb: 4 }}>
            Aquí tienes un resumen de tu actividad reciente en la clínica.
          </Typography>
        </motion.div>

        <Grid container spacing={4}>
          <Grid item xs={12} md={4}>
            <motion.div whileHover={{ y: -5, boxShadow: `0 20px 30px -10px ${theme.palette.primary.main}30` }} transition={{ duration: 0.3 }}>
              <Card sx={{ borderRadius: 4, boxShadow: '0 10px 20px -5px rgba(0,0,0,0.1)' }}>
                <CardContent sx={{ textAlign: 'center', p: 4 }}>
                  <Avatar sx={{ width: 80, height: 80, margin: '0 auto 16px', bgcolor: 'primary.main', fontSize: '2.5rem' }}>
                    {name ? name.charAt(0).toUpperCase() : ' '}
                  </Avatar>
                  <Typography variant="h5" component="div" fontWeight="bold">{name}</Typography>
                  <Typography color="text.secondary" gutterBottom>{email}</Typography>
                  <Chip label={role} color="primary" variant="outlined" sx={{ mt: 1 }} />
                </CardContent>
              </Card>
            </motion.div>
          </Grid>

          <Grid item xs={12} md={8} container spacing={4}>
            <Grid item xs={12} sm={4}><Paper sx={{ p: 3, textAlign:'center', borderRadius: 4, height: '100%' }}><Typography variant="h6" color="primary">Pacientes Atendidos</Typography><Typography variant="h3" fontWeight="bold"><CountUp end={78} duration={2.5} /></Typography></Paper></Grid>
            <Grid item xs={12} sm={4}><Paper sx={{ p: 3, textAlign:'center', borderRadius: 4, height: '100%' }}><Typography variant="h6" color="primary">Nuevos Ingresos</Typography><Typography variant="h3" fontWeight="bold"><CountUp end={14} duration={3} /></Typography></Paper></Grid>
            <Grid item xs={12} sm={4}><Paper sx={{ p: 3, textAlign:'center', borderRadius: 4, height: '100%' }}><Typography variant="h6" color="primary">Reportes Generados</Typography><Typography variant="h3" fontWeight="bold"><CountUp end={32} duration={3.5} /></Typography></Paper></Grid>
          </Grid>

          <Grid item xs={12}>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>
              <Paper sx={{ p: 3, borderRadius: 4, boxShadow: '0 10px 20px -5px rgba(0,0,0,0.1)' }}>
                <Typography variant="h6" color="primary" gutterBottom>Actividad de Pacientes (Últimos 6 Meses)</Typography>
                <ResponsiveContainer width="100%" height={300}><BarChart data={patientData}><CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="month" tickLine={false} axisLine={false} /><YAxis tickLine={false} axisLine={false} /><Tooltip wrapperStyle={{ backdropFilter: 'blur(5px)', borderRadius: '8px' }} /><Legend /><Bar dataKey="Pacientes" fill={theme.palette.primary.main} barSize={20} radius={[10, 10, 0, 0]} /><Bar dataKey="Nuevos" fill={theme.palette.secondary.main} barSize={20} radius={[10, 10, 0, 0]} /></BarChart></ResponsiveContainer>
              </Paper>
            </motion.div>
          </Grid>
        </Grid>
    </Box>
  );
}

const DashboardPage: React.FC = () => {
  const theme = useTheme();
  const { userData, permissions, loading } = useAuth(); // Correctly and safely get context data
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut(auth);
    navigate('/login');
  };

  const renderContentByStatus = () => {
    if (!userData) return null; // This check is now robust.

    switch (userData.status) {
      case 'aprobado':
        return <DashboardContent />;
      
      case 'pre_aprobado':
        return <StatusCard 
                    icon={<HourglassEmptyIcon sx={{ fontSize: 60, color: 'secondary.main' }} />}
                    title="Su solicitud está siendo revisada"
                    message="Gracias por su paciencia. Un administrador evaluará su petición pronto."
                    email="info@medibridgeusa.com"
                />;

      case 'Pendiente':
        return <StatusCard 
                    icon={<AssignmentIcon sx={{ fontSize: 60, color: 'primary.main' }} />}
                    title="Complete su solicitud de acceso"
                    message="Para acceder a todas las funcionalidades, necesitamos que complete su información de perfil seleccionando una compañía y un rol."
                    action={
                        <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                            <Button variant="contained" size="large" onClick={() => navigate('/request-access')}>
                                Completar Solicitud Ahora
                            </Button>
                        </motion.div>
                    }
                />;
      
      default:
        return <StatusCard 
                    icon={<HourglassEmptyIcon sx={{ fontSize: 60, color: 'warning.main' }} />}
                    title="Estado desconocido"
                    message="Hay un problema con el estado de su cuenta. Por favor, contacte a soporte."
                    email="info@medibridgeusa.com"
                />;
    }
  }

  // The loading state is handled by the AuthProvider, but we can still show a spinner while it resolves.
  if (loading) {
    return <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}><CircularProgress /></Box>;
  }
  
  const showAdminSection = userData && userData.status === 'aprobado' && (permissions?.usuarios?.leer || permissions?.roles?.leer || permissions?.companies?.leer);

  return (
    <Box sx={{ display: 'flex' }}>
        <Drawer variant="permanent" sx={{ width: drawerWidth, flexShrink: 0, '& .MuiDrawer-paper': { display: 'flex', flexDirection: 'column', width: drawerWidth, boxSizing: 'border-box', background: theme.custom.drawer.background, color: theme.custom.drawer.color } }}>
            <Toolbar sx={{ justifyContent: 'center', p: 2 }}><img src="/logo.png" alt="Logo" style={{ maxHeight: '60px' }} /></Toolbar>
            <Box sx={{ flexGrow: 1, overflowY: 'auto' }}>
                <List>
                    {/* --- Core Navigation --- */}
                    <ListItem button component={RouterLink} to="/"><ListItemIcon sx={{ color: theme.custom.drawer.iconColor }}><DashboardIcon /></ListItemIcon><ListItemText primary="Dashboard" /></ListItem>
                    <ListItem button component={RouterLink} to="/profile"><ListItemIcon sx={{ color: theme.custom.drawer.iconColor }}><AccountCircleIcon /></ListItemIcon><ListItemText primary="Mi Perfil" /></ListItem>
                </List>
                
                <Divider sx={{ my: 1, backgroundColor: 'rgba(255, 255, 255, 0.12)' }}/>

                <List
                    subheader={<ListSubheader sx={{ bgcolor: 'transparent', color: theme.custom.drawer.color, fontWeight: 'bold' }}>Módulos</ListSubheader>}
                >
                    {/* --- Module Navigation (Only for approved users with read permissions) --- */}
                    {userData && userData.status === 'aprobado' && permissions?.pacientes?.leer && <ListItem button component={RouterLink} to="/patients"><ListItemIcon sx={{ color: theme.custom.drawer.iconColor }}><PeopleIcon /></ListItemIcon><ListItemText primary="Pacientes" /></ListItem>}
                    {userData && userData.status === 'aprobado' && permissions?.reportes?.leer && <ListItem button component={RouterLink} to="/reports"><ListItemIcon sx={{ color: theme.custom.drawer.iconColor }}><AssessmentIcon /></ListItemIcon><ListItemText primary="Reportes" /></ListItem>}
                </List>
                
                {/* --- Admin Navigation (Conditionally rendered based on permissions) --- */}
                {showAdminSection && (
                    <>
                        <Divider sx={{ my: 1, backgroundColor: 'rgba(255, 255, 255, 0.12)' }}/>
                        <List
                            subheader={<ListSubheader sx={{ bgcolor: 'transparent', color: theme.custom.drawer.color, fontWeight: 'bold' }}>Administración</ListSubheader>}
                        >
                            {permissions?.companies?.leer && <ListItem button component={RouterLink} to="/admin/companies"><ListItemIcon sx={{ color: theme.custom.drawer.iconColor }}><BusinessIcon /></ListItemIcon><ListItemText primary="Compañías" /></ListItem>}
                            {permissions?.usuarios?.leer && <ListItem button component={RouterLink} to="/admin/users"><ListItemIcon sx={{ color: theme.custom.drawer.iconColor }}><SupervisorAccountIcon /></ListItemIcon><ListItemText primary="Usuarios" /></ListItem>}
                            {permissions?.roles?.leer && <ListItem button component={RouterLink} to="/admin/roles"><ListItemIcon sx={{ color: theme.custom.drawer.iconColor }}><AdminPanelSettingsIcon /></ListItemIcon><ListItemText primary="Roles" /></ListItem>}
                        </List>
                    </>
                )}
            </Box>

            {/* --- Session Management --- */}
            <Box>
                <Divider sx={{ my: 1, backgroundColor: 'rgba(255, 255, 255, 0.12)' }}/>
                <ListItem button onClick={handleSignOut}>
                    <ListItemIcon sx={{ color: theme.custom.drawer.iconColor }}><ExitToAppIcon /></ListItemIcon>
                    <ListItemText primary="Cerrar Sesión" />
                </ListItem>
            </Box>
        </Drawer>

      <Box component="main" sx={{ flexGrow: 1, bgcolor: 'background.default', p: 4 }}>
        <Toolbar />
        {renderContentByStatus()}
      </Box>
    </Box>
  );
};

export default DashboardPage;
