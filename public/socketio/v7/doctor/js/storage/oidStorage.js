const DOCTOR_OID_KEY = "carecall.doctor.displayUuid";

export function getSavedTargetOid() {
  return String(localStorage.getItem(DOCTOR_OID_KEY) || "").trim();
}

export function saveTargetOid(oid) {
  const clean = String(oid || "").trim();
  if (clean) localStorage.setItem(DOCTOR_OID_KEY, clean);
}
