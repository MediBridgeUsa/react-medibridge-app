
import React, { useState, useEffect } from 'react';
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
import type { Patient, PatientData } from '../pages/PatientsPage';

interface EditPatientDialogProps {
  open: boolean;
  onClose: () => void;
  onUpdatePatient: (patient: PatientData) => void;
  patientData: Patient | null;
}

const EditPatientDialog: React.FC<EditPatientDialogProps> = ({ open, onClose, onUpdatePatient, patientData }) => {
  const [patient, setPatient] = useState<PatientData | null>(null);

  useEffect(() => {
    if (patientData) {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { id, ...dataToEdit } = patientData;
        setPatient(dataToEdit);
    } else {
        setPatient(null);
    }
  }, [patientData, open]);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    if(patient) {
        setPatient({ ...patient, [name]: value });
    }
  };

  const handleNestedChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    const [parent, child] = name.split('.');
     if(patient) {
        setPatient(prevState => (
            prevState ? {
            ...prevState,
            [parent]: {
                ...(prevState[parent as keyof typeof prevState] as object),
                [child]: value
            }
        } : null));
    }
  };

  const handleUpdate = () => {
    if (patient) {
      onUpdatePatient(patient);
      onClose();
    }
  };

  if (!patient) return null; // Don't render if no patient data

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>Editar Información del Paciente</DialogTitle>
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
        <Button onClick={handleUpdate} variant="contained">Guardar Cambios</Button>
      </DialogActions>
    </Dialog>
  );
};

export default EditPatientDialog;
