import { format, formatDistanceToNow } from "date-fns";
import { vi } from "date-fns/locale";
import {
  statusLabels,
  roleLabels,
  registrationStatusLabels,
} from "../constants/display";

export const formatDate = (d, fmt = "dd/MM/yyyy") =>
  d ? format(new Date(d), fmt, { locale: vi }) : "—";

export const formatDateTime = (d) =>
  d ? format(new Date(d), "HH:mm - dd/MM/yyyy", { locale: vi }) : "—";

export const formatRelative = (d) =>
  d ? formatDistanceToNow(new Date(d), { addSuffix: true, locale: vi }) : "—";

export const formatCurrency = (amount, currency = "VND") => {
  if (Number(amount) === 0) return "Miễn phí";
  return new Intl.NumberFormat("vi-VN", { style: "currency", currency }).format(
    amount,
  );
};

export { statusLabels, roleLabels, registrationStatusLabels };

export const truncate = (str, n = 120) =>
  str?.length > n ? str.slice(0, n) + "…" : str;

export const downloadBlob = (blob, filename) => {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
};

export const getInitials = (name = "") =>
  name
    .split(" ")
    .slice(-2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
