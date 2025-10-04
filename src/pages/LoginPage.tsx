
import React, { useState } from 'react';
import { useFormik } from 'formik';
import { toFormikValidationSchema } from 'zod-formik-adapter';
import { z } from 'zod';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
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
  useTheme
} from '@mui/material';
import { auth } from '../firebase';
import { mapAuthCodeToMessage } from '../utils/firebaseErrors'; // <-- Importar la nueva función

const loginSchema = z.object({
  email: z.string().email("La dirección de correo electrónico no es válida"),
  password: z.string().min(1, "La contraseña es obligatoria"),
});

// Type guard para verificar si es un error con `code`
function isFirebaseError(err: unknown): err is { code: string; message: string } {
  return typeof err === 'object' && err !== null && 'code' in err && 'message' in err;
}

const LoginPage: React.FC = () => {
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const theme = useTheme();

  const formik = useFormik({
    initialValues: {
      email: '',
      password: '',
    },
    validationSchema: toFormikValidationSchema(loginSchema),
    onSubmit: async (values, { setSubmitting }) => {
      setError(null);
      try {
        await signInWithEmailAndPassword(auth, values.email, values.password);
        navigate('/');
      } catch (err: unknown) {
        if (isFirebaseError(err)) {
          // Usar la función de mapeo para obtener el mensaje
          const friendlyMessage = mapAuthCodeToMessage(err.code);
          setError(friendlyMessage);
          console.error("Firebase Auth Error:", err.code, err.message); // Log para desarrolladores
        } else {
          // Manejo de errores no esperados
          setError("Ocurrió un error inesperado al intentar iniciar sesión.");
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
        background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.dark} 100%)`,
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
              Iniciar Sesión
            </Typography>
            
            {error && <Alert severity="error" sx={{ width: '100%', mt: 2 }}>{error}</Alert>}

            <Box component="form" onSubmit={formik.handleSubmit} sx={{ mt: 1 }}>
              <TextField
                margin="normal"
                required
                fullWidth
                id="email"
                label="Correo Electrónico"
                name="email"
                autoComplete="email"
                autoFocus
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
                autoComplete="current-password"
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
                {formik.isSubmitting ? <CircularProgress size={24} /> : 'Entrar'}
              </Button>
              
              <Grid container>
                <Grid item xs>
                  {/* Link to forgot password can be added here */}
                </Grid>
                <Grid item>
                  <MuiLink component={RouterLink} to="/signup" variant="body2">
                    {"¿No tienes una cuenta? Regístrate"}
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

export default LoginPage;
