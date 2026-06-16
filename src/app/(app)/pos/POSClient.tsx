"use client";

import { useState, useTransition, useEffect } from "react";
import { money } from "@/lib/format";
import type { POSProduct, HeldOrder, CheckoutResult } from "./types";
import { useCart } from "./hooks/useCart";
import { CategoryTabs } from "./components/CategoryTabs";
import { ProductGrid } from "./components/ProductGrid";
import { CartPanel } from "./components/CartPanel";
import { SaleReceipt } from "./components/SaleReceipt";
import { checkout } from "./actions";

const HELD_KEY = "pos_held_orders";

function loadHeldOrders(): HeldOrder[] {
  try {
    const raw = localStorage.getItem(HELD_KEY);
    if (!raw) return [];
    const orders: HeldOrder[] = JSON.parse(raw);
    const now = Date.now();
    return orders.filter((o) => now - o.timestamp < 86_400_000);
  } catch {
    return [];
  }
}

export function POSClient({
  products,
  categories,
  taxRate = 0,
}: {
  products: POSProduct[];
  categories: { id: number; name: string }[];
  taxRate?: number;
}) {
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<"cash" | "card" | "mobile" | "other">("cash");
  const [msg, setMsg] = useState<{ kind: "ok" | "err"; text: string } | null>(null);
  const [pending, start] = useTransition();

  const {
    lines,
    discount,
    subtotal,
    taxable,
    add,
    setQty,
    remove,
    clear,
    setDiscount,
    restore,
  } = useCart();

  // Receipt modal
  const [receipt, setReceipt] = useState<{
    receiptNo: string;
    lines: typeof lines;
    subtotal: number;
    discount: number;
    taxable: number;
    tax: number;
    total: number;
    paymentMethod: string;
  } | null>(null);

  // Cart map for badge counts
  const cartMap = new Map(lines.map((l) => [l.product.id, l.qty]));

  // Checkout
  function handleComplete() {
    if (lines.length === 0) return;
    setMsg(null);
    start(async () => {
      const res: CheckoutResult = await checkout({
        paymentMethod,
        discount,
        items: lines.map((l) => ({ productId: l.product.id, qty: l.qty })),
      });
      if (res.ok) {
        const tax = res.total - taxable;
        setReceipt({
          receiptNo: res.receiptNo,
          lines: [...lines],
          subtotal,
          discount,
          taxable,
          tax,
          total: res.total,
          paymentMethod,
        });
        clear();
      } else {
        setMsg({ kind: "err", text: res.error });
      }
    });
  }

  // Hold / Recall
  function handleHold() {
    const orders = loadHeldOrders();
    orders.push({
      cart: lines.map((l) => ({ ...l })),
      discount,
      timestamp: Date.now(),
    });
    if (orders.length > 5) orders.shift();
    localStorage.setItem(HELD_KEY, JSON.stringify(orders));
    clear();
    setMsg({ kind: "ok", text: "Sale held. Press F6 to recall." });
  }

  function handleRecall() {
    const orders = loadHeldOrders();
    if (orders.length === 0) {
      setMsg({ kind: "err", text: "No held sales." });
      return;
    }
    const last = orders[orders.length - 1];
    restore(last.cart, last.discount);
    localStorage.setItem(HELD_KEY, JSON.stringify(orders.slice(0, -1)));
    setMsg(null);
  }

  // Keyboard shortcuts
  useEffect(() => {
    function handler(e: KeyboardEvent) {
      if (e.key === "F5") {
        e.preventDefault();
        handleHold();
      }
      if (e.key === "F6") {
        e.preventDefault();
        handleRecall();
      }
    }
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  });

  // Receipt print
  function handlePrintReceipt() {
    if (!receipt) return;
    const w = window.open("", "_blank");
    if (!w) return;
    w.document.write(printReceiptHTML(receipt));
    w.document.close();
    w.print();
  }

  return (
    <div className="grid min-h-0 grid-cols-1 gap-5 pt-4 md:h-[calc(100vh-9rem)] md:grid-cols-[1fr_320px] lg:grid-cols-[1fr_400px]">
      {/* Catalog */}
      <div className="flex min-h-0 flex-col">
        <CategoryTabs categories={categories} active={activeCategory} onChange={setActiveCategory} />
        <ProductGrid
          products={products}
          cartMap={cartMap}
          activeCategory={activeCategory}
          onAdd={add}
        />
      </div>

      {/* Cart */}
      <CartPanel
        lines={lines}
        discount={discount}
        subtotal={subtotal}
        taxable={taxable}
        paymentMethod={paymentMethod}
        pending={pending}
        statusMsg={msg}
        onSetQty={setQty}
        onRemove={remove}
        onDiscountChange={setDiscount}
        onPaymentChange={setPaymentMethod}
        onComplete={handleComplete}
        onHold={handleHold}
        onRecall={handleRecall}
      />

      {/* Receipt Modal */}
      <SaleReceipt
        open={receipt !== null}
        receiptNo={receipt?.receiptNo ?? ""}
        lines={receipt?.lines ?? []}
        subtotal={receipt?.subtotal ?? 0}
        discount={receipt?.discount ?? 0}
        taxable={receipt?.taxable ?? 0}
        tax={receipt?.tax ?? 0}
        total={receipt?.total ?? 0}
        paymentMethod={(receipt?.paymentMethod as "cash" | "card" | "mobile" | "other") ?? "cash"}
        onClose={() => setReceipt(null)}
        onPrint={handlePrintReceipt}
      />
    </div>
  );
}

function printReceiptHTML(receipt: {
  receiptNo: string;
  lines: { product: POSProduct; qty: number }[];
  subtotal: number;
  discount: number;
  total: number;
  paymentMethod: string;
}) {
  return `<!DOCTYPE html>
<html><head><meta charset="utf-8"><title>Receipt ${receipt.receiptNo}</title>
<style>
  body { font-family: 'Courier New', monospace; font-size: 14px; width: 80mm; margin: 0 auto; padding: 8mm; }
  h1 { text-align: center; font-size: 16px; margin-bottom: 4px; }
  hr { border: none; border-top: 1px dashed #000; }
  table { width: 100%; border-collapse: collapse; }
  td:last-child { text-align: right; }
  .total td { font-weight: bold; font-size: 16px; padding-top: 4px; }
  @media print { @page { margin: 0; } body { margin: 0; padding: 4mm; } }
</style></head><body>
  <h1>SALE RECEIPT</h1>
  <p style="text-align:center;font-size:12px">${receipt.receiptNo}</p>
  <hr>
  <table>${receipt.lines
    .map(
      (l) =>
        `<tr><td>${l.product.name} &times; ${l.qty}</td><td>${money(
          l.product.price * l.qty
        )}</td></tr>`
    )
    .join("")}</table>
  <hr>
  <table>
    <tr><td>Subtotal</td><td>${money(receipt.subtotal)}</td></tr>
    <tr><td>Discount</td><td>-${money(receipt.discount)}</td></tr>
    <tr class="total"><td>TOTAL</td><td>${money(receipt.total)}</td></tr>
  </table>
  <hr>
  <p style="text-align:center;font-size:12px">${receipt.paymentMethod.toUpperCase()}</p>
  <p style="text-align:center;font-size:11px">Thank you!</p>
</body></html>`;
}
