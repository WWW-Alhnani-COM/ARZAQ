import { addDoc, collection, onSnapshot, orderBy, query, serverTimestamp, updateDoc, doc } from "firebase/firestore";
import { db, isFirebaseConfigured } from "./config";

const JOB_COLLECTION = "job_applications";
const SCHOLARSHIP_COLLECTION = "scholarship_applications";
const ALLOWED_STATUSES = ["new", "reviewing", "accepted", "rejected"];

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

export async function submitScholarshipApplication({ scholarship, fullName, email, phone, message }) {
  if (!isFirebaseConfigured) throw new Error("APPLICATIONS_REQUIRE_FIREBASE");
  const payload = {
    scholarshipId: String(scholarship.id),
    scholarshipTitle: String(scholarship.title || "").slice(0, 160),
    provider: String(scholarship.provider || "").slice(0, 160),
    fullName: fullName.trim(),
    email: email.trim().toLowerCase(),
    phone: phone.trim(),
    message: message.trim(),
    status: "new",
    submittedAt: serverTimestamp(),
  };
  const result = await addDoc(collection(db, SCHOLARSHIP_COLLECTION), payload);
  return result.id;
}

export function subscribeToApplications(callback, onError) {
  if (!isFirebaseConfigured) {
    callback([]);
    return () => {};
  }
  let jobs = [];
  let scholarships = [];
  const publish = () => callback([
    ...jobs.map((item) => ({ ...item, type: "job" })),
    ...scholarships.map((item) => ({ ...item, type: "scholarship" })),
  ].sort((a, b) => (b.submittedAt?.seconds || 0) - (a.submittedAt?.seconds || 0)));
  const jobQuery = query(collection(db, JOB_COLLECTION), orderBy("submittedAt", "desc"));
  const scholarshipQuery = query(collection(db, SCHOLARSHIP_COLLECTION), orderBy("submittedAt", "desc"));
  const unsubJob = onSnapshot(jobQuery, (snapshot) => {
    jobs = snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
    publish();
  }, onError);
  const unsubScholarship = onSnapshot(scholarshipQuery, (snapshot) => {
    scholarships = snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
    publish();
  }, onError);
  return () => { unsubJob(); unsubScholarship(); };
}

export function updateApplicationStatus(type, id, status) {
  if (!ALLOWED_STATUSES.includes(status)) throw new Error("INVALID_APPLICATION_STATUS");
  const collectionName = type === "scholarship" ? SCHOLARSHIP_COLLECTION : JOB_COLLECTION;
  return updateDoc(doc(db, collectionName, id), { status, reviewedAt: serverTimestamp() });
}
