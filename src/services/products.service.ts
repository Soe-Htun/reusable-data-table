import { http } from "@/lib/http";
import type { Product } from "@/features/demo/products";
import productsJson from "@/mocks/products.json";

import { delay, latency, toDataUrl } from "./mock";

/** GET /products — loads the JSON mock through the shared http client. */
export async function fetchProducts(): Promise<Product[]> {
  await delay(latency());
  const url = toDataUrl({ items: productsJson, totalRecords: productsJson.length });
  const res = await http.get<{ items: Product[]; totalRecords: number }>(url);
  return res.items;
}
