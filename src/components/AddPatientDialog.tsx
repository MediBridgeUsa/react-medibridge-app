
import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Grid,
  MenuItem,
  Typography,
  Divider
} from '@mui/material';
import type { PatientData } from '../pages/PatientsPage';

interface AddPatientDialogProps {
  open: boolean;
  onClose: () => void;
  onAddPatient: (patient: PatientData) => void;
}

const initialState: PatientData = {
  nombreCompleto: '',
  fechaNacimiento: '',
  genero: 'Masculino',
  tipoDocumento: 'Cédula',
  numeroDocumento: '',
  telefono: '',
  correoElectronico: '',
  direccion: '',
  informacionMedica: {
    alergias: '',
    enfermedadesCronicas: '',
    medicamentosActuales: '',
  },
};

const AddPatientDialog: React.FC<AddPatientDialogProps> = ({ open, onClose, onAddPatient }) => {
  const [patient, setPatient] = useState<PatientData>(initialState);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    setPatient({ ...patient, [name]: value });
  };

  const handleNestedChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    const [parent, child] = name.split('.');
    setPatient(prevState => ({
        ...prevState,
        [parent]: {
            ...(prevState[parent as keyof typeof prevState] as object),
            [child]: value
        }
    }));
  };

  const handleAdd = () => {
    onAddPatient(patient);
    setPatient(initialState); // Reset form
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>Añadir Nuevo Paciente</DialogTitle>
      <DialogContent>
        <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>Información Personal</Typography>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6}><TextField fullWidth label="Nombre Completo" name="nombreCompleto" value={patient.nombreCompleto} onChange={handleChange} /></Grid>
          <Grid item xs={12} sm={6}><TextField fullWidth label="Fecha de Nacimiento" name="fechaNacimiento" type="date" value={patient.fechaNacimiento} onChange={handleChange} InputLabelProps={{ shrink: true }} /></Grid>
          <Grid item xs={12} sm={6}><TextField select fullWidth label="Género" name="genero" value={patient.genero} onChange={handleChange}><MenuItem value="Masculino">Masculino</MenuItem><MenuItem value="Femenino">Femenino</MenuItem><MenuItem value="Otro">Otro</MenuItem></TextField></Grid>
          <Grid item xs={12} sm={6}><TextField select fullWidth label="Tipo de Documento" name="tipoDocumento" value={patient.tipoDocumento} onChange={handleChange}><MenuItem value="Cédula">Cédula</MenuItem><MenuItem value="Pasaporte">Pasaporte</MenuItem><MenuItem value="Otro">Otro</MenuItem></TextField></Grid>
          <Grid item xs={12} sm={6}><TextField fullWidth label="Número de Documento" name="numeroDocumento" value={patient.numeroDocumento} onChange={handleChange} /></Grid>
          <Grid item xs={12} sm={6}><TextField fullWidth label="Teléfono" name="telefono" value={patient.telefono} onChange={handleChange} /></Grid>
          <Grid item xs={12}><TextField fullWidth label="Correo Electrónico" name="correoElectronico" value={patient.correoElectronico} onChange={handleChange} /></Grid>
          <Grid item xs={12}><TextField fullWidth label="Dirección" name="direccion" value={patient.direccion} onChange={handleChange} /></Grid>
        </Grid>
        
        <Divider sx={{ my: 3 }} />

        <Typography variant="h6" gutterBottom>Información Médica</Typography>
        <Grid container spacing={2}>
            <Grid item xs={12}><TextField fullWidth label="Alergias Conocidas" name="informacionMedica.alergias" value={patient.informacionMedica.alergias} onChange={handleNestedChange} multiline rows={3} /></Grid>
            <Grid item xs={12}><TextField fullWidth label="Enfermedades Crónicas" name="informacionMedica.enfermedadesCronicas" value={patient.informacionMedica.enfermedadesCronicas} onChange={handleNestedChange} multiline rows={3} /></Grid>
            <Grid item xs={12}><TextField fullWidth label="Medicamentos Actuales" name="informacionMedica.medicamentosActuales" value={patient.informacionMedica.medicamentosActuales} onChange={handleNestedChange} multiline rows={3} /></Grid>
        </Grid>

      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancelar</Button>
        <Button onClick={handleAdd} variant="contained">Añadir Paciente</Button>
      </DialogActions>
    </Dialog>
  );
};

export default AddPatientDialog;
