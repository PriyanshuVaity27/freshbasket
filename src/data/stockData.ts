import { Product } from "@/contexts/CartContext";
import { products } from "@/data/products";

export interface StockItem {
  productId: number;
  inStock: boolean;
  quantity: number;
  alternatives?: Product[];
}

// Mock stock data - in a real app, this would come from an API
export const stockData: StockItem[] = [
  { productId: 1, inStock: true, quantity: 50 },
  { productId: 2, inStock: false, quantity: 0, alternatives: [products.find(p => p.id === 1)!] },
  { productId: 3, inStock: true, quantity: 30 },
  { productId: 4, inStock: true, quantity: 25 },
  { productId: 5, inStock: false, quantity: 0, alternatives: [products.find(p => p.id === 6)!] },
  { productId: 6, inStock: true, quantity: 15 },
  { productId: 7, inStock: true, quantity: 20 },
  { productId: 8, inStock: true, quantity: 10 },
  { productId: 9, inStock: true, quantity: 40 },
  { productId: 10, inStock: true, quantity: 35 },
  { productId: 11, inStock: false, quantity: 0, alternatives: [products.find(p => p.id === 12)!] },
  { productId: 12, inStock: true, quantity: 45 },
];

export const getStockInfo = (productId: number): StockItem | undefined => {
  return stockData.find(item => item.productId === productId);
};

export const isProductInStock = (productId: number): boolean => {
  const stockInfo = getStockInfo(productId);
  return stockInfo ? stockInfo.inStock : true;
};

export const getProductAlternatives = (productId: number): Product[] => {
  const stockInfo = getStockInfo(productId);
  return stockInfo?.alternatives || [];
};

// Generate alternatives based on category and similar products
export const generateAlternatives = (product: Product): Product[] => {
  const sameCategory = products.filter(p => 
    p.id !== product.id && 
    p.category === product.category
  );
  
  // Return up to 3 alternatives from the same category
  return sameCategory.slice(0, 3);
};