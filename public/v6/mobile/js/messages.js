export const createSelectDisplayMessage = (displayId) => JSON.stringify({
  type: "selectDisplay", displayId
});
export const createCallMessage = (number, displayId) => JSON.stringify({
  type: "call", number, displayId
});
