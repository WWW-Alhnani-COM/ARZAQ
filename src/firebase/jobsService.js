// All job reads and writes pass through this service.
import { collection, addDoc, updateDoc, deleteDoc, doc, onSnapshot, query, orderBy, where, serverTimestamp } from "firebase/firestore";
import { isFirebaseConfigured, db } from "./config";
import { jobsStore } from "../data/localStore";
import { slugify } from "../utils/slugify";
import { uid, todayISO } from "../utils/ids";

const COLLECTION = "jobs";

export function subscribeToJobs(callback, includeUnpublished = false, onError = () => {}) {
  if (isFirebaseConfigured) {
    const source = collection(db, COLLECTION);
    const q = includeUnpublished
      ? query(source, orderBy("createdAt", "desc"))
      : query(source, where("status", "==", "published"), orderBy("createdAt", "desc"));

    return onSnapshot(
      q,
      (snapshot) => {
        callback(snapshot.docs.map((item) => ({ id: item.id, ...item.data() })));
      },
      (error) => {
        console.error("[ARZAQ] Failed to subscribe to Firestore jobs:", error);
        onError(error);
      },
    );
  }
  return jobsStore.subscribe((items) => callback(includeUnpublished ? items : items.filter((item) => item.status === "published")));
}

export async function createJob(data) {
  if (isFirebaseConfigured) {
    const ref = await addDoc(collection(db, COLLECTION), {
      ...data,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await updateDoc(ref, { slug: slugify(data.jobTitle, ref.id) });
    return ref.id;
  }
  const id = uid("job");
  jobsStore.add({ ...data, id, slug: slugify(data.jobTitle, id), createdAt: todayISO(), updatedAt: todayISO() });
  return id;
}

export async function updateJob(id, data) {
  if (isFirebaseConfigured) return updateDoc(doc(db, COLLECTION, id), { ...data, updatedAt: serverTimestamp() });
  jobsStore.update(id, { ...data, updatedAt: todayISO() });
}

export async function deleteJob(id) {
  if (isFirebaseConfigured) return deleteDoc(doc(db, COLLECTION, id));
  jobsStore.remove(id);
}
