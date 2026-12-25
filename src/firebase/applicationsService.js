import { addDoc, collection, onSnapshot, orderBy, query, serverTimestamp, updateDoc, doc } from "firebase/firestore";
import { db, isFirebaseConfigured } from "./config";

const JOB_COLLECTION = "job_applications";
const SCHOLARSHIP_COLLECTION = "scholarship_applications";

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
  const result = await addDoc(collection(db, JOB_COLLECTION), payload);
  return result.id;
}

export async function submitScholarshipApplication({ scholarship, fullName, email, phone, message }) {\n  if (!isFirebaseConfigured) throw new Error("APPLICATIONS_REQUIRE_FIREBASE");\n  const payload = {\n    scholarshipId: String(scholarship.id),\n    scholarshipTitle: String(scholarship.title || "").slice(0, 160),\n    provider: String(scholarship.provider || "").slice(0, 160),\n    fullName: fullName.trim(),\n    email: email.trim().toLowerCase(),\n    phone: phone.trim(),\n    message: message.trim(),\n    status: "new",\n    submittedAt: serverTimestamp(),\n  };\n  const result = await addDoc(collection(db, SCHOLARSHIP_COLLECTION), payload);\n  return result.id;\n}\n\nexport function subscribeToApplications(callback, onError) {
  if (!isFirebaseConfigured) {
    callback([]);
    return () => {};
  }
  const q = query(collection(db, COLLECTION), orderBy("submittedAt", "desc"));
  return onSnapshot(q, (snapshot) => callback(snapshot.docs.map((item) => ({ id: item.id, ...item.data() }))), onError);
}

export function updateApplicationStatus(type, id, status) {
  const allowed = ["new", "reviewing", "accepted", "rejected"];
  if (!allowed.includes(status)) throw new Error("INVALID_APPLICATION_STATUS");
  const collectionName = type === "scholarship" ? SCHOLARSHIP_COLLECTION : JOB_COLLECTION;\n  return updateDoc(doc(db, collectionName, id), { status, reviewedAt: serverTimestamp() });
}
