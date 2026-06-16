export type POSProduct = {
  id: string;
  sku: string;
  name: string;
  price: number;
  stockQty: number;
  categoryId: number | null;
  categoryName: string | null;
};

export type CartLine = {
  product: POSProduct;
  qty: number;
};

export type PaymentMethod = "cash" | "card" | "mobile" | "other";

export type CartAction =
  | { type: "ADD"; product: POSProduct }
  | { type: "SET_QTY"; productId: string; qty: number }
  | { type: "REMOVE"; productId: string }
  | { type: "CLEAR" }
  | { type: "SET_DISCOUNT"; discount: number }
  | { type: "RESTORE"; cart: CartLine[]; discount: number };

export type CartState = {
  lines: CartLine[];
  discount: number;
};

export type CheckoutInput = {
  paymentMethod: PaymentMethod;
  discount: number;
  items: { productId: string; qty: number }[];
};

export type CheckoutResult =
  | { ok: true; receiptNo: string; total: number }
  | { ok: false; error: string };

export type HeldOrder = {
  cart: CartLine[];
  discount: number;
  timestamp: number;
};
