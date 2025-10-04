
import { createContext, useState, useEffect, useMemo, useContext } from 'react';
import type { ReactNode } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import type { User as FirebaseUser } from 'firebase/auth';
import { doc, onSnapshot } from 'firebase/firestore';
import { auth, db } from '../firebase';

// --- TYPE DEFINITIONS ---

export interface Permissions {
    crear: boolean;
    leer: boolean;
    editar: boolean;
    eliminar: boolean;
}

export interface AppPermissions {
    pacientes?: Permissions;
    reportes?: Permissions;
    usuarios?: Permissions;
    roles?: Permissions;
    companies?: Permissions;
    perfil?: Permissions;
}

export interface UserData {
    uid: string;
    email: string | null;
    displayName: string | null;
    uid_company: string | null;
    role: string | null;
    role_uid: string | null; // The new, direct link to the role document
    status: 'Pendiente' | 'pre_aprobado' | 'aprobado' | 'rechazado';
}

export interface EnrichedUser extends UserData {
    permissions: AppPermissions;
}

export interface AuthContextType {
    user: FirebaseUser | null;
    userData: EnrichedUser | null;
    loading: boolean;
    permissions: AppPermissions;
}

// --- DEFAULT PERMISSIONS for users with no assigned role ---
const defaultPermissions: AppPermissions = {
    pacientes: { crear: false, leer: false, editar: false, eliminar: false },
    reportes: { crear: false, leer: false, editar: false, eliminar: false },
    usuarios: { crear: false, leer: false, editar: false, eliminar: false },
    roles: { crear: false, leer: false, editar: false, eliminar: false },
    companies: { crear: false, leer: false, editar: false, eliminar: false },
    perfil: { crear: true, leer: true, editar: true, eliminar: false }, // Always allow profile access
};


// --- CONTEXT CREATION ---

// eslint-disable-next-line react-refresh/only-export-components
export const AuthContext = createContext<AuthContextType | undefined>(undefined);

// --- CUSTOM HOOK for consuming context safely ---

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};


// --- PROVIDER COMPONENT ---

interface AuthProviderProps {
    children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
    const [user, setUser] = useState<FirebaseUser | null>(null);
    const [userData, setUserData] = useState<EnrichedUser | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsubscribeAuth = onAuthStateChanged(auth, (currentUser) => {
            setUser(currentUser);
            if (!currentUser) {
                setUserData(null);
                setLoading(false);
            }
        });
        return () => unsubscribeAuth();
    }, []);

    useEffect(() => {
        if (!user) {
            setLoading(false);
            return;
        }

        const userDocRef = doc(db, 'users', user.uid);
        const unsubscribeUser = onSnapshot(userDocRef, (userDoc) => {
            if (userDoc.exists()) {
                const userDataFromDb = { uid: user.uid, ...userDoc.data() } as UserData;
                const roleId = userDataFromDb.role_uid;

                if (roleId) {
                    const roleDocRef = doc(db, 'roles', roleId);
                    const unsubscribeRole = onSnapshot(roleDocRef, (roleDoc) => {
                        let effectivePermissions: AppPermissions = defaultPermissions;
                        if (roleDoc.exists()) {
                            const roleData = roleDoc.data();
                            // Corrected to read from 'permisos' field from Firestore
                            effectivePermissions = {
                                ...defaultPermissions,
                                ...roleData?.permisos, // <-- THE CRUCIAL CHANGE IS HERE
                            };
                        }
                        setUserData({ ...userDataFromDb, permissions: effectivePermissions });
                        setLoading(false);
                    }, (error) => {
                        console.error("Error fetching role permissions: ", error);
                        setUserData({ ...userDataFromDb, permissions: defaultPermissions });
                        setLoading(false);
                    });
                    return () => unsubscribeRole();
                } else {
                    // User has no role_uid, assign default permissions
                    setUserData({ ...userDataFromDb, permissions: defaultPermissions });
                    setLoading(false);
                }
            } else {
                setUserData(null);
                setLoading(false);
            }
        }, (error) => {
            console.error("Error fetching user data: ", error);
            setUserData(null);
            setLoading(false);
        });

        return () => unsubscribeUser();
    }, [user]);

    // The 'permissions' variable consumed by the rest of the app remains the same.
    const permissions = useMemo(() => userData?.permissions ?? {}, [userData]);

    const value: AuthContextType = {
        user,
        userData,
        loading,
        permissions
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};
