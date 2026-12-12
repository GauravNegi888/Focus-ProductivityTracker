export function getTodayKey() {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export function getMonthKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");

  return `${year}-${month}`;
}

export function getWeekKey(date = new Date()) {
  const current = new Date(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())
  );

  const day = current.getUTCDay() || 7;

  current.setUTCDate(current.getUTCDate() + 4 - day);

  const yearStart = new Date(Date.UTC(current.getUTCFullYear(), 0, 1));

  const week = Math.ceil(
    ((current - yearStart) / 86400000 + 1) / 7
  );

  return `${current.getUTCFullYear()}-W${String(week).padStart(2, "0")}`;
}

export function getMonthName(monthKey) {
  const [year, month] = monthKey.split("-");

  return new Date(Number(year), Number(month) - 1)
    .toLocaleDateString("en-US", {
      month: "long",
      year: "numeric",
    });
}
