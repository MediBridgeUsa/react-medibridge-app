
const admin = require('firebase-admin');
const serviceAccount = require('../superadmin_role.json');

// Initialize Firebase Admin SDK
try {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    databaseURL: `https://medibridge-app.firebaseio.com`
  });
} catch (error) {
  if (error.code !== 'app/duplicate-app') {
    console.error('Firebase admin initialization error', error);
    process.exit(1);
  }
}

const db = admin.firestore();

async function createSuperAdminRole() {
  const companyId = '8ZL0zv9bKLdBgybK35KS';
  const roleName = 'superadmin';
  const userId = 'inP7jZ1oY8O1sacwFY6RX02OGtj2';
  
  const roleId = `${companyId}_${roleName}`;
  const roleDocRef = db.collection('roles').doc(roleId);

  console.log(`Verificando si el rol '${roleId}' existe...`);

  const docSnap = await roleDocRef.get();

  if (docSnap.exists) {
    console.log(`El rol '${roleId}' ya existe. No se requiere ninguna acción.`);
    return;
  }

  console.log(`El rol '${roleId}' no existe. Creándolo ahora...`);

  const roleData = {
    nombre_rol: roleName,
    uid_company: companyId,
    descripcion: "Administrador total del sistema Medibridge con acceso a todas las funcionalidades.",
    user_creator: userId,
    createdAt: new Date().toISOString(),
    permisos: {
      pacientes: { crear: true, editar: true, eliminar: true, leer: true },
      reportes: { crear: true, editar: true, eliminar: true, leer: true },
      usuarios: { crear: true, editar: true, eliminar: true, leer: true },
      roles: { crear: true, editar: true, eliminar: true, leer: true },
      companies: { crear: true, editar: true, eliminar: true, leer: true },
      perfil: { crear: true, editar: true, eliminar: true, leer: true },
    }
  };

  try {
    await roleDocRef.set(roleData);
    console.log(`¡Éxito! El rol '${roleId}' ha sido creado correctamente en Firestore.`);
  } catch (error) {
    console.error(`Error al crear el rol '${roleId}':`, error);
    process.exit(1);
  }
}

createSuperAdminRole().then(() => {
  console.log('Proceso de reparación completado.');
  // Using a small delay to ensure logs are flushed before exiting.
  setTimeout(() => process.exit(0), 1000);
}).catch(error => {
    console.error('Ocurrió un error inesperado durante el script de reparación:', error);
    setTimeout(() => process.exit(1), 1000);
});
