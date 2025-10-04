
# Blueprint: MediBridge - CRM para Clínicas

## Visión General

Este documento describe el plan de desarrollo y la arquitectura de **MediBridge**, un sistema de CRM (Customer Relationship Management) diseñado para clínicas. La aplicación utiliza React en el frontend y Firebase (Authentication y Firestore) como backend, con un enfoque en la seguridad, la modularidad y una experiencia de usuario fluida.

## Flujo de Registro y Acceso

El sistema gestiona el acceso de los usuarios a través de un flujo de estados bien definido.

1.  **Registro Inicial:**
    *   Un nuevo usuario se registra con **correo electrónico y contraseña**.
    *   Al registrarse, se crea una entrada en Firebase Authentication y un documento en la colección `users` de Firestore.
    *   **Estado Inicial**: El usuario comienza con `status: 'Pendiente'`, `role: 'no_asignado'`, y `uid_company: null`.

2.  **Solicitud de Acceso:**
    *   Al iniciar sesión, el usuario es redirigido a la página `/request-access`.
    *   Aquí, debe seleccionar la compañía a la que desea unirse y el rol que solicita.
    *   Al enviar la solicitud, su estado cambia a `status: 'pre_aprobado'`.

3.  **Aprobación del Administrador:**
    *   Un administrador de la compañía recibe la solicitud.
    *   Si la aprueba, el estado del usuario cambia a `status: 'aprobado'`, y su rol y compañía quedan asignados permanentemente. A partir de este momento, obtiene los permisos asociados a su rol.

## Roles de Usuario

El sistema se basa en un conjunto de roles predefinidos con responsabilidades claras.

*   `superadmin`: Control total sobre la plataforma. Puede gestionar compañías, usuarios de cualquier compañía y definir la estructura de los roles. Es el único que puede escribir en la colección `roles`.
*   `admin`: Rol de administrador a nivel de compañía. Puede gestionar usuarios, pacientes y ver reportes dentro de su propia compañía.
*   `medico`: Acceso a la gestión de pacientes (crear, leer, editar) y a la visualización de reportes.
*   `enfermero`: Rol de apoyo. Puede tener acceso de lectura a pacientes y reportes, y quizás permisos de edición limitados.
*   `asistente`: Rol con los permisos más restringidos, enfocado en tareas administrativas básicas.
*   `no_asignado`: Rol temporal para usuarios nuevos que aún no han sido aprobados. Tienen permisos mínimos, como ver y editar su propio perfil.

## Arquitectura de Seguridad y Permisos (RBAC/ABAC)

La seguridad es un pilar fundamental de MediBridge. Se ha implementado un sistema robusto que combina el Control de Acceso Basado en Roles (RBAC) y en Atributos (ABAC).

*   **Rutas Unificadas**: Todas las rutas de administración se han consolidado bajo el prefijo `/admin` (e.g., `/admin/users`, `/admin/roles`), creando una estructura de URL coherente y fácil de proteger.

*   **`AuthContext.tsx` como Fuente de Verdad**: Es el componente central que gestiona el estado de autenticación del usuario. Lee los datos del usuario y su rol desde Firestore y construye un objeto `permissions` que está disponible en toda la aplicación. Define un conjunto de `defaultPermissions` seguros para los usuarios con rol `no_asignado`, garantizando que nunca tengan acceso a datos sensibles.

*   **Reglas de Seguridad en `firestore.rules`**:
    *   Actúan como la última línea de defensa. Las reglas han sido refactorizadas para reflejar exactamente la lógica de permisos de la aplicación.
    *   Se utiliza una función `getPermissions()` que consulta los permisos del rol del usuario directamente en la base de datos.
    *   **Convención Crítica de ID**: Para que `getPermissions()` funcione, el ID de los documentos en la colección `roles` **debe** seguir el formato `uid_company_nombre_rol`.

*   **Creación de Roles Segura (`RolesPage.tsx`)**: La creación de nuevos roles ahora utiliza `setDoc` en lugar de `addDoc` para forzar el uso de la convención de ID `uid_company_nombre_rol`, asegurando que las reglas de seguridad puedan validarlos correctamente.

## Características Implementadas

*   **v0.1 - v0.4:**
    *   Configuración inicial, autenticación, y páginas básicas (Dashboard, Perfil, Pacientes, Reportes).

*   **v0.5:**
    *   Simplificación del registro (solo email y contraseña) y adopción de `react-hook-form` para validaciones robustas.

*   **v0.6 (Actual): Refactorización del Sistema de Permisos y Seguridad**
    *   Se centralizó la lógica de permisos en `AuthContext`.
    *   Se endurecieron las reglas de seguridad en `firestore.rules` para que coincidan con la lógica del frontend.
    *   Se unificaron las rutas de administración bajo el prefijo `/admin`.
    *   Se corrigió la creación de roles para usar IDs predecibles y seguros.
    *   Se corrigieron todos los enlaces de navegación en la UI (`DashboardPage`, `RoleDetailsPage`, etc.) para asegurar la consistencia.
    *   Se implementó un conjunto de permisos por defecto para usuarios nuevos o no asignados, mejorando la seguridad inicial.
