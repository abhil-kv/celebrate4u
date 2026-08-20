"use client";

// MVP auth: signs the visitor in anonymously so every publish/upload has
// an ownerId, without building a full login UI yet. Swap in
// signInWithPopup(GoogleAuthProvider) or email/password later — nothing
// downstream (services, Firestore rules) needs to change, since they only
// care about request.auth.uid.
import { useEffect, useState } from "react";
import { onAuthStateChanged, signInAnonymously } from "firebase/auth";
import { auth } from "@/lib/firebase/client";

export function useAnonymousAuth() {
  const [uid, setUid] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      if (user) {
        setUid(user.uid);
        setReady(true);
      } else {
        signInAnonymously(auth).catch((err) => {
          console.error("Anonymous sign-in failed:", err);
          setReady(true);
        });
      }
    });
    return unsub;
  }, []);

  return { uid, ready };
}
