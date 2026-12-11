import columns from "./data/columns.json" with { type: "json" };
import formOptions from "./data/formOptions.json" with { type: "json" };

const fetchUrl = '/bookings/v2';

const startFunc = async () => {
    const response = await fetch(fetchUrl);
    const data = await response.json();

    const appState = { data };

    const table = new window.ks.jsonToDom.table.class.Table({
        data: appState.data,
        columns,
        options: {
        }
    });

    table.render({
        targetContainerId: "table-container",
        type: "simple"
    });

    const form = new window.ks.jsonToDom.form.class.Form({
        columns,
        options: formOptions,
        actions: {
            onSubmit: async (businessObject) => {
                // Step 1: Form v13 supplies the values as a business object.
                const newRecord = { ...businessObject };

                const formData = new FormData(document.forms[0]); // [0.6.5]
                const data = Object.fromEntries(formData.entries()); // [0.6.5]
                console.log("data : ", data);
                const result = await postData(fetchUrl, data);
                console.log("result : ", result);
            },
            onCancel: () => {
                document.getElementById("submit-result").textContent = "Form reset.";
            }
        }
    });

    form.render({
        targetContainerId: "form-container",
        type: "simple"
    });

};
async function postData(url = '', data = {}) {
    try {
        const response = await fetch(url, {
            method: 'POST', // Specify the HTTP method
            headers: {
                'Content-Type': 'application/json' // Tell the server you are sending JSON
            },
            body: JSON.stringify(data) // Convert the JS object into a JSON string
        });

        // fetch() doesn't throw on HTTP error statuses (like 404 or 500), so check response.ok
        if (!response.ok) {
            throw new Error(`HTTP error! Status: ${response.status}`);
        }

        const result = await response.json(); // Parse the JSON response
        console.log('Success:', result);
        return result;
    } catch (error) {
        console.error('Error:', error);
    }
}

startFunc().then();
// Example usage:
