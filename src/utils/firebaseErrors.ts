
// src/utils/firebaseErrors.ts

/**
 * Maps Firebase Authentication error codes to user-friendly Spanish messages.
 * @param {string} code The error code from a Firebase Auth exception.
 * @returns {string} A user-friendly error message.
 */
export function mapAuthCodeToMessage(code: string): string {
    switch (code) {
        case "auth/email-already-in-use":
            return "Esta dirección de correo electrónico ya está en uso por otra cuenta.";
        case "auth/invalid-email":
            return "El formato del correo electrónico proporcionado no es válido.";
        case "auth/weak-password":
            return "La contraseña es demasiado débil. Debe tener al menos 6 caracteres.";
        case "auth/user-not-found":
        case "auth/wrong-password":
        case "auth/invalid-credential":
            return "Credenciales incorrectas. Por favor, verifica tu correo y contraseña.";
        case "auth/operation-not-allowed":
            return "El inicio de sesión con correo y contraseña no está habilitado.";
        case "auth/user-disabled":
            return "Este usuario ha sido deshabilitado. Por favor, contacta a soporte.";
        default:
            return "Ocurrió un error inesperado. Por favor, inténtalo de nuevo más tarde.";
    }
}
