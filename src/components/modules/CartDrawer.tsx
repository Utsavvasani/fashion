"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useCart, useCurrency } from "@/hooks";
import { CloseIcon } from "@/components/ui/Icons";
import { FashionArtwork } from "@/components/ui/FashionArtwork";

export function CartDrawer() {
  const {
    items,
    isOpen,
    closeCart,
    removeItem,
    updateQuantity,
    clearCart,
    subtotalInr,
  } = useCart();
  const { format } = useCurrency();
  const [orderPlaced, setOrderPlaced] = useState(false);

  if (!isOpen) return null;

  const handleCheckout = () => {
    setOrderPlaced(true);
    setTimeout(() => {
      clearCart();
      setOrderPlaced(false);
      closeCart();
    }, 2400);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="fixed inset-0 bg-black/45" onClick={closeCart} />

      <div className="relative w-full max-w-md bg-white h-full flex flex-col shadow-2xl">
        {/* Drawer Header */}
        <div className="px-6 py-5 border-b border-[#e6e0d8] flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold tracking-[0.2em] uppercase text-[#1a1a1a]">
              Shopping Bag
            </h2>
            <p className="text-[11px] text-[#6e6a66] mt-0.5">
              Complimentary global shipping on orders over $300
            </p>
          </div>
          <button
            type="button"
            onClick={closeCart}
            className="p-1 text-[#1a1a1a] hover:text-[#8b1e3f] cursor-pointer"
            aria-label="Close bag"
          >
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {orderPlaced ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-12 h-12 rounded-full bg-[#2e5a44] text-white flex items-center justify-center text-lg mb-4">
                ✓
              </div>
              <h3 className="text-base font-medium text-[#1a1a1a]">
                Order Confirmed
              </h3>
              <p className="text-xs text-[#6e6a66] mt-2 max-w-xs">
                Thank you for shopping with Aza Fashions. Our atelier concierge will send your dispatch details shortly.
              </p>
            </div>
          ) : items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <p className="text-sm font-medium text-[#1a1a1a]">
                Your shopping bag is empty
              </p>
              <p className="text-xs text-[#6e6a66] mt-1.5 max-w-xs">
                Discover curated couture lehengas, sarees, and designer menswear.
              </p>
              <Link
                href="/products"
                onClick={closeCart}
                className="mt-6 bg-[#1a1a1a] text-white text-[11px] font-semibold tracking-[0.18em] uppercase px-6 py-3 hover:bg-[#8b1e3f] transition-colors"
              >
                Explore Collection
              </Link>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={`${item.product.id}-${item.size}`}
                className="flex gap-4 pb-5 border-b border-[#f0ebe4]"
              >
                <Link
                  href={`/products/${item.product.slug}`}
                  onClick={closeCart}
                  className="w-20 h-28 shrink-0 overflow-hidden border border-[#e6e0d8]"
                >
                  <FashionArtwork
                    palette={item.product.palette}
                    patternType={item.product.patternType}
                  />
                </Link>

                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-[10px] font-semibold tracking-[0.14em] uppercase text-[#1a1a1a]">
                        {item.product.designer}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeItem(item.product.id, item.size)}
                        className="text-[10px] text-[#6e6a66] hover:text-[#8b1e3f] underline cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                    <p className="text-xs text-[#4a4642] mt-0.5 line-clamp-1">
                      {item.product.title}
                    </p>
                    <p className="text-[11px] text-[#6e6a66] mt-1">
                      Size: <span className="font-medium text-[#1a1a1a]">{item.size}</span>
                    </p>
                  </div>

                  <div className="flex items-center justify-between mt-3">
                    <div className="flex items-center border border-[#e6e0d8]">
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(
                            item.product.id,
                            item.size,
                            item.quantity - 1
                          )
                        }
                        className="px-2.5 py-1 text-xs hover:bg-[#faf8f5] cursor-pointer"
                      >
                        −
                      </button>
                      <span className="px-2.5 py-1 text-xs font-medium">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(
                            item.product.id,
                            item.size,
                            item.quantity + 1
                          )
                        }
                        className="px-2.5 py-1 text-xs hover:bg-[#faf8f5] cursor-pointer"
                      >
                        +
                      </button>
                    </div>

                    <span className="text-xs font-semibold text-[#1a1a1a]">
                      {format(item.product.priceInr * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Drawer Footer */}
        {items.length > 0 && !orderPlaced && (
          <div className="p-6 border-t border-[#e6e0d8] bg-[#faf8f5]">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-[#6e6a66] uppercase tracking-wider">
                Estimated Subtotal
              </span>
              <span className="text-base font-semibold text-[#1a1a1a]">
                {format(subtotalInr)}
              </span>
            </div>
            <p className="text-[11px] text-[#6e6a66] mb-4">
              Taxes and duties calculated at checkout.
            </p>
            <button
              type="button"
              onClick={handleCheckout}
              className="w-full bg-[#8b1e3f] hover:bg-[#6e1530] text-white text-xs font-semibold tracking-[0.2em] uppercase py-4 transition-colors cursor-pointer"
            >
              Proceed to Checkout
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
