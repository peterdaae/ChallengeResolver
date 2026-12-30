import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { User, onAuthStateChanged } from "firebase/auth";
import React from "react";
import { auth } from "@/firebaseConfig";

// AuthContext shares the signed in Firebase user with the whole app, so any screen can get it
// with useAuth(). onAuthStateChanged listens for sign in and sign out and updates the user,
// and loading is true until Firebase has checked if someone is signed in
// This code is based on the lecturer's code from Session 8, Firebase Authentication & Context
type AuthContextType = {
  user: User | null;
  loading: boolean;
};


const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
});


export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {

    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading }}>
      {children}
    </AuthContext.Provider>
  );
}


export function useAuth() {
  return useContext(AuthContext);
}
