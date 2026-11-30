export function formatMinutesWaiting(minutes: number): string {
  if (minutes < 60) return `${minutes} mnt`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m === 0 ? `${h} jam` : `${h} jam ${m} mnt`;
}

export function formatWitaTime(iso: string): string {
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Makassar",
    hour: "2-digit",
    minute: "2-digit",
    day: "numeric",
    month: "short",
  }).format(new Date(iso));
}

export function categoryLabel(category: string): string {
  switch (category) {
    case "new":
      return "Customer baru";
    case "existing":
      return "Existing";
    case "complain":
      return "Complain";
    default:
      return category;
  }
}

export function roleLabel(role: string): string {
  switch (role) {
    case "owner":
      return "Owner";
    case "supervisor":
      return "Supervisor";
    case "sales_admin":
      return "Sales admin";
    default:
      return role;
  }
}

export function levelLabel(role: string): string {
  switch (role) {
    case "owner":
      return "L4";
    case "supervisor":
      return "L3";
    case "sales_admin":
      return "L1 / L2";
    default:
      return "";
  }
}

export function emptyData(value: number | string | null | undefined): string {
  if (value === null || value === undefined || value === "") return "belum ada data";
  if (typeof value === "number" && Number.isNaN(value)) return "belum ada data";
  return String(value);
}
