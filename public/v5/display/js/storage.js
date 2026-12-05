const STORAGE_KEY = "carecall_v5_display_oid";
export const getSavedOid = () => localStorage.getItem(STORAGE_KEY) || "";
export const saveOid = (oid) => localStorage.setItem(STORAGE_KEY, oid);
