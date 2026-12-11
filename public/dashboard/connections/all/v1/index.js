import columns from "./columns.json" with { type: "json" };

const byId = (id) => document.getElementById(id);

function showError(error) {
  console.error("CareCall All Displays V1:", error);
  byId("table-error").textContent = error instanceof Error ? error.message : String(error);
  byId("table-error").classList.remove("d-none");
  byId("table-state").textContent = "Unable to load registry records.";
}

async function start() {
  try {
    const TableClass = window.ks?.jsonToDom?.table?.class?.Table;
    if (!TableClass) throw new Error("json-to-dom-table V21 did not register its Table class.");

    const response = await fetch("/dashboard/displays/v1/data.json", { cache: "no-store" });
    if (!response.ok) throw new Error(`Registry request failed: ${response.status} ${response.statusText}`);
    const records = await response.json();
    if (!Array.isArray(records)) throw new Error("Display registry data must be an array.");

    const rows = records.map((record) => ({
      displayName: record.displayName ?? "—",
      huid: record.huid ?? "—",
      oid: record.oid ?? "—",
      channelId: record.channelId ?? "—",
      doctorHuid: record.doctorHuid ?? "—",
      registryState: record.registryState ?? "—",
      createdAt: record.createdAt ? new Date(record.createdAt).toLocaleString() : "—",
      updatedAt: record.updatedAt ? new Date(record.updatedAt).toLocaleString() : "—"
    }));

    const table = new TableClass({ data: rows, columns, options: { serial: true } });
    table.render({ targetContainerId: "displays-table", type: "simple", autoHookEvents: false });
    byId("display-total").textContent = String(rows.length);
    byId("table-state").textContent = `${rows.length} registered display records.`;
  } catch (error) {
    showError(error);
  }
}

start();
