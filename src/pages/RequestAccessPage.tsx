
import React, { useState, useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { db } from '../firebase';
import {
  collection,
  getDocs,
  doc,
  updateDoc,
} from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import {
  Container,
  Paper,
  Typography,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  CircularProgress,
  Box,
  Alert,
} from '@mui/material';
import { motion } from 'framer-motion';

// --- TYPE DEFINITIONS ---

interface Company {
  id: string;
  nombre_comercial: string;
}

interface Role {
  id: string;
  nombre_rol: string;
}

interface FormData {
    companyId: string;
    roleId: string;
}


// --- COMPONENT ---

const RequestAccessPage: React.FC = () => {
  const { user } = useAuth(); 
  const navigate = useNavigate();
  const { handleSubmit, control, formState: { errors } } = useForm<FormData>();

  const [companies, setCompanies] = useState<Company[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const companiesSnapshot = await getDocs(collection(db, 'companies'));
        const companiesList = companiesSnapshot.docs.map(doc => ({
          id: doc.id,
          nombre_comercial: doc.data().nombre_comercial,
        })) as Company[];
        setCompanies(companiesList);

        const rolesSnapshot = await getDocs(collection(db, 'roles'));
        const rolesList = rolesSnapshot.docs
          .map(doc => ({
            id: doc.id,
            nombre_rol: doc.data().nombre_rol,
          }) as Role)
          .filter(role => role.id !== 'superadmin' && role.id !== 'admin');
        setRoles(rolesList);

      } catch (err) {
        setError('Error al cargar los datos necesarios. Inténtalo de nuevo más tarde.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const onSubmit = async (data: FormData) => {
    if (!user) {
      setError('Debes iniciar sesión para enviar una solicitud.');
      return;
    }
    setIsSubmitting(true);
    setError(null);
    try {
      const userDocRef = doc(db, 'users', user.uid);
      await updateDoc(userDocRef, {
        uid_company: data.companyId,
        role: data.roleId,
        status: 'pre_aprobado',
      });
      navigate('/'); // Navigate back to dashboard to see the new status
    } catch (err) {
        setError('Ocurrió un error al enviar la solicitud.');
        console.error(err);
    } finally {
        setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 10 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Container maxWidth="sm">
       <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Paper elevation={6} sx={{ p: 4, mt: 8, borderRadius: 3 }}>
          <Typography variant="h5" component="h1" gutterBottom fontWeight="bold" textAlign="center">
            Solicitar Acceso a una Compañía
          </Typography>
          <Typography variant="body1" color="textSecondary" textAlign="center" mb={4}>
            Por favor, selecciona la compañía a la que deseas unirte y el rol que solicitas. Tu solicitud será revisada por un administrador.
          </Typography>
          <form onSubmit={handleSubmit(onSubmit)}>
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <FormControl fullWidth error={!!errors.companyId}>
                  <InputLabel id="company-select-label">Compañía</InputLabel>
                  <Controller
                    name="companyId"
                    control={control}
                    defaultValue=""
                    rules={{ required: 'Debes seleccionar una compañía' }}
                    render={({ field }) => (
                      <Select
                        labelId="company-select-label"
                        label="Compañía"
                        {...field}
                      >
                        {companies.map(company => (
                          <MenuItem key={company.id} value={company.id}>
                            {company.nombre_comercial}
                          </MenuItem>
                        ))}
                      </Select>
                    )}
                  />
                </FormControl>
                 {errors.companyId && <Typography color="error" variant="caption">{errors.companyId.message as string}</Typography>}
              </Grid>
              <Grid item xs={12}>
                <FormControl fullWidth error={!!errors.roleId}>
                  <InputLabel id="role-select-label">Rol Solicitado</InputLabel>
                  <Controller
                    name="roleId"
                    control={control}
                    defaultValue=""
                    rules={{ required: 'Debes seleccionar un rol' }}
                    render={({ field }) => (
                      <Select
                        labelId="role-select-label"
                        label="Rol Solicitado"
                        {...field}
                      >
                        {roles.map(role => (
                          <MenuItem key={role.id} value={role.id}>
                            {role.nombre_rol}
                          </MenuItem>
                        ))}
                      </Select>
                    )}
                  />
                </FormControl>
                 {errors.roleId && <Typography color="error" variant="caption">{errors.roleId.message as string}</Typography>}
              </Grid>
              {error && <Grid item xs={12}><Alert severity="error">{error}</Alert></Grid>}
              <Grid item xs={12}>
                <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                    <Button
                        type="submit"
                        fullWidth variant="contained"
                        sx={{ py: 1.5 }}
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? <CircularProgress size={24} color="inherit"/> : 'Enviar Solicitud'}
                    </Button>
                </motion.div>
              </Grid>
            </Grid>
          </form>
        </Paper>
      </motion.div>
    </Container>
  );
};

export default RequestAccessPage;
