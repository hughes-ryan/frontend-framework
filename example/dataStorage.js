import fs from "fs/promises";

export async function loadData() {
  try {
    const data = await fs.readFile("./example/data/appData.json", "utf-8");
    return JSON.parse(data);
  } catch (err) {
    throw new Error("Failed to read file: " + err.message);
  }
}

export async function saveData(data) {
  try {
    const dataToSave = JSON.stringify(data, null, 2);
    await fs.writeFile("./example/data/appData.json", dataToSave, "utf-8");
  } catch (err) {
    throw new Error("Failed to save file " + err.message);
  }
}
