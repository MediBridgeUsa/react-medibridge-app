
import React, { useState, useEffect } from 'react';
import {
    Dialog, DialogTitle, DialogContent, DialogActions, Button, 
    TextField, FormControl, InputLabel, Select, MenuItem, Grid, 
    CircularProgress, Alert
} from '@mui/material';
import type { SelectChangeEvent } from '@mui/material';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { doc, setDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../context/AuthContext';
import type { EnrichedUser, UserData } from '../context/AuthContext';
import type { Role } from '../pages/admin/RolesPage';

interface UserFormDialogProps {
  open: boolean;
  onClose: () => void;
  user: EnrichedUser | null; 
  roles: Role[];
}

// Updated FormData to include role_uid
interface FormData {
    displayName: string;
    role: string;
    role_uid: string; 
    status: UserData['status'];
}

const UserFormDialog: React.FC<UserFormDialogProps> = ({ open, onClose, user, roles }) => {
  const queryClient = useQueryClient();
  const { userData: currentUser } = useAuth();

  const [formData, setFormData] = useState<FormData>({
    displayName: '',
    role: '',
    role_uid: '', // Initialize role_uid
    status: 'Pendiente',
  });

  useEffect(() => {
    if (open && user) {
      setFormData({
        displayName: user.displayName || '',
        role: user.role || '',
        role_uid: user.role_uid || '', // Set role_uid from user data
        status: user.status || 'Pendiente',
      });
    } else if (open && !user) {
        // Reset form for a new user
        setFormData({ displayName: '', role: '', role_uid: '', status: 'Pendiente' });
    }
  }, [user, open]);

  const updateUserMutation = useMutation({
    mutationFn: (newData: Partial<FormData>) => {
        if (!user || !currentUser?.uid_company) {
            throw new Error("User or company information is missing.");
        }
        const userDocRef = doc(db, `users`, user.uid);
        // Ensure both role and role_uid are saved
        return setDoc(userDocRef, newData, { merge: true });
    },
    onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['company-users', currentUser?.uid_company] });
        onClose();
    },
    onError: (error) => {
        console.error("Error updating user:", error);
    }
  });

  const handleTextChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // Handle role selection to save both name and uid
  const handleRoleChange = (e: SelectChangeEvent<string>) => {
    const roleId = e.target.value;
    const selectedRole = roles.find(r => r.id === roleId);
    if (selectedRole) {
      setFormData(prev => ({
        ...prev,
        role_uid: selectedRole.id,
        role: selectedRole.nombre_rol,
      }));
    }
  };
  
  const handleStatusChange = (e: SelectChangeEvent<string>) => {
    const { value } = e.target;
    setFormData(prev => ({ ...prev, status: value as UserData['status'] }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Construct payload to ensure all relevant fields are sent
    const payload = {
        displayName: formData.displayName,
        role: formData.role,
        role_uid: formData.role_uid,
        status: formData.status
    }
    updateUserMutation.mutate(payload);
  };

  const availableRoles = currentUser?.role === 'superadmin' ? roles : roles.filter(r => r.nombre_rol !== 'superadmin');

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
        <form onSubmit={handleSubmit}>
            <DialogTitle>Editar Usuario: {user?.displayName || user?.email}</DialogTitle>
            <DialogContent sx={{ pt: '16px !important' }}>
                {updateUserMutation.error && <Alert severity="error">{updateUserMutation.error.message}</Alert>}
                <Grid container spacing={2} sx={{mt: 1}}>
                    <Grid item xs={12}>
                        <TextField
                            label="Nombre Completo"
                            name="displayName"
                            fullWidth
                            value={formData.displayName}
                            onChange={handleTextChange}
                        />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                        <FormControl fullWidth>
                            <InputLabel id="role-select-label">Rol</InputLabel>
                            <Select
                                labelId="role-select-label"
                                label="Rol"
                                name="role_uid" // Bind to role_uid
                                value={formData.role_uid} // The value is now the role's unique ID
                                onChange={handleRoleChange} // Use the new specific handler
                            >
                                {availableRoles.map(r => <MenuItem key={r.id} value={r.id}>{r.nombre_rol}</MenuItem>)}
                            </Select>
                        </FormControl>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                        <FormControl fullWidth>
                            <InputLabel id="status-select-label">Estado</InputLabel>
                            <Select
                                labelId="status-select-label"
                                label="Estado"
                                name="status"
                                value={formData.status}
                                onChange={handleStatusChange}
                            >
                                <MenuItem value="Pendiente">Pendiente</MenuItem>
                                <MenuItem value="pre_aprobado">Pre-Aprobado</MenuItem>
                                <MenuItem value="aprobado">Aprobado</MenuItem>
                                <MenuItem value="rechazado">Rechazado</MenuItem>
                            </Select>
                        </FormControl>
                    </Grid>
                </Grid>
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>Cancelar</Button>
                <Button type="submit" variant="contained" disabled={updateUserMutation.isPending}>
                    {updateUserMutation.isPending ? <CircularProgress size={24} /> : 'Guardar Cambios'}
                </Button>
            </DialogActions>
        </form>
    </Dialog>
  );
};

export default UserFormDialog;
