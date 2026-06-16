"use client";

import { useReducer, useCallback, useMemo } from "react";
import type { CartAction, CartState, CartLine, POSProduct } from "../types";

const initialLines: CartLine[] = [];

function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case "ADD": {
      const found = state.lines.find((l) => l.product.id === action.product.id);
      if (found) {
        if (found.qty >= action.product.stockQty) return state;
        return {
          ...state,
          lines: state.lines.map((l) =>
            l.product.id === action.product.id ? { ...l, qty: l.qty + 1 } : l
          ),
        };
      }
      return { ...state, lines: [...state.lines, { product: action.product, qty: 1 }] };
    }
    case "SET_QTY": {
      const clamped = state.lines
        .map((l) =>
          l.product.id === action.productId
            ? { ...l, qty: Math.min(Math.max(action.qty, 0), l.product.stockQty) }
            : l
        )
        .filter((l) => l.qty > 0);
      return { ...state, lines: clamped };
    }
    case "REMOVE":
      return { ...state, lines: state.lines.filter((l) => l.product.id !== action.productId) };
    case "CLEAR":
      return { lines: [], discount: 0 };
    case "SET_DISCOUNT":
      return { ...state, discount: action.discount };
    case "RESTORE":
      return { lines: action.cart, discount: action.discount };
    default:
      return state;
  }
}

export function useCart() {
  const [state, dispatch] = useReducer(cartReducer, { lines: initialLines, discount: 0 });

  const add = useCallback((product: POSProduct) => dispatch({ type: "ADD", product }), []);
  const setQty = useCallback(
    (productId: string, qty: number) => dispatch({ type: "SET_QTY", productId, qty }),
    []
  );
  const remove = useCallback((productId: string) => dispatch({ type: "REMOVE", productId }), []);
  const clear = useCallback(() => dispatch({ type: "CLEAR" }), []);
  const setDiscount = useCallback(
    (discount: number) => dispatch({ type: "SET_DISCOUNT", discount }),
    []
  );
  const restore = useCallback(
    (cart: CartLine[], discount: number) => dispatch({ type: "RESTORE", cart, discount }),
    []
  );

  const subtotal = useMemo(
    () => state.lines.reduce((s, l) => s + l.product.price * l.qty, 0),
    [state.lines]
  );
  const taxable = useMemo(() => Math.max(subtotal - state.discount, 0), [subtotal, state.discount]);

  return {
    lines: state.lines,
    discount: state.discount,
    subtotal,
    taxable,
    itemCount: state.lines.length,
    add,
    setQty,
    remove,
    clear,
    setDiscount,
    restore,
  };
}
