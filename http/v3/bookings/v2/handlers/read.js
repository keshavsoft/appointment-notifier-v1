import {readFile} from "node:fs/promises";
export default function read(dataUrl) {
  return async c => {
    const rows = JSON.parse(await readFile(dataUrl, "utf8"));
    const row = rows.find(item => String(item["id"]) === c.req.param("id"));
    return row ? c.json(row) : c.json({
      error: "Not found"
    }, 404);
  };
}
