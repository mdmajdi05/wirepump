import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const inquirySchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required").max(120),
  companyName: z.string().trim().min(1, "Company name is required").max(160),
  email: z.string().trim().email("Valid business email is required").max(160),
  phone: z.string().trim().max(40).optional().default(""),
  country: z.string().trim().min(2, "Country is required").max(80),
  inquiryType: z
    .enum([
      "Request a Quote",
      "Product Information",
      "Bulk Order Inquiry",
      "Availability Inquiry",
      "Technical Specification",
      "Contact Sales",
    ])
    .optional()
    .default("Request a Quote"),
  productName: z.string().trim().max(180).optional().default(""),
  partNumber: z.string().trim().max(120).optional().default(""),
  quantity: z.string().trim().max(60).optional().default(""),
  message: z.string().trim().min(10, "Please include inquiry details").max(3000),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = inquirySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: "Please check the highlighted fields.",
          issues: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    // In production, connect this payload to your SMTP / CRM / ticketing service.
    return NextResponse.json(
      {
        ok: true,
        message:
          "Your inquiry has been received and formatted for our sales desk at sales@wirepump.com.",
        summary: {
          inquiryType: parsed.data.inquiryType,
          partNumber: parsed.data.partNumber || undefined,
          productName: parsed.data.productName || undefined,
        },
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request payload." },
      { status: 400 }
    );
  }
}
