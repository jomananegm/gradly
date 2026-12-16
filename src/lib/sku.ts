import { getProduct } from "@/data/products";
export const skuFor = (slug: string, color: string, size: string) => {
  const c = color.split("-").map((x) => x.slice(0, 3).toUpperCase()).join("");
  return `${getProduct(slug)?.sku ?? "GRD"}-${c}-${size}`;
};
