import React from 'react';
import { Box, Button, Container, Paper, Typography, Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';

const CompaniesPage: React.FC = () => {
  // Estado y lógica para obtener y mostrar las compañías irá aquí

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">Gestión de Compañías</Typography>
        <Button variant="contained" startIcon={<AddIcon />}>
          Registrar Compañía
        </Button>
      </Box>
      <Paper>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: 'bold' }}>Nombre de la Compañía</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Fecha de Creación</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }} align="right">Acciones</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {/* Aquí se mapearán las compañías */}
              <TableRow>
                <TableCell colSpan={3} align="center">Cargando compañías...</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </Container>
  );
};

export default CompaniesPage;
