const STORAGE_KEY="carecall-socketio-lab-v3-logs";
function readLogs(){try{return JSON.parse(localStorage.getItem(STORAGE_KEY)||"[]")}catch{return []}}
export const state={role:null,connection:null,logs:readLogs(),selectedLog:null,channel:typeof BroadcastChannel==="function"?new BroadcastChannel("carecall-socketio-lab-socketio-v3"):null};
export function emit(name,detail={}){window.dispatchEvent(new CustomEvent(`ws-lab:${name}`,{detail}))}
export function addLog(direction,role,data){const entry={id:`${Date.now()}-${Math.random().toString(36).slice(2,8)}`,at:new Date().toLocaleTimeString(),timestamp:new Date().toISOString(),direction,role:role||"system",data};state.logs.push(entry);state.logs=state.logs.slice(-500);try{localStorage.setItem(STORAGE_KEY,JSON.stringify(state.logs))}catch{}state.channel?.postMessage({source:"lab-socketio-v3",type:"log",entry});emit("log",entry);return entry}
export function copyText(value){if(!navigator.clipboard?.writeText)return Promise.reject(new Error("Clipboard API is unavailable in this browser context."));return navigator.clipboard.writeText(value)}
