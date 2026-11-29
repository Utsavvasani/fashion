"use client";

import React from "react";
import { UserOrder } from "@/types";
import { CloseIcon } from "@/components/ui/Icons";

interface OrderDetailModalProps {
  order: UserOrder | null;
  onClose: () => void;
  format: (priceInr: number) => string;
}

const STEPS = ["Order Confirmed", "Dispatched", "Delivered"] as const;

export function OrderDetailModal({
  order,
  onClose,
  format,
}: OrderDetailModalProps) {
  if (!order) return null;

  const currentStepIdx =
    order.status === "Delivered"
      ? 2
      : order.status === "Dispatched"
      ? 1
      : order.status === "In Production"
      ? 0
      : -1;

  const isDeposit = order.paymentStatus === "Deposit Paid";
  const depositAmount = isDeposit ? Math.min(50000, order.totalInr) : order.totalInr;
  const balanceDue = isDeposit ? Math.max(0, order.totalInr - 50000) : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/50" onClick={onClose} />

      <div className="relative w-full max-w-2xl bg-white border border-[#e5e5e5] shadow-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#ececec] bg-[#fbf4f0] flex items-start justify-between gap-4">
          <div>
            <span className="text-[10px] tracking-[0.22em] uppercase text-[#b5451b]">
              ORDER SUMMARY • {order.date}
            </span>
            <h2 className="font-editorial text-2xl sm:text-3xl font-normal text-[#1a1a1a] mt-0.5">
              Order #{order.id}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close order details"
            className="p-1 text-[#333333] hover:text-[#b5451b] cursor-pointer"
          >
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6 text-xs">
          {/* Status & Payment Badges */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#f0f0f0]">
            <div className="flex flex-wrap items-center gap-2">
              {order.status !== "In Production" && (
                <span
                  className={`text-[10px] tracking-wider uppercase px-3 py-1 ${
                    order.status === "Delivered"
                      ? "bg-[#eef5f0] text-[#2e5a44]"
                      : order.status === "Cancelled"
                      ? "bg-[#fdf2f0] text-[#b5451b]"
                      : "bg-[#fbf4f0] text-[#b5451b]"
                  }`}
                >
                  {order.status}
                </span>
              )}
              {order.paymentStatus && (
                <span className="text-[10px] tracking-wider uppercase px-3 py-1 border border-[#2e5a44]/30 bg-[#eef5f0] text-[#2e5a44]">
                  {order.paymentStatus}
                </span>
              )}
            </div>

            {order.razorpayPaymentId && (
              <span className="text-[11px] font-light text-[#666666]">
                Payment ID:{" "}
                <strong className="font-normal text-[#1a1a1a]">
                  {order.razorpayPaymentId}
                </strong>
              </span>
            )}
          </div>

          {/* Progress Tracker */}
          {order.status !== "Cancelled" && (
            <div>
              <p className="text-[10px] tracking-[0.18em] uppercase text-[#666666] mb-3">
                Order Progress
              </p>
              <div className="grid grid-cols-3 gap-2">
                {STEPS.map((step, idx) => {
                  const completed = idx <= currentStepIdx;
                  return (
                    <div key={step} className="space-y-1.5">
                      <div
                        className={`h-1.5 w-full ${
                          completed ? "bg-[#b5451b]" : "bg-[#ececec]"
                        }`}
                      />
                      <span
                        className={`block text-[11px] ${
                          completed
                            ? "text-[#1a1a1a] font-normal"
                            : "text-[#888888] font-light"
                        }`}
                      >
                        {step}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Item & Payment Breakdown */}
          <div className="border border-[#ececec] bg-[#faf8f5] p-4 space-y-3">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-[10px] tracking-[0.16em] uppercase text-[#b5451b]">
                  {order.designer}
                </span>
                <p className="text-sm font-normal text-[#1a1a1a] mt-0.5">
                  {order.title}
                </p>
                <p className="text-[11px] font-light text-[#666666] mt-1">
                  Quantity: {order.itemsCount} Item{order.itemsCount > 1 ? "s" : ""}
                </p>
              </div>
              <span className="text-sm font-medium text-[#1a1a1a] shrink-0">
                {format(order.totalInr)}
              </span>
            </div>

            <div className="pt-3 border-t border-[#e5e5e5] space-y-1.5 text-[11px] font-light">
              <div className="flex justify-between">
                <span className="text-[#666666]">Order Total</span>
                <span className="text-[#1a1a1a]">{format(order.totalInr)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#666666]">Amount Paid</span>
                <span className="text-[#2e5a44] font-normal">
                  {format(depositAmount)}
                </span>
              </div>
              {balanceDue > 0 && (
                <div className="flex justify-between">
                  <span className="text-[#666666]">Balance Due on Dispatch</span>
                  <span className="text-[#b5451b] font-normal">
                    {format(balanceDue)}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Shipping & Billing Addresses */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="border border-[#ececec] p-4">
              <span className="block text-[10px] tracking-[0.16em] uppercase text-[#b5451b] mb-2">
                Shipping Address
              </span>
              {order.shippingAddress ? (
                <div className="font-light text-[#444444] space-y-0.5 leading-relaxed">
                  <p className="font-normal text-[#1a1a1a]">
                    {order.shippingAddress.fullName}
                  </p>
                  <p>{order.shippingAddress.line1}</p>
                  <p>
                    {order.shippingAddress.city}, {order.shippingAddress.state}{" "}
                    {order.shippingAddress.pincode}
                  </p>
                  <p>{order.shippingAddress.phone}</p>
                </div>
              ) : (
                <p className="font-light text-[#888888]">Not recorded</p>
              )}
            </div>

            <div className="border border-[#ececec] p-4">
              <span className="block text-[10px] tracking-[0.16em] uppercase text-[#666666] mb-2">
                Billing Address
              </span>
              {order.billingAddress ? (
                <div className="font-light text-[#444444] space-y-0.5 leading-relaxed">
                  <p className="font-normal text-[#1a1a1a]">
                    {order.billingAddress.fullName}
                  </p>
                  <p>{order.billingAddress.line1}</p>
                  <p>
                    {order.billingAddress.city}, {order.billingAddress.state}{" "}
                    {order.billingAddress.pincode}
                  </p>
                  <p>{order.billingAddress.phone}</p>
                </div>
              ) : (
                <p className="font-light text-[#888888]">Same as shipping</p>
              )}
            </div>
          </div>

          {/* Footer Actions */}
          <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
            <a
              href={`https://wa.me/918291990059?text=${encodeURIComponent(
                `Hi Aza Concierge, I need assistance with Order #${order.id}`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="border border-[#b5451b] text-[#b5451b] hover:bg-[#fbf4f0] px-4 py-2.5 text-[11px] uppercase tracking-wider transition-colors"
            >
              WhatsApp Concierge
            </a>
            <button
              type="button"
              onClick={onClose}
              className="bg-[#1a1a1a] text-white px-6 py-2.5 text-[11px] uppercase tracking-wider cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
