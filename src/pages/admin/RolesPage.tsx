
import React, { useState, useEffect } from 'react';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import { collection, onSnapshot, query, where, doc, deleteDoc, setDoc, getDoc } from 'firebase/firestore';
import { db } from '../../firebase';
import { useAuth } from '../../context/AuthContext';
import {
  Box, Button, Container, Paper, Typography, CircularProgress,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, IconButton, Tooltip, Link
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import RoleFormDialog from '../../components/RoleFormDialog';

// Updated interface to use 'permisos' to match Firestore data
export interface Role {
  id: string;
  nombre_rol: string;
  descripcion: string;
  uid_company: string;
  permisos: { [key: string]: { crear: boolean; leer: boolean; editar: boolean; eliminar: boolean; } };
}

const RolesPage: React.FC = () => {
  const navigate = useNavigate();
  const { userData, permissions: userPermissions } = useAuth();
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);

  const canCreate = userPermissions?.roles?.crear ?? false;
  const canUpdate = userPermissions?.roles?.editar ?? false;
  const canDelete = userPermissions?.roles?.eliminar ?? false;

  useEffect(() => {
    // Ensures the superadmin role is correctly configured in Firestore
    const ensureSuperAdminRole = async () => {
      if (userData?.role !== 'superadmin') return;

      const roleId = `8ZL0zv9bKLdBgybK35KS_superadmin`;
      const roleDocRef = doc(db, 'roles', roleId);
      const docSnap = await getDoc(roleDocRef);

      if (!docSnap.exists()) {
        const dataToSave = {
          createdAt: new Date().toISOString(),
          nombre_rol: "superadmin",
          descripcion: "Rol con acceso total a todas las funciones del sistema.",
          // Standardized to 'permisos'
          permisos: {
            pacientes: { crear: true, editar: true, eliminar: true, leer: true },
            reportes: { crear: true, editar: true, eliminar: true, leer: true },
            roles: { crear: true, editar: true, eliminar: true, leer: true },
            usuarios: { crear: true, editar: true, eliminar: true, leer: true },
            companies: { crear: true, editar: true, eliminar: true, leer: true },
            perfil: { crear: true, editar: true, eliminar: true, leer: true },
          },
          uid_company: "8ZL0zv9bKLdBgybK35KS",
          user_creator: userData.uid,
        };
        await setDoc(roleDocRef, dataToSave);
        console.log("Superadmin role document automatically created with 'permisos' field.");
      }
    };

    ensureSuperAdminRole();

    if (!userData?.uid_company) {
      setLoading(false);
      return;
    }

    const q = query(collection(db, 'roles'), where("uid_company", "==", userData.uid_company));
    const unsubscribe = onSnapshot(q, 
      (snapshot) => {
        const rolesData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Role));
        setRoles(rolesData);
        setLoading(false);
      }, 
      (error) => {
        console.error("Error fetching roles: ", error);
        setLoading(false);
      });

    return () => unsubscribe();
  }, [userData]);

  const handleOpenDialog = (role: Role | null = null) => {
    setSelectedRole(role);
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setSelectedRole(null);
  };

  const handleSaveRole = async (roleData: { nombre_rol: string, descripcion: string }) => {
    if (!userData?.uid_company) return;

    const formattedRoleName = roleData.nombre_rol.trim().toLowerCase().replace(/\s+/g, '_');

    if (selectedRole) { // Update existing role's description
        const roleDocRef = doc(db, 'roles', selectedRole.id);
        await setDoc(roleDocRef, { descripcion: roleData.descripcion }, { merge: true });
    } else { // Create new role
        const roleId = `${userData.uid_company}_${formattedRoleName}`;
        const roleDocRef = doc(db, 'roles', roleId);
        const dataToSave = {
            nombre_rol: formattedRoleName,
            descripcion: roleData.descripcion,
            uid_company: userData.uid_company,
            permisos: {}, // Initialize with the correct 'permisos' field
            createdAt: new Date().toISOString(),
            user_creator: userData.uid,
        };
        await setDoc(roleDocRef, dataToSave);
        navigate(`/admin/roles/detalle/${roleId}`);
    }
  };

  const handleDeleteRole = async (roleId: string, roleName: string) => {
    if (window.confirm(`¿Estás seguro de que quieres eliminar el rol "${roleName}"? Esta acción no se puede deshacer.`)) {
      await deleteDoc(doc(db, 'roles', roleId));
    }
  };

  if (loading) {
    return <CircularProgress sx={{ display: 'block', margin: 'auto', mt: 5 }} />;
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">Gestión de Roles</Typography>
        {canCreate && (
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => handleOpenDialog()}>
            Crear Rol
          </Button>
        )}
      </Box>
      <Paper>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell sx={{fontWeight: 'bold'}}>Nombre del Rol</TableCell>
                <TableCell sx={{fontWeight: 'bold'}}>Descripción</TableCell>
                <TableCell sx={{fontWeight: 'bold'}} align="right">Acciones</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {roles.length === 0 ? (
                <TableRow><TableCell colSpan={3} align="center">No se han creado roles para esta compañía.</TableCell></TableRow>
              ) : roles.map((role) => (
                <TableRow key={role.id} hover>
                  <TableCell>
                    {(canUpdate || canCreate) ? (
                        <Link component={RouterLink} to={`/admin/roles/detalle/${role.id}`} sx={{cursor: 'pointer'}}>
                            {role.nombre_rol}
                        </Link>
                    ) : (
                        role.nombre_rol
                    )}
                  </TableCell>
                  <TableCell>{role.descripcion}</TableCell>
                  <TableCell align="right">
                    {canUpdate && <Tooltip title="Editar Descripción"><IconButton color="primary" onClick={() => handleOpenDialog(role)}><EditIcon /></IconButton></Tooltip>}
                    {canDelete && role.nombre_rol !== 'superadmin' && <Tooltip title="Eliminar Rol"><IconButton color="error" onClick={() => handleDeleteRole(role.id, role.nombre_rol)}><DeleteIcon /></IconButton></Tooltip>}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
      
      <RoleFormDialog 
        open={dialogOpen}
        onClose={handleCloseDialog} 
        onSave={handleSaveRole} 
        role={selectedRole} 
        existingRoles={roles}
      />
      
    </Container>
  );
};

export default RolesPage;
