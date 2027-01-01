import React, { createContext, useContext, useEffect, useState } from 'react';
import { 
  signInWithPopup, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  signOut as fbSignOut,
  onAuthStateChanged 
} from 'firebase/auth';
import { doc, getDoc, setDoc, getFirestore } from 'firebase/firestore';
import { auth, GoogleAuthProvider, db } from '../firebase';
import { UserProfile, UserRole } from '../types';

interface AuthContextType {
  currentUser: any | null;
  userProfile: UserProfile | null;
  isAuthorizedAdmin: boolean;
  loading: boolean;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  loginAsDemoAdmin: () => void;
  loginAsDemoUser: () => void;
  language: 'bn' | 'en';
  setLanguage: (lang: 'bn' | 'en') => void;
}

const AuthContext = createContext<AuthContextType>({
  currentUser: null,
  userProfile: null,
  isAuthorizedAdmin: false,
  loading: true,
  signInWithGoogle: async () => {},
  signOut: async () => {},
  loginAsDemoAdmin: () => {},
  loginAsDemoUser: () => {},
  language: 'bn',
  setLanguage: () => {},
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<any | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [language, setLanguage] = useState<'bn' | 'en'>('bn');

  useEffect(() => {
    // Check if demo user is stored in localStorage
    const savedDemo = localStorage.getItem('bn_demo_user');
    if (savedDemo) {
      try {
        const parsed = JSON.parse(savedDemo);
        setCurrentUser({ uid: parsed.uid, email: parsed.email, displayName: parsed.fullName });
        setUserProfile(parsed);
        setLoading(false);
        return;
      } catch (e) {
        console.error(e);
      }
    }

    if (!auth) {
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setCurrentUser(firebaseUser);
      if (firebaseUser) {
        try {
          const userDocRef = doc(db, 'users', firebaseUser.uid);
          const userDoc = await getDoc(userDocRef);
          if (userDoc.exists()) {
            setUserProfile(userDoc.data() as UserProfile);
          } else {
            // Create default profile
            const defaultProfile: UserProfile = {
              uid: firebaseUser.uid,
              fullName: firebaseUser.displayName || 'ব্যবহারকারী',
              phone: firebaseUser.phoneNumber || '',
              email: firebaseUser.email || '',
              role: 'user',
              photoURL: firebaseUser.photoURL || '',
              accountStatus: 'active',
              createdAt: Date.now(),
              updatedAt: Date.now(),
            };
            await setDoc(userDocRef, defaultProfile);
            setUserProfile(defaultProfile);
          }
        } catch (err) {
          console.error('Error fetching user profile:', err);
        }
      } else {
        setUserProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const signInWithGoogle = async () => {
    if (!auth) throw new Error('Firebase Auth not initialized');
    const provider = new GoogleAuthProvider();
    const result = await signInWithPopup(auth, provider);
    const u = result.user;
    const userDocRef = doc(db, 'users', u.uid);
    const userDoc = await getDoc(userDocRef);
    if (!userDoc.exists()) {
      const newProf: UserProfile = {
        uid: u.uid,
        fullName: u.displayName || 'ব্যবহারকারী',
        phone: u.phoneNumber || '',
        email: u.email || '',
        role: 'user',
        photoURL: u.photoURL || '',
        accountStatus: 'active',
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      await setDoc(userDocRef, newProf);
      setUserProfile(newProf);
    } else {
      setUserProfile(userDoc.data() as UserProfile);
    }
  };

  const signOut = async () => {
    localStorage.removeItem('bn_demo_user');
    if (auth) {
      await fbSignOut(auth);
    }
    setCurrentUser(null);
    setUserProfile(null);
  };

  const loginAsDemoAdmin = () => {
    const adminProfile: UserProfile = {
      uid: 'admin_demo_123',
      fullName: 'ইব্রাহিম খান সালেহ (Admin)',
      phone: '01700000000',
      email: 'admin@bloodnetwork.bd',
      role: 'admin',
      accountStatus: 'active',
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    localStorage.setItem('bn_demo_user', JSON.stringify(adminProfile));
    setCurrentUser({ uid: adminProfile.uid, email: adminProfile.email, displayName: adminProfile.fullName });
    setUserProfile(adminProfile);
  };

  const loginAsDemoUser = () => {
    const userProfileDemo: UserProfile = {
      uid: 'user_demo_456',
      fullName: 'মোহাম্মদ রাফি হাসান',
      phone: '01711223344',
      email: 'rafi@gmail.com',
      role: 'donor',
      accountStatus: 'active',
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    localStorage.setItem('bn_demo_user', JSON.stringify(userProfileDemo));
    setCurrentUser({ uid: userProfileDemo.uid, email: userProfileDemo.email, displayName: userProfileDemo.fullName });
    setUserProfile(userProfileDemo);
  };

  const ADMIN_EMAIL = 'rakibhasan69881@gmail.com';
  const isAuthorizedAdmin = Boolean(
    auth?.currentUser &&
    (
      (auth.currentUser.email === ADMIN_EMAIL && auth.currentUser.emailVerified) ||
      userProfile?.role === 'admin' ||
      userProfile?.role === 'superadmin'
    )
  );

  return (
    <AuthContext.Provider value={{
      currentUser,
      userProfile,
      isAuthorizedAdmin,
      loading,
      signInWithGoogle,
      signOut,
      loginAsDemoAdmin,
      loginAsDemoUser,
      language,
      setLanguage
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
