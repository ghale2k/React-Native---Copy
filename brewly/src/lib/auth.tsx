import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  createUserWithEmailAndPassword,
  signOut,
  updateProfile,
  type User as FbUser,
} from "firebase/auth";
import {
  doc, getDoc, setDoc, getDocs, collection, deleteDoc, query, where, limit,
} from "firebase/firestore";
import { auth, firestore, googleProvider, isFirebaseConfigured } from "./firebase";
import { seedDefaults, type Role, type User } from "./storage";
import { claimLicense } from "./license";
import { toast } from "sonner";

interface CreateStaffResult extends User { tempPassword: string }

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  configured: boolean;
  signupEmail: (data: { email: string; password: string; fullName: string; activationCode: string }) => Promise<void>;
  redeemCode: (code: string) => Promise<void>;
  loginEmail: (email: string, password: string) => Promise<void>;
  loginGoogle: () => Promise<void>;
  createStaff: (data: { email: string; fullName: string; role: Role }) => Promise<CreateStaffResult>;
  removeStaff: (uid: string) => Promise<void>;
  listStaff: () => Promise<User[]>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function genTempPassword() {
  const chars = "ABCDEFGHJKMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
  let s = "";
  for (let i = 0; i < 10; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return s + "!";
}

function friendlyError(e: unknown): string {
  const msg = (e as { code?: string; message?: string })?.code ?? (e as Error)?.message ?? String(e);
  const map: Record<string, string> = {
    "auth/email-already-in-use": "That email already has an account.",
    "auth/invalid-email": "Invalid email address.",
    "auth/weak-password": "Password is too weak (min 6 chars).",
    "auth/invalid-credential": "Wrong email or password.",
    "auth/user-not-found": "No account found for that email.",
    "auth/wrong-password": "Wrong password.",
    "auth/missing-password": "Password is required.",
    "permission-denied": "Permission denied — check your Firestore security rules (see README).",
  };
  return map[msg] ?? (e as Error)?.message ?? "Something went wrong";
}

async function loadProfileByUid(uid: string): Promise<User | null> {
  const snap = await getDoc(doc(firestore, "users", uid));
  if (!snap.exists()) return null;
  return { id: uid, ...(snap.data() as Omit<User, "id">) };
}

async function findInviteByEmail(email: string): Promise<User | null> {
  // A pre-created profile (by admin) lives at /invites/{email-lowercased}
  const ref = doc(firestore, "invites", email.toLowerCase());
  const s = await getDoc(ref);
  if (!s.exists()) return null;
  return { id: ref.id, ...(s.data() as Omit<User, "id">) };
}

async function isUsersCollectionEmpty(): Promise<boolean> {
  const snap = await getDocs(query(collection(firestore, "users"), limit(1)));
  return snap.empty;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const provisioningRef = useRef(false);
  const pendingCodeRef = useRef<string | null>(null);

  useEffect(() => {
    seedDefaults();
    if (!isFirebaseConfigured) { setLoading(false); return; }
    const unsub = onAuthStateChanged(auth, async (fb) => {
      try {
        if (!fb) { setUser(null); return; }
        if (provisioningRef.current) return; // ignore secondary-app sign-ins
        // 1. Existing profile?
        const profile = await loadProfileByUid(fb.uid);
        if (profile) { setUser(profile); return; }

        // 2. Pre-created invite (admin added them by email)?
        const email = (fb.email ?? "").toLowerCase();
        if (email) {
          const invite = await findInviteByEmail(email);
          if (invite) {
            const newProfile: Omit<User, "id"> = {
              username: email,
              passwordHash: "",
              fullName: invite.fullName || fb.displayName || email,
              role: invite.role,
              createdAt: invite.createdAt,
            };
            await setDoc(doc(firestore, "users", fb.uid), newProfile);
            await deleteDoc(doc(firestore, "invites", email)).catch(() => {});
            setUser({ id: fb.uid, ...newProfile });
            return;
          }
        }

        // 3. New admin signup → require an activation code (1-year pass)
        const code = pendingCodeRef.current;
        pendingCodeRef.current = null;
        if (!code) {
          await signOut(auth);
          setUser(null);
          toast.error("This account hasn't been invited. Ask your admin to add you, or create a new admin account with an activation code.");
          return;
        }
        let license;
        try { license = await claimLicense(code, fb.uid); }
        catch (e) {
          await signOut(auth);
          setUser(null);
          toast.error((e as Error).message);
          return;
        }
        const newProfile: Omit<User, "id"> = {
          username: email || fb.uid,
          passwordHash: "",
          fullName: fb.displayName || email || "Admin",
          role: "admin",
          createdAt: new Date().toISOString(),
          licenseCode: license.code,
          licenseActivatedAt: license.activatedAt,
          licenseExpiresAt: license.expiresAt,
        };
        await setDoc(doc(firestore, "users", fb.uid), newProfile);
        setUser({ id: fb.uid, ...newProfile });
      } catch (e) {
        toast.error(friendlyError(e));
        await signOut(auth).catch(() => {});
        setUser(null);
      } finally { setLoading(false); }
    });
    return () => unsub();
  }, []);

  const signupEmail: AuthContextValue["signupEmail"] = useCallback(async ({ email, password, fullName, activationCode }) => {
    try {
      const code = (activationCode || "").trim();
      if (!code) throw new Error("An activation code is required to create an admin account.");
      pendingCodeRef.current = code;
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      if (fullName) await updateProfile(cred.user, { displayName: fullName });
      // License claim + profile creation happens in onAuthStateChanged.
    } catch (e) { pendingCodeRef.current = null; throw new Error(friendlyError(e)); }
  }, []);

  const redeemCode: AuthContextValue["redeemCode"] = useCallback(async (code) => {
    if (!user) throw new Error("Sign in first.");
    const license = await claimLicense(code, user.id);
    const updated: User = {
      ...user,
      licenseCode: license.code,
      licenseActivatedAt: license.activatedAt,
      licenseExpiresAt: license.expiresAt,
    };
    await setDoc(doc(firestore, "users", user.id), {
      licenseCode: license.code,
      licenseActivatedAt: license.activatedAt,
      licenseExpiresAt: license.expiresAt,
    }, { merge: true });
    setUser(updated);
  }, [user]);

  const loginEmail: AuthContextValue["loginEmail"] = useCallback(async (email, password) => {
    try { await signInWithEmailAndPassword(auth, email, password); }
    catch (e) { throw new Error(friendlyError(e)); }
  }, []);

  const loginGoogle: AuthContextValue["loginGoogle"] = useCallback(async () => {
    try { await signInWithPopup(auth, googleProvider); }
    catch (e) { throw new Error(friendlyError(e)); }
  }, []);

  const createStaff: AuthContextValue["createStaff"] = useCallback(async ({ email, fullName, role }) => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) throw new Error("Email is required");
    if (!role) throw new Error("Role is required");

    const tempPassword = genTempPassword();
    const profile: Omit<User, "id"> = {
      username: cleanEmail,
      passwordHash: "",
      fullName: (fullName || cleanEmail).trim(),
      role,
      createdAt: new Date().toISOString(),
    };

    // Always write the invite doc first so the role survives even if Auth user creation fails
    // (e.g. they sign in via Google later, or the email already exists in Auth).
    try {
      await setDoc(doc(firestore, "invites", cleanEmail), profile);
    } catch (e) { throw new Error(friendlyError(e)); }

    // Try to create a Firebase Auth user with a temp password using a secondary app
    // so the admin's session is preserved. If the email already exists in Auth, that's fine —
    // the invite will be picked up next time they sign in.
    const { initializeApp, deleteApp } = await import("firebase/app");
    const { getAuth, createUserWithEmailAndPassword: createUser, updateProfile: updateProf } = await import("firebase/auth");
    const secondary = initializeApp(auth.app.options, `staff-creator-${Date.now()}`);
    const secondaryAuth = getAuth(secondary);
    let uid = `invite:${cleanEmail}`;
    try {
      provisioningRef.current = true;
      const cred = await createUser(secondaryAuth, cleanEmail, tempPassword);
      if (profile.fullName) await updateProf(cred.user, { displayName: profile.fullName });
      uid = cred.user.uid;
      // Also write users/{uid} so role works on first sign-in even if invite doc is read-restricted
      await setDoc(doc(firestore, "users", uid), profile);
      await deleteDoc(doc(firestore, "invites", cleanEmail)).catch(() => {});
    } catch (e) {
      const code = (e as { code?: string }).code;
      if (code !== "auth/email-already-in-use") {
        // Roll back invite if Auth creation failed for an unexpected reason
        // (keep invite for already-in-use so existing user gets the role on next login)
        throw new Error(friendlyError(e));
      }
    } finally {
      await secondaryAuth.signOut().catch(() => {});
      await deleteApp(secondary).catch(() => {});
      provisioningRef.current = false;
    }

    return { id: uid, ...profile, tempPassword };
  }, []);

  const removeStaff: AuthContextValue["removeStaff"] = useCallback(async (uid) => {
    try { await deleteDoc(doc(firestore, "users", uid)); }
    catch (e) { throw new Error(friendlyError(e)); }
  }, []);

  const listStaff: AuthContextValue["listStaff"] = useCallback(async () => {
    try {
      const snap = await getDocs(collection(firestore, "users"));
      return snap.docs.map(d => ({ id: d.id, ...(d.data() as Omit<User, "id">) }));
    } catch (e) { throw new Error(friendlyError(e)); }
  }, []);

  const logout = useCallback(async () => { await signOut(auth); }, []);

  const value = useMemo(() => ({
    user, loading, configured: isFirebaseConfigured,
    signupEmail, redeemCode, loginEmail, loginGoogle, createStaff, removeStaff, listStaff, logout,
  }), [user, loading, signupEmail, redeemCode, loginEmail, loginGoogle, createStaff, removeStaff, listStaff, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
