import columns from "./columns.json" with { type: "json" };
import data from "./data.json" with { type: "json" };

const start = () => {
    try {
        const TableClass = window.ks?.jsonToDom?.table?.class?.Table;
        if (!TableClass) {
            throw new Error("json-to-dom-table V21 did not register its Table class.");
        }

        const displaysTable = new TableClass({
            data,
            columns,
            options: {
                serial: true
            }
        });

        // V21 table renderer; event hooks are intentionally disabled in this first UI.
        displaysTable.render({
            targetContainerId: "displays-table",
            type: "simple",
            autoHookEvents: false
        });

        document.getElementById("display-total").textContent = String(data.length);
        document.getElementById("table-state").textContent = "Static registry snapshot";
    } catch (error) {
        console.error("Unable to render Displays V1 table:", error);
        document.getElementById("table-error").textContent = error.message;
        document.getElementById("table-error").classList.remove("d-none");
    }
};

start();
