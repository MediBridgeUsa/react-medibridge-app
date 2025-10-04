
import React, { useState } from 'react';
import { useFormik } from 'formik';
import { toFormikValidationSchema } from 'zod-formik-adapter';
import { z } from 'zod';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import { doc, setDoc } from 'firebase/firestore';
import {
  Container,
  Box,
  TextField,
  Button,
  Paper,
  Grid,
  Link as MuiLink,
  Alert,
  CircularProgress,
  Typography,
  useTheme,
} from '@mui/material';
import { auth, db } from '../firebase';
import { mapAuthCodeToMessage } from '../utils/firebaseErrors'; // <-- Importar la nueva función

const signupSchema = z.object({
  displayName: z.string().min(3, "El nombre debe tener al menos 3 caracteres"),
  email: z.string().email("La dirección de correo electrónico no es válida"),
  password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres"),
});

// Type guard para verificar si es un error con `code`
function isFirebaseError(err: unknown): err is { code: string; message: string } {
  return typeof err === 'object' && err !== null && 'code' in err && 'message' in err;
}

const SignupPage: React.FC = () => {
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const theme = useTheme();

  const formik = useFormik({
    initialValues: {
      displayName: '',
      email: '',
      password: '',
    },
    validationSchema: toFormikValidationSchema(signupSchema),
    onSubmit: async (values, { setSubmitting }) => {
      setError(null);
      try {
        const userCredential = await createUserWithEmailAndPassword(auth, values.email, values.password);
        const user = userCredential.user;
        await setDoc(doc(db, 'users', user.uid), {
          displayName: values.displayName,
          email: values.email,
          role: 'no_asignado',
          status: 'Pendiente',
          uid_company: null,
        });
        navigate('/');
      } catch (err: unknown) {
        if (isFirebaseError(err)) {
          // Usar la función de mapeo para obtener el mensaje
          const friendlyMessage = mapAuthCodeToMessage(err.code);
          setError(friendlyMessage);
          console.error("Firebase Auth Error:", err.code, err.message); // Log para desarrolladores
        } else {
          // Manejo de errores no esperados
          setError("Ocurrió un error inesperado al crear la cuenta.");
          console.error("Unknown Error:", err);
        }
      } finally {
        setSubmitting(false);
      }
    },
  });

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: `linear-gradient(135deg, ${theme.palette.secondary.dark} 0%, ${theme.palette.primary.main} 100%)`,
      }}
    >
      <Container component="main" maxWidth="xs">
        <Paper 
          elevation={10} 
          sx={{
            p: 4, 
            borderRadius: '16px',
            backdropFilter: 'blur(8px)', 
            backgroundColor: 'rgba(255, 255, 255, 0.9)'
          }}>
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
            }}
          >
            <img src="/logo.png" alt="Logo" style={{ height: '70px', marginBottom: '20px' }} />
            <Typography component="h1" variant="h5">
              Crear una Cuenta
            </Typography>
            
            {error && <Alert severity="error" sx={{ width: '100%', mt: 2 }}>{error}</Alert>}

            <Box component="form" onSubmit={formik.handleSubmit} sx={{ mt: 1 }}>
            <TextField
                margin="normal"
                required
                fullWidth
                id="displayName"
                label="Nombre Completo"
                name="displayName"
                autoComplete="name"
                value={formik.values.displayName}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.displayName && Boolean(formik.errors.displayName)}
                helperText={formik.touched.displayName && formik.errors.displayName}
              />
              <TextField
                margin="normal"
                required
                fullWidth
                id="email"
                label="Correo Electrónico"
                name="email"
                autoComplete="email"
                value={formik.values.email}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.email && Boolean(formik.errors.email)}
                helperText={formik.touched.email && formik.errors.email}
              />
              <TextField
                margin="normal"
                required
                fullWidth
                name="password"
                label="Contraseña"
                type="password"
                id="password"
                autoComplete="new-password"
                value={formik.values.password}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.password && Boolean(formik.errors.password)}
                helperText={formik.touched.password && formik.errors.password}
              />
              <Button
                type="submit"
                fullWidth
                variant="contained"
                sx={{ mt: 3, mb: 2, py: 1.5 }}
                disabled={formik.isSubmitting}
              >
                {formik.isSubmitting ? <CircularProgress size={24} /> : 'Registrarse'}
              </Button>
              
              <Grid container justifyContent="flex-end">
                <Grid item>
                  <MuiLink component={RouterLink} to="/login" variant="body2">
                    ¿Ya tienes una cuenta? Inicia sesión
                  </MuiLink>
                </Grid>
              </Grid>
            </Box>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
};

export default SignupPage;
