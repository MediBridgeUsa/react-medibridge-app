
import React, { useState, useEffect } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, Grid } from '@mui/material';
import type { Role } from '../pages/admin/RolesPage';

interface RoleFormDialogProps {
  open: boolean;
  onClose: () => void;
  onSave: (roleData: { nombre_rol: string; descripcion: string }) => Promise<void>;
  role: Role | null; 
  existingRoles: Role[];
}

const RoleFormDialog: React.FC<RoleFormDialogProps> = ({ open, onClose, onSave, role, existingRoles }) => {
  const [nombreRol, setNombreRol] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [error, setError] = useState('');

  const isNew = role === null;

  useEffect(() => {
    if (open) {
      if (isNew) {
        setNombreRol('');
        setDescripcion('');
      } else if(role) {
        setNombreRol(role.nombre_rol);
        setDescripcion(role.descripcion);
      }
      setError('');
    }
  }, [role, isNew, open]);

  const validateAndSave = async () => {
    const trimmedName = nombreRol.trim();
    if (!trimmedName || !descripcion.trim()) {
      setError('El nombre del rol y la descripción son obligatorios.');
      return;
    }
    if (trimmedName.includes(' ')) {
      setError('El nombre del rol no puede contener espacios.');
      return;
    }
    if (existingRoles.some(r => r.nombre_rol.toLowerCase() === trimmedName.toLowerCase() && (isNew || r.id !== role!.id))) {
        setError('Ya existe un rol con este nombre en la compañía.');
        return;
    }

    await onSave({ nombre_rol: trimmedName, descripcion });
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{isNew ? 'Crear Nuevo Rol' : `Editar Rol`}</DialogTitle>
      <DialogContent sx={{ pt: '16px !important' }}>
        <Grid container spacing={2}>
          <Grid item xs={12}>
            <TextField
              autoFocus
              margin="dense"
              label="Nombre del Rol (una sola palabra)"
              fullWidth
              value={nombreRol}
              onChange={(e) => setNombreRol(e.target.value)}
              error={!!error}
              helperText={error || 'Ej: Medico, Admin, Enfermero'}
              disabled={!isNew} // Role name cannot be changed after creation
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              margin="dense"
              label="Descripción del Rol"
              fullWidth
              multiline
              rows={3}
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
            />
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancelar</Button>
        <Button onClick={validateAndSave} variant="contained">Guardar</Button>
      </DialogActions>
    </Dialog>
  );
};

export default RoleFormDialog;
