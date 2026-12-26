"use client";

import { useSearchParams } from "next/navigation";
import InquiryForm from "./InquiryForm";

export default function RfqFormWithQuery() {
  const searchParams = useSearchParams();
  const partNumber = searchParams.get("partNumber") || "";
  const productName = searchParams.get("productName") || "";

  return (
    <InquiryForm
      key={`${partNumber}|${productName}`}
      defaultInquiryType="Request a Quote"
      defaultPartNumber={partNumber}
      defaultProductName={productName}
    />
  );
}
