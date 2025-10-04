
import React, { useState, useEffect } from 'react';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import { signOut } from 'firebase/auth';
import { auth, db } from '../firebase';
import { collection, onSnapshot, addDoc, doc, deleteDoc, updateDoc } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext'; // Correct: Use the new custom hook
import AddPatientDialog from '../components/AddPatientDialog';
import EditPatientDialog from '../components/EditPatientDialog';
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
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  CircularProgress,
  useTheme
} from '@mui/material';
import { motion } from 'framer-motion';
import DashboardIcon from '@mui/icons-material/Dashboard';
import PeopleIcon from '@mui/icons-material/People';
import AssessmentIcon from '@mui/icons-material/Assessment';
import ExitToAppIcon from '@mui/icons-material/ExitToApp';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import SupervisorAccountIcon from '@mui/icons-material/SupervisorAccount';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';

const drawerWidth = 240;

export interface Patient {
  id: string;
  nombreCompleto: string;
  fechaNacimiento: string;
  genero: 'Masculino' | 'Femenino' | 'Otro';
  tipoDocumento: 'Cédula' | 'Pasaporte' | 'Otro';
  numeroDocumento: string;
  telefono: string;
  correoElectronico: string;
  direccion: string;
  informacionMedica: {
    alergias: string;
    enfermedadesCronicas: string;
    medicamentosActuales: string;
  };
}

export type PatientData = Omit<Patient, 'id'>;

const PatientsPage: React.FC = () => {
  const theme = useTheme();
  const { userData, permissions, loading: authLoading } = useAuth(); // Correctly and safely get context data
  const navigate = useNavigate();
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);

  // Permissions are now safely accessed.
  const canCreate = permissions?.pacientes?.crear || false;
  const canUpdate = permissions?.pacientes?.editar || false;
  const canDelete = permissions?.pacientes?.eliminar || false;
  const canRead = permissions?.pacientes?.leer || false;

  useEffect(() => {
    if (!authLoading && !canRead) {
      setLoading(false);
      return;
    }
    if (userData && canRead) {
      const unsubscribe = onSnapshot(collection(db, 'patients'), (snapshot) => {
        const patientsData = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id })) as Patient[];
        setPatients(patientsData);
        setLoading(false);
      });
      return () => unsubscribe();
    } 
  }, [userData, canRead, authLoading]);

  const handleSignOut = async () => {
    await signOut(auth);
    navigate('/login');
  };

  const handleAddPatient = async (patient: PatientData) => {
    if (canCreate) {
      await addDoc(collection(db, 'patients'), patient);
    }
  };

  const handleUpdatePatient = async (patient: PatientData) => {
    if (selectedPatient && canUpdate) {
      await updateDoc(doc(db, 'patients', selectedPatient.id), patient);
    }
  };

  const handleDeletePatient = async (patientId: string) => {
    if (canDelete && window.confirm('¿Estás seguro de que quieres eliminar este paciente?')) {
      await deleteDoc(doc(db, 'patients', patientId));
    }
  };

  const handleOpenEditDialog = (patient: Patient) => {
    if (canUpdate) {
      setSelectedPatient(patient);
      setEditDialogOpen(true);
    }
  };
  
  const isSuperAdmin = userData?.role === 'superadmin';

  if (authLoading) {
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
              <Typography variant="h4">Gestión de Pacientes</Typography>
              {canCreate && (
                <Button variant="contained" startIcon={<AddIcon />} onClick={() => setAddDialogOpen(true)}>
                    Añadir Paciente
                </Button>
              )}
            </Box>
            <Paper sx={{ boxShadow: '0px 10px 20px rgba(0, 0, 0, 0.05)' }}>
              {canRead ? (
                <TableContainer>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell>Nombre Completo</TableCell>
                        <TableCell>Documento</TableCell>
                        <TableCell>Teléfono</TableCell>
                        <TableCell>Correo Electrónico</TableCell>
                        { (canUpdate || canDelete) && <TableCell align="right">Acciones</TableCell> }
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {loading ? <TableRow><TableCell colSpan={5} align="center"><CircularProgress /></TableCell></TableRow> :
                      patients.map((patient) => (
                        <TableRow key={patient.id} hover>
                          <TableCell>{patient.nombreCompleto}</TableCell>
                          <TableCell>{patient.tipoDocumento} {patient.numeroDocumento}</TableCell>
                          <TableCell>{patient.telefono}</TableCell>
                          <TableCell>{patient.correoElectronico}</TableCell>
                          { (canUpdate || canDelete) && (
                              <TableCell align="right">
                                  {canUpdate && (
                                  <IconButton size="small" onClick={() => handleOpenEditDialog(patient)}><EditIcon fontSize="small" /></IconButton>
                                  )}
                                  {canDelete && (
                                  <IconButton size="small" onClick={() => handleDeletePatient(patient.id)}><DeleteIcon fontSize="small" /></IconButton>
                                  )}
                              </TableCell>
                          )}
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              ) : (
                <Typography sx={{p: 4, textAlign: 'center'}}>No tienes permiso para ver esta sección.</Typography>
              )}
            </Paper>
          </motion.div>
        </Container>
        {canCreate && (
          <AddPatientDialog
            open={addDialogOpen}
            onClose={() => setAddDialogOpen(false)}
            onAddPatient={handleAddPatient}
          />
        )}
        {canUpdate && selectedPatient && (
            <EditPatientDialog
                open={editDialogOpen}
                onClose={() => setEditDialogOpen(false)}
                onUpdatePatient={handleUpdatePatient}
                patientData={selectedPatient}
            />
        )}
      </Box>
    </Box>
  );
};

export default PatientsPage;
