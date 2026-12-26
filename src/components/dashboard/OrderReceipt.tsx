"use client";

import { format } from "date-fns";
import { Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatBDT } from "@/lib/format";

const SITE_URL = "https://bechedaw-nayanbddm.vercel.app";

interface OrderReceiptProps {
  order: {
    id: string;
    listingTitle: string;
    amount: number;
    status: string;
    paymentStatus: string;
    createdAt: string;
    shippingAddress: {
      fullName: string;
      phone: string;
      address: string;
      city: string;
      postalCode: string;
    };
    seller?: {
      name: string;
      businessName: string;
    } | null;
  };
}

export function OrderReceiptButtonAndSheet({ order }: OrderReceiptProps) {
  const handlePrint = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  const sellerLabel =
    order.seller?.businessName || order.seller?.name || "Verified Seller";

  return (
    <>
      <Button
        type="button"
        variant="outline"
        onClick={handlePrint}
        className="h-9 rounded-lg border-[#E5E7EB] bg-white px-4 text-xs font-semibold text-[#1F2937] hover:bg-[#F3F4F2]"
      >
        <Printer className="h-4 w-4 text-[#0F766E]" aria-hidden="true" />
        Print Receipt
      </Button>

      <div
        aria-hidden="true"
        className="printable-receipt hidden print:block"
      >
        <div className="border-b-2 border-[#0F766E] pb-4">
          <a
            href={SITE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block text-2xl font-extrabold text-[#1F2937] no-underline"
          >
            Bechedaw<span className="text-[#F59E0B]">.com</span>
          </a>
          <p className="text-xs text-[#6B7280]">
            Official Paid Order Receipt ·{" "}
            <a
              href={SITE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-[#0F766E] underline"
            >
              {SITE_URL}
            </a>
          </p>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-6 text-sm">
          <div>
            <p className="text-xs font-semibold uppercase text-[#6B7280]">
              Order ID
            </p>
            <p className="mt-0.5 font-mono font-semibold text-[#1F2937]">
              {order.id}
            </p>
            <p className="mt-3 text-xs font-semibold uppercase text-[#6B7280]">
              Order Date
            </p>
            <p className="mt-0.5 text-[#1F2937]">
              {format(new Date(order.createdAt), "MMM d, yyyy 'at' h:mm a")}
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase text-[#6B7280]">
              Payment Status
            </p>
            <p className="mt-0.5 font-semibold uppercase text-[#16A34A]">
              {order.paymentStatus}
            </p>
            <p className="mt-3 text-xs font-semibold uppercase text-[#6B7280]">
              Seller
            </p>
            <p className="mt-0.5 text-[#1F2937]">{sellerLabel}</p>
          </div>
        </div>

        <div className="mt-6 rounded-lg border border-[#E5E7EB] p-4 text-sm">
          <p className="text-xs font-semibold uppercase text-[#6B7280]">
            Shipped To
          </p>
          <p className="mt-1 font-semibold text-[#1F2937]">
            {order.shippingAddress.fullName}
          </p>
          <p className="text-[#374151]">{order.shippingAddress.address}</p>
          <p className="text-[#374151]">
            {order.shippingAddress.city} – {order.shippingAddress.postalCode}
          </p>
          <p className="text-[#374151]">Phone: {order.shippingAddress.phone}</p>
        </div>

        <table className="mt-6 w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-[#E5E7EB] text-left text-xs uppercase text-[#6B7280]">
              <th className="py-2">Item</th>
              <th className="py-2 text-right">Amount</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-[#E5E7EB]">
              <td className="py-3 font-medium text-[#1F2937]">
                {order.listingTitle}
              </td>
              <td className="py-3 text-right font-semibold text-[#1F2937]">
                {formatBDT(order.amount)}
              </td>
            </tr>
          </tbody>
          <tfoot>
            <tr>
              <td className="py-4 text-right font-bold text-[#1F2937]">
                Total Paid
              </td>
              <td className="py-4 text-right text-lg font-extrabold text-[#0F766E]">
                {formatBDT(order.amount)}
              </td>
            </tr>
          </tfoot>
        </table>

        <p className="mt-8 border-t border-[#E5E7EB] pt-4 text-center text-xs text-[#6B7280]">
          Thank you for shopping sustainably on{" "}
          <a
            href={SITE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-[#0F766E] underline"
          >
            {SITE_URL}
          </a>
          . Payments verified via Stripe.
        </p>
      </div>
    </>
  );
}
