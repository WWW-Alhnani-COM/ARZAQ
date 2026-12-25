import { collection, addDoc, updateDoc, deleteDoc, doc, onSnapshot, query, where, orderBy, serverTimestamp } from "firebase/firestore";
import { isFirebaseConfigured, db } from "./config";
import { uid, todayISO } from "../utils/ids";

const COLLECTION = "scholarships";
let demoItems = [];
let listeners = [];
function notify() { listeners.forEach((callback) => callback([...demoItems])); }

export function subscribeToScholarships(callback, includeUnpublished = false) {
  if (isFirebaseConfigured) {
    const source = collection(db, COLLECTION);
    const q = includeUnpublished
      ? query(source, orderBy("createdAt", "desc"))
      : query(source, where("status", "==", "published"), orderBy("createdAt", "desc"));
    return onSnapshot(q, (snapshot) => callback(snapshot.docs.map((item) => ({ id: item.id, ...item.data() }))));
  }
  const listener = (items) => callback(includeUnpublished ? items : items.filter((item) => item.status === "published"));
  listeners.push(listener);
  listener(demoItems);
  return () => { listeners = listeners.filter((item) => item !== listener); };
}
export async function createScholarship(data) {
  if (isFirebaseConfigured) {
    const ref = await addDoc(collection(db, COLLECTION), { ...data, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
    return ref.id;
  }
  const id = uid("scholarship");
  demoItems = [{ ...data, id, createdAt: todayISO() }, ...demoItems];
  notify();
  return id;
}
export async function updateScholarship(id, data) {
  if (isFirebaseConfigured) return updateDoc(doc(db, COLLECTION, id), { ...data, updatedAt: serverTimestamp() });
  demoItems = demoItems.map((item) => item.id === id ? { ...item, ...data } : item);
  notify();
}
export async function deleteScholarship(id) {
  if (isFirebaseConfigured) return deleteDoc(doc(db, COLLECTION, id));
  demoItems = demoItems.filter((item) => item.id !== id);
  notify();
}
