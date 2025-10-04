import React, { useState } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, Box } from '@mui/material';

interface AddCompanyDialogProps {
  open: boolean;
  onClose: () => void;
  onSave: (companyName: string) => void;
}

const AddCompanyDialog: React.FC<AddCompanyDialogProps> = ({ open, onClose, onSave }) => {
  const [companyName, setCompanyName] = useState('');
  const [error, setError] = useState('');

  const handleSave = () => {
    if (!companyName.trim()) {
      setError('El nombre de la compañía no puede estar vacío.');
      return;
    }
    onSave(companyName.trim());
    handleClose();
  };

  const handleClose = () => {
    setCompanyName('');
    setError('');
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>Registrar Nueva Compañía</DialogTitle>
      <DialogContent>
        <Box sx={{ mt: 2 }}>
          <TextField
            autoFocus
            margin="dense"
            id="company-name"
            label="Nombre de la Compañía"
            type="text"
            fullWidth
            variant="outlined"
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            error={!!error}
            helperText={error}
          />
        </Box>
      </DialogContent>
      <DialogActions sx={{ p: '16px 24px' }}>
        <Button onClick={handleClose}>Cancelar</Button>
        <Button onClick={handleSave} variant="contained">Guardar</Button>
      </DialogActions>
    </Dialog>
  );
};

export default AddCompanyDialog;
