import pLimit from "p-limit";

const BASE_URL = process.env.EXTERNAL_API_BASE_URL || `http://localhost:${process.env.PORT || 4000}/mock-api`;
const TIMEOUT_MS = Number(process.env.EXTERNAL_TIMEOUT_MS) || 3000;

// one limit for the whole app, not per request: max 5 calls to the api at a time
const limit = pLimit(Number(process.env.EXTERNAL_CONCURRENCY) || 5);

// code -> promise of a call that is still running
const inFlight = new Map();

// only codes like EMP003 go into the url
const isValidCode = (code) => typeof code === "string" && /^EMP\d{3,}$/.test(code);

const text = (v) => (typeof v === "string" ? v : null);

// keep only what we show, the api also sends ssn, bank account etc.
const pickFields = (raw) => ({
  phone: text(raw.phone),
  location: text(raw.location),
  skills: Array.isArray(raw.skills) ? raw.skills.filter((s) => typeof s === "string") : [],
  experienceYears: Number.isFinite(raw.experienceYears) ? raw.experienceYears : null,
});

// the real http call, never throws
const fetchProfile = async (code) => {
  try {
    const res = await fetch(`${BASE_URL}/profiles/${code}`, {
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });

    if (res.status === 404) return { status: "NOT_FOUND" };
    if (!res.ok) return { status: "UNAVAILABLE" };

    const body = await res.json();
    // make sure we got the employee we asked for
    if (body?.employeeCode !== code) return { status: "UNAVAILABLE" };

    return { status: "OK", data: pickFields(body) };
  } catch {
    // timeout, network error or bad json
    return { status: "UNAVAILABLE" };
  }
};

export const getProfile = (code) => {
  if (!isValidCode(code)) return Promise.resolve({ status: "NOT_LINKED" });

  // same code already being fetched? wait for that call instead of a new one
  // has + set run without any await in between, so no other request can sneak in
  if (inFlight.has(code)) return inFlight.get(code);

  const call = limit(() => fetchProfile(code)).finally(() => inFlight.delete(code));
  inFlight.set(code, call);
  return call;
};

// for the hr list: many codes at once, result is code -> profile
// allSettled so one bad row can never break the whole page
export const getProfiles = async (codes) => {
  const results = await Promise.allSettled(codes.map((code) => getProfile(code)));
  const byCode = new Map();
  codes.forEach((code, i) => {
    const r = results[i];
    byCode.set(code, r.status === "fulfilled" ? r.value : { status: "UNAVAILABLE" });
  });
  return byCode;
};
