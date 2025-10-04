
import React, { useState, useEffect } from 'react';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import { signOut } from 'firebase/auth';
import { auth, db } from '../firebase';
import { collection, onSnapshot } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext'; // Correct: Use the new custom hook
import {
  Box,
  Container,
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Typography,
  Paper,
  Grid,
  CircularProgress,
  Button,
  useTheme
} from '@mui/material';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { motion } from 'framer-motion';
import DashboardIcon from '@mui/icons-material/Dashboard';
import PeopleIcon from '@mui/icons-material/People';
import AssessmentIcon from '@mui/icons-material/Assessment';
import ExitToAppIcon from '@mui/icons-material/ExitToApp';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import SupervisorAccountIcon from '@mui/icons-material/SupervisorAccount';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import AddIcon from '@mui/icons-material/Add';

const drawerWidth = 240;

interface Patient {
  id: string;
  genero: string;
}

const ReportsPage: React.FC = () => {
  const theme = useTheme();
  const { userData, permissions, loading: authLoading } = useAuth(); // Correctly and safely get context data
  const navigate = useNavigate();
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);

  const canRead = permissions?.reportes?.leer || false;
  const canCreate = permissions?.reportes?.crear || false;

  useEffect(() => {
    if (authLoading) return;
    
    if (!canRead) {
        setLoading(false);
        return;
    }

    const unsubscribe = onSnapshot(collection(db, 'patients'), (snapshot) => {
      const patientsData = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id })) as Patient[];
      setPatients(patientsData);
      setLoading(false);
    });
    
    return () => unsubscribe();
  }, [canRead, authLoading]);

  const handleSignOut = async () => {
    await signOut(auth);
    navigate('/login');
  };

  const genderCounts = patients.reduce((acc, patient) => {
    const gender = patient.genero || 'No especificado';
    acc[gender] = (acc[gender] || 0) + 1;
    return acc;
  }, {} as { [key: string]: number });

  const chartData = Object.keys(genderCounts).map(gender => ({
    name: gender,
    count: genderCounts[gender],
  }));
  
  const isSuperAdmin = userData?.role === 'superadmin';

  if (authLoading || loading) {
    return <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}><CircularProgress /></Box>;
  }

  return (
    <Box sx={{ display: 'flex' }}>
      <Drawer
        variant="permanent"
        sx={{
            width: drawerWidth,
            flexShrink: 0,
            '& .MuiDrawer-paper': {
                width: drawerWidth,
                boxSizing: 'border-box',
                background: theme.custom.drawer.background,
                color: theme.custom.drawer.color,
            },
        }}>
        <Toolbar sx={{ justifyContent: 'center', p: 2 }}>
            <img src="/logo.png" alt="Logo" style={{ maxHeight: '60px' }} />
        </Toolbar>
        <List>
          <ListItem button component={RouterLink} to="/"><ListItemIcon sx={{ color: theme.custom.drawer.iconColor }}><DashboardIcon /></ListItemIcon><ListItemText primary="Dashboard" /></ListItem>
          {permissions?.pacientes?.leer && <ListItem button component={RouterLink} to="/patients"><ListItemIcon sx={{ color: theme.custom.drawer.iconColor }}><PeopleIcon /></ListItemIcon><ListItemText primary="Pacientes" /></ListItem>}
          {permissions?.reportes?.leer && <ListItem button component={RouterLink} to="/reports"><ListItemIcon sx={{ color: theme.custom.drawer.iconColor }}><AssessmentIcon /></ListItemIcon><ListItemText primary="Reportes" /></ListItem>}
          
          {isSuperAdmin && (
            <>
              {permissions?.usuarios?.leer && <ListItem button component={RouterLink} to="/admin/users"><ListItemIcon sx={{ color: theme.custom.drawer.iconColor }}><SupervisorAccountIcon /></ListItemIcon><ListItemText primary="Gestión de Usuarios" /></ListItem>}
              {permissions?.roles?.leer && <ListItem button component={RouterLink} to="/admin/roles"><ListItemIcon sx={{ color: theme.custom.drawer.iconColor }}><AdminPanelSettingsIcon /></ListItemIcon><ListItemText primary="Gestión de Roles" /></ListItem>}
            </>
          )}

          <ListItem button component={RouterLink} to="/profile"><ListItemIcon sx={{ color: theme.custom.drawer.iconColor }}><AccountCircleIcon /></ListItemIcon><ListItemText primary="Mi Perfil" /></ListItem>
          <ListItem button onClick={handleSignOut}><ListItemIcon sx={{ color: theme.custom.drawer.iconColor }}><ExitToAppIcon /></ListItemIcon><ListItemText primary="Cerrar Sesión" /></ListItem>
        </List>
      </Drawer>
      <Box component="main" sx={{ flexGrow: 1, bgcolor: 'background.default', p: 3 }}>
        <Toolbar />
        <Container maxWidth="lg">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
              <Typography variant="h4">Reportes</Typography>
               {canCreate && (
                <Button variant="contained" startIcon={<AddIcon />} disabled> 
                    Generar Reporte
                </Button>
              )}
            </Box>

            {!canRead ? (
              <Paper sx={{ p: 4, textAlign: 'center', boxShadow: '0px 10px 20px rgba(0, 0, 0, 0.05)' }}>
                <Typography variant="h6">Acceso Denegado</Typography>
                <Typography>No tienes permiso para ver esta sección.</Typography>
              </Paper>
            ) : (
              <Grid container spacing={3}>
                  <Grid item xs={12} md={6}>
                      <Paper sx={{ p: 2, textAlign: 'center', boxShadow: '0px 10px 20px rgba(0, 0, 0, 0.05)' }}>
                          <Typography variant="h6">Total de Pacientes</Typography>
                          <Typography variant="h3">{patients.length}</Typography>
                      </Paper>
                  </Grid>
                  <Grid item xs={12} md={6}>
                      <Paper sx={{ p: 2, boxShadow: '0px 10px 20px rgba(0, 0, 0, 0.05)' }}>
                          <Typography variant="h6" sx={{ mb: 2 }}>Distribución por Género</Typography>
                          <ResponsiveContainer width="100%" height={300}>
                              <BarChart data={chartData}>
                                  <CartesianGrid strokeDasharray="3 3" />
                                  <XAxis dataKey="name" />
                                  <YAxis />
                                  <Tooltip />
                                  <Legend />
                                  <Bar dataKey="count" fill={theme.palette.primary.main} />
                              </BarChart>
                          </ResponsiveContainer>
                      </Paper>
                  </Grid>
              </Grid>
            )}
          </motion.div>
        </Container>
      </Box>
    </Box>
  );
};

export default ReportsPage;
