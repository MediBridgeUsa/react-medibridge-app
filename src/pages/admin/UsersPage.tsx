
import React, { useState, useEffect, useContext } from 'react';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { db } from '../../firebase';
import { AuthContext } from '../../context/AuthContext.tsx';
import type { AuthContextType, EnrichedUser } from '../../context/AuthContext.tsx';
import type { Role } from './RolesPage';
import { 
  Container, Paper, Typography, CircularProgress, Tooltip, Link,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, IconButton, Chip
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import UserFormDialog from '../../components/UserFormDialog';

const UsersPage: React.FC = () => {
  // Correctly using the context with a type assertion, guarded by AuthWrapper/AuthProvider
  const { userData, permissions: userPermissions } = useContext(AuthContext) as AuthContextType;
  const [users, setUsers] = useState<EnrichedUser[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<EnrichedUser | null>(null);

  const canUpdate = userPermissions?.usuarios?.editar ?? false;

  useEffect(() => {
    if (!userData?.uid_company) {
      setLoading(false);
      return;
    }

    const companyId = userData.uid_company;

    // Subscribe to users of the same company
    const usersUnsubscribe = onSnapshot(query(collection(db, 'users'), where("uid_company", "==", companyId)), 
      (snapshot) => {
        const usersData = snapshot.docs.map(doc => ({ ...doc.data(), uid: doc.id }) as EnrichedUser);
        setUsers(usersData);
        if(loading) setLoading(false);
      }, 
      (error) => {
        console.error("Error fetching users: ", error);
        if(loading) setLoading(false);
      });

    // Subscribe to roles of the same company
    const rolesUnsubscribe = onSnapshot(query(collection(db, 'roles'), where("uid_company", "==", companyId)), 
      (snapshot) => {
        const rolesData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }) as Role);
        setRoles(rolesData);
      }, 
      (error) => console.error("Error fetching roles: ", error));

    return () => {
      usersUnsubscribe();
      rolesUnsubscribe();
    };
  }, [userData?.uid_company, loading]);

  const handleOpenDialog = (user: EnrichedUser) => {
    setSelectedUser(user);
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setSelectedUser(null);
  };

  const statusColors: { [key: string]: 'success' | 'warning' | 'default' | 'error' } = {
    aprobado: 'success',
    pre_aprobado: 'warning',
    Pendiente: 'default',
    rechazado: 'error'
  };

  if (loading) {
    return <CircularProgress sx={{ display: 'block', margin: 'auto', mt: 5 }} />;
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" sx={{mb: 3}}>Gestión de Usuarios</Typography>
      <Paper>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Usuario</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Rol Asignado</TableCell>
                <TableCell>Estado</TableCell>
                <TableCell align="right">Acciones</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {users.map((user) => (
                <TableRow key={user.uid} hover>
                  <TableCell>{user.displayName || 'N/A'}</TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell>
                    {user.role ? 
                      <Link component="a" sx={{cursor: 'pointer'}}>{user.role}</Link> : 
                      <Typography variant="caption" color="textSecondary">Sin rol</Typography>}
                  </TableCell>
                  <TableCell>
                    <Chip label={user.status} color={statusColors[user.status] || 'default'} size="small"/>
                  </TableCell>
                  <TableCell align="right">
                    {canUpdate && (
                      <Tooltip title="Editar Usuario">
                        <IconButton color="primary" onClick={() => handleOpenDialog(user)}>
                          <EditIcon />
                        </IconButton>
                      </Tooltip>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
      
      {dialogOpen && (
        <UserFormDialog 
          open={dialogOpen} 
          onClose={handleCloseDialog} 
          user={selectedUser}
          roles={roles}
        />
      )}
      
    </Container>
  );
};

export default UsersPage;
