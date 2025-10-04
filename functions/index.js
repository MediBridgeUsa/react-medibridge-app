
const functions = require("firebase-functions");
const admin = require("firebase-admin");

admin.initializeApp();

exports.setUserRole = functions.https.onCall(async (data, context) => {
  // 1. Verificar que el usuario que llama a la función está autenticado.
  if (!context.auth) {
    throw new functions.https.HttpsError(
      "unauthenticated",
      "You must be authenticated to call this function."
    );
  }

  // 2. Verificar que el usuario que llama tiene el rol de 'admin' o 'superadmin'.
  // Esta es la capa de seguridad clave. Leemos el Custom Claim del *invocador*.
  const actorRole = context.auth.token.role;
  if (actorRole !== "admin" && actorRole !== "superadmin") {
    throw new functions.https.HttpsError(
      "permission-denied",
      "You do not have permission to perform this action."
    );
  }

  // 3. Validar los datos de entrada (el uid y el rol a asignar).
  const { uid, role } = data;
  if (!uid || !role) {
    throw new functions.https.HttpsError(
      "invalid-argument",
      'The function must be called with two arguments: "uid" and "role".'
    );
  }

  try {
    // 4. Asignar el Custom Claim al usuario objetivo.
    // Esta operación solo puede ser realizada por el Admin SDK en el backend.
    await admin.auth().setCustomUserClaims(uid, { role: role });

    // 5. Opcional: Actualizar también el rol en el documento de Firestore para consistencia.
    // Esto es útil para que otros usuarios (como admins) puedan ver el rol fácilmente en la UI.
    await admin.firestore().collection("users").doc(uid).update({ role: role });

    return { 
        status: "success", 
        message: `Successfully set user ${uid} to role ${role}.` 
    };

  } catch (error) {
    console.error("Error setting custom claim:", error);
    throw new functions.https.HttpsError(
      "internal",
      "An internal error occurred while setting the user role."
    );
  }
});
