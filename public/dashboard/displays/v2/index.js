import columns from "./columns.json" with { type: "json" };

const byId = (id) => document.getElementById(id);

function showError(error) {
    console.error("CareCall Displays V2:", error);
    byId("table-error").textContent = error instanceof Error ? error.message : String(error);
    byId("table-error").classList.remove("d-none");
}

function createTable() {
    const TableClass = window.ks?.jsonToDom?.table?.class?.Table;
    if (!TableClass) throw new Error("json-to-dom-table V21 did not register its Table class.");

    const table = new TableClass({ data: [], columns, options: { serial: true } });
    table.render({ targetContainerId: "displays-table", type: "simple", autoHookEvents: false });
    return table;
}

function toLiveDisplayRows(snapshot) {
    // `connections` is created from the Socket.IO V8 in-memory Map.
    // Do not use snapshot.displays: that collection comes from persistent storage.
    return (Array.isArray(snapshot?.connections) ? snapshot.connections : [])
        .filter((connection) => connection.role === "display" && connection.connected === true)
        .map((connection) => ({
            huid: connection.huid ?? "—",
            oid: connection.oid ?? "—",
            channelId: connection.channelId ?? "—",
            doctorHuid: connection.doctorHuid ?? "—",
            socketId: connection.socketId ?? "—",
            status: "Connected"
        }));
}

function start() {
    try {
        if (typeof window.io !== "function") {
            throw new Error("Socket.IO client script did not load from /socket.io/v8/socket.io.js.");
        }

        const table = createTable();
        const socket = window.io({ path: "/socket.io/v8", transports: ["websocket", "polling"] });

        socket.on("connect", () => {
            byId("socket-state").textContent = "Connected";
            byId("table-state").textContent = "Connected to Socket.IO V8; requesting live connection snapshot…";
            socket.emit("dashboard.watch");
        });

        socket.on("disconnect", (reason) => {
            byId("socket-state").textContent = "Disconnected";
            byId("table-state").textContent = `Socket.IO disconnected: ${reason}`;
            byId("display-total").textContent = "0";
            table.repaintBody({ data: [] });
        });

        socket.on("connect_error", (error) => {
            byId("socket-state").textContent = "Connection error";
            byId("table-state").textContent = error.message;
        });

        socket.on("dashboard.snapshot", (snapshot) => {
            const rows = toLiveDisplayRows(snapshot);
            table.repaintBody({ data: rows });
            byId("display-total").textContent = String(rows.length);
            byId("snapshot-time").textContent = snapshot?.generatedAt
                ? new Date(snapshot.generatedAt).toLocaleTimeString()
                : "Received";
            byId("table-state").textContent = `${rows.length} currently connected display${rows.length === 1 ? "" : "s"}.`;
        });
    } catch (error) {
        showError(error);
    }
}

start();
