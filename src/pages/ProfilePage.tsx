
import React, { useState, useEffect } from 'react';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../context/AuthContext'; // Correct: Use the new custom hook
import { Container, Paper, Typography, TextField, Button, Grid, Box, CircularProgress, Alert, Avatar, Chip } from '@mui/material';
import { useMutation } from '@tanstack/react-query';
import { motion } from 'framer-motion';

const ProfilePage: React.FC = () => {
  const { userData, loading: authLoading } = useAuth(); // Correctly and safely get context data
  const [formData, setFormData] = useState({ displayName: '' });
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    if (userData) {
      setFormData({ displayName: userData.displayName || '' });
    }
  }, [userData]);

  const mutation = useMutation({
    mutationFn: async (updatedData: typeof formData) => {
      if (!userData) throw new Error('User not found');
      const userDocRef = doc(db, 'users', userData.uid);
      await updateDoc(userDocRef, updatedData);
    },
    onSuccess: () => {
      setIsEditing(false);
      // Optionally, invalidate queries here if needed
    },
  });

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    mutation.mutate(formData);
  };

  if (authLoading || !userData) {
    return <CircularProgress sx={{ display: 'block', margin: 'auto', mt: 5 }} />;
  }

  const nameInitial = userData.displayName ? userData.displayName.charAt(0).toUpperCase() : (userData.email ? userData.email.charAt(0).toUpperCase() : ' ');

  return (
    <Container maxWidth="md">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <Paper sx={{ mt: 4, p: { xs: 2, sm: 4 }, borderRadius: 4, boxShadow: '0 10px 30px -5px rgba(0,0,0,0.1)' }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mb: 4 }}>
            <Avatar sx={{ width: 100, height: 100, mb: 2, bgcolor: 'primary.main', fontSize: '3rem' }}>{nameInitial}</Avatar>
            <Typography variant="h4" component="h1" fontWeight="bold">Mi Perfil</Typography>
            <Typography color="textSecondary">{userData.email}</Typography>
            <Chip label={userData.role} color="secondary" variant="filled" sx={{ mt: 1 }} />
          </Box>

          <form onSubmit={handleSubmit}>
            <Grid container spacing={3}>
                <Grid item xs={12}>
                    <TextField
                        fullWidth
                        label="Nombre Completo"
                        name="displayName"
                        value={formData.displayName}
                        onChange={handleInputChange}
                        disabled={!isEditing}
                        variant={isEditing ? "outlined" : "filled"}
                    />
                </Grid>
            </Grid>

            {mutation.isError && (
                <Alert severity="error" sx={{ mt: 2 }}>{mutation.error.message}</Alert>
            )}

            <Box sx={{ mt: 4, display: 'flex', justifyContent: 'flex-end' }}>
              {isEditing ? (
                <>
                  <Button onClick={() => setIsEditing(false)} sx={{ mr: 1 }}>Cancelar</Button>
                  <Button type="submit" variant="contained" disabled={mutation.isPending}>
                    {mutation.isPending ? <CircularProgress size={24} /> : 'Guardar Cambios'}
                  </Button>
                </>
              ) : (
                <Button variant="contained" onClick={() => setIsEditing(true)}>Editar Perfil</Button>
              )}
            </Box>
          </form>
        </Paper>
      </motion.div>
    </Container>
  );
};

export default ProfilePage;
