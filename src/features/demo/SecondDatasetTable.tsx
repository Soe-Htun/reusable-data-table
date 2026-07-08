"use client";

import { useEffect, useMemo, useState } from "react";
import { Star } from "lucide-react";

import { DataTable, type ColumnDef } from "@/components/data-table";
import { Badge, SearchField } from "@/components/ui";
import { fetchProducts } from "@/services/products.service";

import type { Product } from "./products";

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

// Same DataTable, different row shape (Product): client-side, pinned SKU, no expansion.
export function SecondDatasetTable() {
  const [data, setData] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchProducts()
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  const columns = useMemo<ColumnDef<Product>[]>(
    () => [
      {
        id: "sku",
        header: "SKU",
        accessor: (p) => p.sku,
        sortable: true,
        pinned: "left",
        width: 140,
        cell: (p) => <span className="font-mono text-xs text-slate-500">{p.sku}</span>,
      },
      {
        id: "name",
        header: "Product",
        accessor: (p) => p.name,
        sortable: true,
        width: 200,
        cell: (p) => <span className="font-medium text-slate-800">{p.name}</span>,
      },
      {
        id: "category",
        header: "Category",
        accessor: (p) => p.category,
        sortable: true,
        width: 150,
        cell: (p) => <Badge tone="info">{p.category}</Badge>,
      },
      {
        id: "price",
        header: "Price",
        accessor: (p) => p.price,
        sortable: true,
        align: "right",
        width: 120,
        cell: (p) => <span className="tabular-nums">{currency.format(p.price)}</span>,
      },
      {
        id: "stock",
        header: "Stock",
        accessor: (p) => p.stock,
        sortable: true,
        align: "right",
        width: 110,
        cell: (p) => (
          <span
            className={
              p.stock === 0
                ? "font-semibold text-rose-600"
                : p.stock < 20
                  ? "font-semibold text-amber-600"
                  : "text-slate-600"
            }
          >
            {p.stock}
          </span>
        ),
      },
      {
        id: "rating",
        header: "Rating",
        accessor: (p) => p.rating,
        sortable: true,
        align: "right",
        width: 120,
        cell: (p) => (
          <span className="inline-flex items-center gap-1 tabular-nums">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden />
            {p.rating.toFixed(1)}
          </span>
        ),
      },
    ],
    [],
  );

  const filteredData = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return data;

    return data.filter((product) =>
      [product.sku, product.name, product.category, String(product.price), String(product.stock)]
        .join(" ")
        .toLowerCase()
        .includes(query),
    );
  }, [data, search]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3">
        <SearchField
          label="Search products"
          value={search}
          onChange={setSearch}
          placeholder="Search SKU, product, category, stock"
          className="w-full max-w-md"
        />
      </div>

      <DataTable<Product>
        aria-label="Product catalog"
        data={filteredData}
        columns={columns}
        getRowId={(p) => p.sku}
        loading={loading}
        itemNoun="products"
        defaultSort={{ columnId: "name", direction: "asc" }}
        defaultPagination={{ page: 1, pageSize: 5 }}
      />
    </div>
  );
}
