export const createSelectDisplayMessage = (displayId, oid = "") => JSON.stringify({
  type: "selectDisplay", displayId, oid
});
export const createCallMessage = (number, displayId) => JSON.stringify({
  type: "call", number, displayId
});
export const createGlobalAnnouncementMessage = (number) => JSON.stringify({
  type: "globalAnnouncement", number
});
