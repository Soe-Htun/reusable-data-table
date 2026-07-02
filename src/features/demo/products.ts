// A second, differently-shaped row type — proves the table is generic.
// Data lives in src/mocks/products.json and is loaded via the products service.
export interface Product {
  sku: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  rating: number;
  updatedAt: string;
}
