import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {doc, getDoc, serverTimestamp, setDoc, updateDoc} from 'firebase/firestore';
import {
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
} from '../lib/firebase';

export type StudentLevel =
  | '1ere-bac-sciences'
  | '1ere-bac-lettres'
  | '1ere-bac-economie'
  | '1ere-bac-autre';

export const MOROCCAN_ACADEMIES = [
  'Casablanca-Settat',
  'Rabat-Salé-Kénitra',
  'Fès-Meknès',
  'Marrakech-Safi',
  'Tanger-Tétouan-Al Hoceïma',
  'Souss-Massa',
  'Oriental',
  'Béni Mellal-Khénifra',
  'Drâa-Tafilalet',
  'Guelmim-Oued Noun',
  'Laâyoune-Sakia El Hamra',
  'Dakhla-Oued Ed-Dahab',
] as const;

export const LEVEL_LABELS: Record<StudentLevel, string> = {
  '1ere-bac-sciences': '1ère Bac · Sciences Expérimentales / Maths',
  '1ere-bac-lettres': '1ère Bac · Lettres & Sciences Humaines',
  '1ere-bac-economie': '1ère Bac · Sciences Économiques & Gestion',
  '1ere-bac-autre': '1ère Bac · Autre filière / Candidat libre',
};

export interface StudentProfile {
  uid: string;
  displayName: string;
  email: string;
  level: StudentLevel;
  academy: string;
}

interface AuthContextValue {
  user: User | null;
  profile: StudentProfile | null;
  authReady: boolean;
  authBusy: boolean;
  authError: string | null;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  updateStudentProfile: (updates: {
    displayName: string;
    level: StudentLevel;
    academy: string;
  }) => Promise<void>;
  clearAuthError: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function sanitizeString(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

export function AuthProvider({children}: {children: ReactNode}) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const ensureUserProfile = useCallback(async (firebaseUser: User) => {
    const path = `users/${firebaseUser.uid}`;
    const ref = doc(db, 'users', firebaseUser.uid);
    try {
      const snap = await getDoc(ref);
      if (snap.exists()) {
        const data = snap.data();
        setProfile({
          uid: firebaseUser.uid,
          displayName: typeof data.displayName === 'string' ? data.displayName : (firebaseUser.displayName || 'Élève'),
          email: typeof data.email === 'string' ? data.email : (firebaseUser.email || ''),
          level: (data.level as StudentLevel) || '1ere-bac-sciences',
          academy: typeof data.academy === 'string' ? data.academy : 'Casablanca-Settat',
        });
        return;
      }

      if (!firebaseUser.emailVerified) {
        setProfile({
          uid: firebaseUser.uid,
          displayName: firebaseUser.displayName || 'Élève',
          email: firebaseUser.email || '',
          level: '1ere-bac-sciences',
          academy: 'Casablanca-Settat',
        });
        return;
      }

      const newProfile = {
        uid: firebaseUser.uid,
        displayName: sanitizeString(firebaseUser.displayName || 'Élève BiblioBac', 100) || 'Élève',
        email: sanitizeString(firebaseUser.email || 'eleve@bibliobac.ma', 180),
        level: '1ere-bac-sciences' as StudentLevel,
        academy: 'Casablanca-Settat',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      await setDoc(ref, newProfile);
      setProfile({
        uid: newProfile.uid,
        displayName: newProfile.displayName,
        email: newProfile.email,
        level: newProfile.level,
        academy: newProfile.academy,
      });
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.GET, path);
      } catch {
        // Fallback gracefully to auth token info so UI stays usable offline
        setProfile({
          uid: firebaseUser.uid,
          displayName: firebaseUser.displayName || 'Élève',
          email: firebaseUser.email || '',
          level: '1ere-bac-sciences',
          academy: 'Casablanca-Settat',
        });
      }
    }
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        void ensureUserProfile(nextUser).finally(() => setAuthReady(true));
      } else {
        setProfile(null);
        setAuthReady(true);
      }
    });
    return unsub;
  }, [ensureUserProfile]);

  const signInWithGoogle = useCallback(async () => {
    setAuthBusy(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const code = typeof err === 'object' && err && 'code' in err ? String((err as {code: unknown}).code) : '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setAuthError(null);
      } else if (code === 'auth/popup-blocked') {
        setAuthError('La fenêtre de connexion a été bloquée par le navigateur. Autorisez les pop-ups puis réessayez.');
      } else if (code === 'auth/network-request-failed') {
        setAuthError('Connexion internet indisponible. Vous pouvez continuer à réviser hors ligne.');
      } else {
        setAuthError('Impossible de se connecter pour le moment. Réessayez dans un instant.');
      }
    } finally {
      setAuthBusy(false);
    }
  }, []);

  const logout = useCallback(async () => {
    setAuthBusy(true);
    setAuthError(null);
    try {
      await signOut(auth);
    } catch {
      setAuthError('Échec de la déconnexion.');
    } finally {
      setAuthBusy(false);
    }
  }, []);

  const updateStudentProfile = useCallback(
    async (updates: {displayName: string; level: StudentLevel; academy: string}) => {
      if (!user) return;
      const safeName = sanitizeString(updates.displayName, 100) || 'Élève';
      const safeAcademy = sanitizeString(updates.academy, 80) || 'Casablanca-Settat';
      const path = `users/${user.uid}`;
      try {
        await updateDoc(doc(db, 'users', user.uid), {
          displayName: safeName,
          email: sanitizeString(user.email || 'eleve@bibliobac.ma', 180),
          level: updates.level,
          academy: safeAcademy,
          updatedAt: serverTimestamp(),
        });
        setProfile({
          uid: user.uid,
          displayName: safeName,
          email: user.email || '',
          level: updates.level,
          academy: safeAcademy,
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    },
    [user]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        authReady,
        authBusy,
        authError,
        signInWithGoogle,
        logout,
        updateStudentProfile,
        clearAuthError: () => setAuthError(null),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
