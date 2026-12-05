const DISPLAY_KEY = "carecall_v6_selected_display";
export const getSavedDisplayId = () => sessionStorage.getItem(DISPLAY_KEY) || "";
export const saveDisplayId = (displayId) => sessionStorage.setItem(DISPLAY_KEY, displayId);
