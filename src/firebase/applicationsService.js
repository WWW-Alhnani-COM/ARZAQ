import { addDoc, collection, onSnapshot, orderBy, query, serverTimestamp, updateDoc, doc } from "firebase/firestore";
import { db, isFirebaseConfigured } from "./config";

const COLLECTION = "job_applications";

export async function submitJobApplication({ job, fullName, email, phone, message }) {
  if (!isFirebaseConfigured) throw new Error("APPLICATIONS_REQUIRE_FIREBASE");
  const payload = {
    jobId: String(job.id),
    jobTitle: String(job.jobTitle || "").slice(0, 160),
    organizationName: String(job.organizationName || "").slice(0, 160),
    fullName: fullName.trim(),
    email: email.trim().toLowerCase(),
    phone: phone.trim(),
    message: message.trim(),
    status: "new",
    submittedAt: serverTimestamp(),
  };
  const result = await addDoc(collection(db, COLLECTION), payload);
  return result.id;
}

export function subscribeToJobApplications(callback, onError) {
  if (!isFirebaseConfigured) {
    callback([]);
    return () => {};
  }
  const q = query(collection(db, COLLECTION), orderBy("submittedAt", "desc"));
  return onSnapshot(q, (snapshot) => callback(snapshot.docs.map((item) => ({ id: item.id, ...item.data() }))), onError);
}

export function updateJobApplicationStatus(id, status) {
  const allowed = ["new", "reviewing", "accepted", "rejected"];
  if (!allowed.includes(status)) throw new Error("INVALID_APPLICATION_STATUS");
  return updateDoc(doc(db, COLLECTION, id), { status, reviewedAt: serverTimestamp() });
}
