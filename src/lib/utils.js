import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
function cn(...inputs) {
  return twMerge(clsx(inputs));
}
function formatPrice(price) {
  if (price === null || price === undefined || isNaN(price)) return "0 DA";
  return `${Number(price).toLocaleString("fr-DZ")} DA`;
}
export { cn, formatPrice };
