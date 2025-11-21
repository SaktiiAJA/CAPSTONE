// src/scripts/services/computerService.js
import { db } from "../firebase";
import { doc, setDoc } from "firebase/firestore";
import {
  collection,
  addDoc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
} from "firebase/firestore";

/**
 * Save a new computer document to Firestore.
 * pcData should be a plain object (name, date, components, totalPrice, etc).
 */
export async function saveComputerToFirestore(pcData) {
  try {
    const ref = doc(db, "computers", pcData.id); // gunakan ID custom
    await setDoc(ref, pcData, { merge: true });  // merge agar aman untuk update
    return { success: true, id: pcData.id };
  } catch (error) {
    console.error("saveComputerToFirestore error:", error);
    return { success: false, error };
  }
}

/**
 * Get all computers once (non-realtime).
 * Returns array of { id, ...data }.
 */
export async function getComputersFromFirestore() {
  try {
    const colRef = collection(db, "computers");
    const snapshot = await getDocs(query(colRef, orderBy("date.year", "desc"), orderBy("date.month", "desc")));
    const items = [];
    snapshot.forEach((docSnap) => items.push({ id: docSnap.id, ...docSnap.data() }));
    return items;
  } catch (error) {
    console.error("getComputersFromFirestore error:", error);
    return [];
  }
}

/**
 * Subscribe to realtime changes in 'computers' collection.
 * callback receives array of docs: [{id, ...data}, ...]
 * Returns unsubscribe function.
 */
export function subscribeComputersRealtime(callback) {
  const colRef = collection(db, "computers");
  const q = query(colRef, orderBy("date.year", "desc"), orderBy("date.month", "desc"));
  const unsubscribe = onSnapshot(
    q,
    (snapshot) => {
      const items = [];
      snapshot.forEach((docSnap) => items.push({ id: docSnap.id, ...docSnap.data() }));
      callback(items);
    },
    (err) => {
      console.error("subscribeComputersRealtime error:", err);
      callback([]); // fallback
    }
  );
  return unsubscribe;
}

/**
 * Get single computer by id
 */
export async function getComputerByIdFromFirestore(id) {
  try {
    const ref = doc(db, "computers", id);
    const snap = await getDoc(ref);
    if (!snap.exists()) return null;
    return { id: snap.id, ...snap.data() };
  } catch (error) {
    console.error("getComputerByIdFromFirestore error:", error);
    return null;
  }
}

/**
 * Update computer document (partial update).
 * data is object with fields to update. For full replacement include all top-level fields.
 */
export async function updateComputerInFirestore(id, data) {
  try {
    const ref = doc(db, "computers", id);
    await updateDoc(ref, data);
    return { success: true };
  } catch (error) {
    console.error("updateComputerInFirestore error:", error);
    return { success: false, error };
  }
}

/**
 * Delete computer document by id
 */
export async function deleteComputerFromFirestore(id) {
  try {
    const ref = doc(db, "computers", id);
    await deleteDoc(ref);
    return { success: true };
  } catch (error) {
    console.error("deleteComputerFromFirestore error:", error);
    return { success: false, error };
  }
}
