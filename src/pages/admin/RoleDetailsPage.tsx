
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { db } from '../../firebase';
import { useAuth } from '../../context/AuthContext'; // Correct: Use the new custom hook
import {
  Box, Button, Container, Paper, Typography, CircularProgress,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, 
  Select, MenuItem, IconButton, Switch, FormControl, Alert, Snackbar
} from '@mui/material';
import { AddCircleOutline, DeleteOutline } from '@mui/icons-material';
import type { Role } from './RolesPage';

const AVAILABLE_MODULES = ['pacientes', 'reportes', 'usuarios', 'roles', 'perfil'];

interface PermissionRow {
  id: number; 
  module: string;
  crear: boolean;
  leer: boolean;
  editar: boolean;
  eliminar: boolean;
}

const RoleDetailsPage: React.FC = () => {
  const { roleId } = useParams<{ roleId: string }>();
  const navigate = useNavigate();
  const { permissions: userPermissions } = useAuth(); // Correctly and safely get context data
  
  const [role, setRole] = useState<Role | null>(null);
  const [permissionRows, setPermissionRows] = useState<PermissionRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({ open: false, message: '', severity: 'success'});

  const canEditRoles = userPermissions?.roles?.editar ?? false;

  useEffect(() => {
    if (!roleId) {
        setLoading(false);
        setError('No se proporcionó ID de rol.');
        return;
    }

    const fetchRole = async () => {
      try {
        const roleDocRef = doc(db, 'roles', roleId);
        const docSnap = await getDoc(roleDocRef);
        if (docSnap.exists()) {
          const roleData = { id: docSnap.id, ...docSnap.data() } as Role;
          setRole(roleData);
          const rows = Object.entries(roleData.permissions || {}).map(([module, perms], index) => ({
              id: index,
              module,
              ...perms
          }));
          setPermissionRows(rows);
        } else { setError('Rol no encontrado.'); }
      } catch (e) { setError('Error al cargar el rol.'); console.error(e); }
      finally { setLoading(false); }
    };
    fetchRole();
  }, [roleId]);

  const handleAddRow = () => {
    const newId = permissionRows.length > 0 ? Math.max(...permissionRows.map(r => r.id)) + 1 : 0;
    setPermissionRows([...permissionRows, { id: newId, module: '', leer: false, crear: false, editar: false, eliminar: false }]);
  };

  const handleRemoveRow = (id: number) => {
    setPermissionRows(permissionRows.filter(row => row.id !== id));
  };

  const handleSwitchChange = (id: number, field: keyof Omit<PermissionRow, 'id' | 'module'>) => {
    setPermissionRows(permissionRows.map(row => row.id === id ? { ...row, [field]: !row[field] } : row));
  };

  const handleModuleChange = (id: number, newModule: string) => {
    setPermissionRows(permissionRows.map(row => row.id === id ? { ...row, module: newModule } : row));
  };

  const handleSaveChanges = async () => {
    if(!roleId) return;
    setSaving(true);

    const newPermissions = permissionRows.reduce((acc, row) => {
        if (row.module) {
            acc[row.module] = { leer: row.leer, crear: row.crear, editar: row.editar, eliminar: row.eliminar };
        }
        return acc;
    }, {} as Role['permissions']);

    try {
        const roleDocRef = doc(db, 'roles', roleId);
        await updateDoc(roleDocRef, { permissions: newPermissions });
        setSnackbar({ open: true, message: 'Permisos actualizados con éxito', severity: 'success' });
        setTimeout(() => navigate('/admin/roles'), 1500);
    } catch (e) {
        console.error(e);
        setSnackbar({ open: true, message: 'Error al guardar los cambios.', severity: 'error' });
    } finally {
        setSaving(false);
    }
  };

  const unassignedModules = AVAILABLE_MODULES.filter(m => !permissionRows.some(r => r.module === m));

  if (loading) return <CircularProgress sx={{ display: 'block', margin: 'auto', mt: 5 }} />;
  if (error) return <Alert severity="error" sx={{m: 2}}>{error}</Alert>
  if (!canEditRoles) return <Alert severity="error" sx={{m: 2}}>No tienes permiso para editar roles.</Alert>

  return (
    <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
      <Paper sx={{ p: { xs: 2, sm: 4 } }}>
        <Typography variant="h4" gutterBottom>Editando Rol: <strong>{role?.nombre_rol}</strong></Typography>
        <Typography color="textSecondary" sx={{ mb: 3 }}>{role?.descripcion}</Typography>
        
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h6">Permisos por Módulo</Typography>
            <Button variant="outlined" startIcon={<AddCircleOutline />} onClick={handleAddRow} disabled={unassignedModules.length === 0}>
                Añadir Módulo
            </Button>
        </Box>

        <TableContainer>
            <Table>
                <TableHead>
                    <TableRow>
                        <TableCell sx={{fontWeight: 'bold', width: '25%'}}>Módulo</TableCell>
                        <TableCell align="center">Ver</TableCell><TableCell align="center">Crear</TableCell>
                        <TableCell align="center">Editar</TableCell><TableCell align="center">Eliminar</TableCell>
                        <TableCell align="center">Acción</TableCell>
                    </TableRow>
                </TableHead>
                <TableBody>
                    {permissionRows.map(row => (
                        <TableRow key={row.id}>
                            <TableCell>
                                <FormControl fullWidth size="small">
                                    <Select value={row.module} onChange={(e) => handleModuleChange(row.id, e.target.value)}>
                                        {row.module && <MenuItem value={row.module}><em>{row.module}</em></MenuItem>}
                                        {unassignedModules.map(m => <MenuItem key={m} value={m}>{m}</MenuItem>)}
                                    </Select>
                                </FormControl>
                            </TableCell>
                            <TableCell align="center"><Switch checked={row.leer} onChange={() => handleSwitchChange(row.id, 'leer')} /></TableCell>
                            <TableCell align="center"><Switch checked={row.crear} onChange={() => handleSwitchChange(row.id, 'crear')} /></TableCell>
                            <TableCell align="center"><Switch checked={row.editar} onChange={() => handleSwitchChange(row.id, 'editar')} /></TableCell>
                            <TableCell align="center"><Switch checked={row.eliminar} onChange={() => handleSwitchChange(row.id, 'eliminar')} /></TableCell>
                            <TableCell align="center"><IconButton color="error" onClick={() => handleRemoveRow(row.id)}><DeleteOutline /></IconButton></TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </TableContainer>

        <Box sx={{ mt: 4, display: 'flex', justifyContent: 'flex-end' }}>
          <Button variant="outlined" onClick={() => navigate('/admin/roles')} sx={{ mr: 2 }} disabled={saving}>Cancelar</Button>
          <Button variant="contained" onClick={handleSaveChanges} disabled={saving}>
            {saving ? <CircularProgress size={24} /> : 'Guardar Permisos'}
          </Button>
        </Box>
      </Paper>
      <Snackbar open={snackbar.open} autoHideDuration={6000} onClose={() => setSnackbar({...snackbar, open: false})} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
        <Alert onClose={() => setSnackbar({...snackbar, open: false})} severity={snackbar.severity} sx={{ width: '100%' }}>
            {snackbar.message}
        </Alert>
      </Snackbar>
    </Container>
  );
};

export default RoleDetailsPage;
