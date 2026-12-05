const OID_KEY = "carecall_v5_mobile_oid";
const TARGET_KEY = "carecall_v5_mobile_target";
export const getSavedOid = () => localStorage.getItem(OID_KEY) || "";
export const saveOid = (oid) => localStorage.setItem(OID_KEY, oid);
export const getSavedTarget = () => { try { return JSON.parse(localStorage.getItem(TARGET_KEY) || "null") || {}; } catch { return {}; } };
export const saveTarget = (target) => localStorage.setItem(TARGET_KEY, JSON.stringify(target));
