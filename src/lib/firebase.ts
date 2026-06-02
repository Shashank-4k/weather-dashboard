/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { initializeApp } from "firebase/app";
import { 
  getAuth, 
  signInWithPopup, 
  GoogleAuthProvider, 
  signOut, 
  onAuthStateChanged,
  User
} from "firebase/auth";
import { 
  getFirestore, 
  doc, 
  setDoc, 
  deleteDoc, 
  collection, 
  getDocs,
  query,
  orderBy,
  Firestore
} from "firebase/firestore";
import { SavedCity } from "../types";

let db: Firestore | null = null;
let auth: any = null;
let isCloudEnabled = false;

// Dynamic initialization via fetch to prevent Vite compilation crashes
export async function initFirebase() {
  if (isCloudEnabled && db && auth) {
    return { db, auth, isCloudEnabled };
  }

  try {
    const response = await fetch("/firebase-applet-config.json");
    if (!response.ok) {
      throw new Error(`Config file absent: ${response.statusText}`);
    }
    const firebaseConfig = await response.json();
    
    // Check if configuration parameters are valid
    if (firebaseConfig && firebaseConfig.apiKey && firebaseConfig.projectId) {
      const app = initializeApp(firebaseConfig);
      db = getFirestore(app);
      auth = getAuth(app);
      isCloudEnabled = true;
      console.log("Firebase initialized dynamically. Synced cloud storage active.");
      return { db, auth, isCloudEnabled };
    }
  } catch (error) {
    console.info("Running in Offline-First Local Storage environment:", error);
  }

  return { db: null, auth: null, isCloudEnabled: false };
}

// Local Storage simulation helpers in case Firebase cloud isn't verified or ready
const LOCAL_STORAGE_KEY = "weather_dashboard_favorites";

export function getLocalFavorites(): SavedCity[] {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveLocalFavorite(city: SavedCity): SavedCity[] {
  const current = getLocalFavorites();
  if (current.some(c => c.cityName.toLowerCase() === city.cityName.toLowerCase())) {
    return current;
  }
  const updated = [...current, city];
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));
  return updated;
}

export function removeLocalFavorite(cityId: string): SavedCity[] {
  const current = getLocalFavorites();
  const updated = current.filter(c => c.id !== cityId);
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));
  return updated;
}

// Combined cloud storage & fallback client logic
export async function fetchFavorites(user: User | null): Promise<SavedCity[]> {
  const { isCloudEnabled: cloud, db: firestore } = await initFirebase();

  if (!cloud || !firestore || !user) {
    return getLocalFavorites();
  }

  try {
    const path = `users/${user.uid}/favorites`;
    const favRef = collection(firestore, path);
    const q = query(favRef, orderBy("addedAt", "desc"));
    const snapshot = await getDocs(q);
    
    const cloudFavorites: SavedCity[] = [];
    snapshot.forEach(docSnap => {
      const data = docSnap.data();
      cloudFavorites.push({
        id: docSnap.id,
        cityName: data.cityName,
        country: data.country || "",
        addedAt: data.addedAt
      });
    });

    // If cloud has entries, synchronize local storage for offline continuity
    if (cloudFavorites.length > 0) {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(cloudFavorites));
    }
    
    return cloudFavorites.length > 0 ? cloudFavorites : getLocalFavorites();
  } catch (error) {
    console.error("Failed to read cloud favorites, fallback to local:", error);
    return getLocalFavorites();
  }
}

export async function addFavorite(user: User | null, cityName: string, country: string): Promise<SavedCity[]> {
  const newId = cityName.toLowerCase().replace(/[^a-z0-9]/g, "_") + "_" + Date.now();
  const newCity: SavedCity = {
    id: newId,
    cityName,
    country,
    addedAt: new Date().toISOString()
  };

  const { isCloudEnabled: cloud, db: firestore } = await initFirebase();

  if (!cloud || !firestore || !user) {
    return saveLocalFavorite(newCity);
  }

  try {
    const path = `users/${user.uid}/favorites`;
    await setDoc(doc(firestore, path, newId), {
      cityName: newCity.cityName,
      country: newCity.country,
      addedAt: newCity.addedAt
    });
    
    // Also save in local storage
    return saveLocalFavorite(newCity);
  } catch (error) {
    console.error("Failed to sync new favorite to firestore:", error);
    return saveLocalFavorite(newCity);
  }
}

export async function deleteFavorite(user: User | null, cityId: string): Promise<SavedCity[]> {
  const { isCloudEnabled: cloud, db: firestore } = await initFirebase();

  if (!cloud || !firestore || !user) {
    return removeLocalFavorite(cityId);
  }

  try {
    const path = `users/${user.uid}/favorites`;
    await deleteDoc(doc(firestore, path, cityId));
    return removeLocalFavorite(cityId);
  } catch (error) {
    console.error("Failed to delete favorite from cloud:", error);
    return removeLocalFavorite(cityId);
  }
}

// Auth wrappers
export async function logInWithGoogle() {
  const { auth: firebaseAuth } = await initFirebase();
  if (!firebaseAuth) {
    throw new Error("Cloud authentication services are currently establishing. Try again shortly.");
  }
  const provider = new GoogleAuthProvider();
  const result = await signInWithPopup(firebaseAuth, provider);
  return result.user;
}

export async function logOut() {
  const { auth: firebaseAuth } = await initFirebase();
  if (firebaseAuth) {
    await signOut(firebaseAuth);
  }
}

export async function subscribeToAuth(callback: (user: User | null) => void) {
  const { auth: firebaseAuth } = await initFirebase();
  if (!firebaseAuth) {
    callback(null);
    return () => {};
  }
  return onAuthStateChanged(firebaseAuth, callback);
}
