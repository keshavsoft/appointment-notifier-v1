export const createPairMessage = (displayOid, roomNumber) => JSON.stringify({
  type: "pair", displayOid, roomNumber
});
export const createCallMessage = (number, displayOid) => JSON.stringify({
  type: "call", number, displayOid
});
