// Import the necessary functions from the Firebase SDKs
import { initializeApp } from "firebase/app";
import { getFirestore, doc, setDoc } from "firebase/firestore";

// Your web app's Firebase configuration (provided by you)
const firebaseConfig = {
  apiKey: "AIzaSyBiilfjRGmsA9NLW2HUjNgG65ktiCCum7M",
  authDomain: "medibridge-app.firebaseapp.com",
  projectId: "medibridge-app",
  storageBucket: "medibridge-app.firebasestorage.app",
  messagingSenderId: "674968126577",
  appId: "1:674968126577:web:46881d4560f1c0814047d0",
  measurementId: "G-ZL54EP02RD"
};

// Initialize Firebase
console.log("Inicializando Firebase...");
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
console.log("Conexión con Firestore establecida.");

// Data to be seeded
const roleId = '8ZL0zv9bKLdBgybK35KS_superadmin';
const roleData = {
    "nombre_rol": "superadmin",
    "uid_company": "8ZL0zv9bKLdBgybK35KS",
    "descripcion": "Administrador MediBridge",
    "user_creator": "inP7jZ1oY8O1sacwFY6RX02OGtj2",
    "createdAt": "2024-05-21T12:00:00.000Z",
    "permisos": {
        "pacientes": { "crear": true, "editar": true, "eliminar": true, "leer": true },
        "reportes": { "crear": true, "editar": true, "eliminar": true, "leer": true },
        "usuarios": { "crear": true, "editar": true, "eliminar": true, "leer": true },
        "roles": { "crear": true, "editar": true, "eliminar": true, "leer": true },
        "companies": { "crear": true, "editar": true, "eliminar": true, "leer": true },
        "perfil": { "crear": true, "editar": true, "eliminar": true, "leer": true }
    }
};

// Main function to run the seed
async function seedDatabase() {
  console.log(`Intentando escribir el documento con ID: ${roleId}`);
  
  try {
    const roleDocRef = doc(db, 'roles', roleId);
    await setDoc(roleDocRef, roleData);
    
    console.log("************************************************************");
    console.log("¡ÉXITO! El documento de rol ha sido creado en Firestore.");
    console.log("Por favor, recarga la aplicación Medibridge para ver los cambios.");
    console.log("************************************************************");
    
  } catch (error) {
    console.error("ERROR AL ESCRIBIR EN FIRESTORE:", error.message);
    console.error("Esto puede deberse a las reglas de seguridad de Firestore. Asegúrate de que permitan escrituras no autenticadas o desde el dominio esperado.");
  } finally {
      // This is needed to ensure the script doesn't hang
      // We will give a bit of time for logs to flush.
      setTimeout(() => process.exit(0), 2000);
  }
}

// Run the seed function
seedDatabase();
