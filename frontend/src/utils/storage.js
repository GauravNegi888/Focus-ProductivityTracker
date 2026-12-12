const STORAGE_KEY = "focus-productivity-data";

export function loadData() {
  try {
    const storedData = localStorage.getItem(STORAGE_KEY);

    return storedData ? JSON.parse(storedData) : null;
  } catch (error) {
    console.error("Failed to load application data:", error);
    return null;
  }
}

export function saveData(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch (error) {
    console.error("Failed to save application data:", error);
    return false;
  }
}

export function clearData() {
  localStorage.removeItem(STORAGE_KEY);
}
