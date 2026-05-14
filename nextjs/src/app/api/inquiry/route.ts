import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@/lib/pocketbase";
import {
  MIN_SUBMIT_TIME_MS,
  MAX_IMAGES_PER_INQUIRY,
} from "@/lib/constants";

export async function POST(request: NextRequest) {
  const formData = await request.formData();

  // 1. Honeypot check — if the hidden "website" field is filled, silently reject
  const website = formData.get("website")?.toString();
  if (website && website.length > 0) {
    return NextResponse.json({ message: "Success" }, { status: 200 });
  }

  // 2. Time-based check — bots submit instantly, humans take seconds
  const loadTimestamp = parseInt(
    formData.get("loadTimestamp")?.toString() || "0"
  );
  if (Date.now() - loadTimestamp < MIN_SUBMIT_TIME_MS) {
    return NextResponse.json({ message: "Success" }, { status: 200 });
  }

  // 3. Extract and validate required fields
  const name = formData.get("name")?.toString().trim();
  const email = formData.get("email")?.toString().trim();
  const phone = formData.get("phone")?.toString().trim();
  const message = formData.get("message")?.toString().trim();

  if (!name || !email || !phone || !message) {
    return NextResponse.json(
      { message: "Toate câmpurile obligatorii trebuie completate." },
      { status: 400 }
    );
  }

  // 4. Validate images
  const images = formData
    .getAll("images")
    .filter((v): v is File => v instanceof File);
  if (images.length > MAX_IMAGES_PER_INQUIRY) {
    return NextResponse.json(
      { message: `Maxim ${MAX_IMAGES_PER_INQUIRY} poze acceptate.` },
      { status: 400 }
    );
  }

  // 5. Submit to PocketBase via FormData
  const pb = createServerClient();
  try {
    const pbFormData = new FormData();
    pbFormData.append("name", name);
    pbFormData.append("email", email);
    pbFormData.append("phone", phone);
    pbFormData.append("message", message);
    pbFormData.append("status", "nou");
    for (const img of images) {
      pbFormData.append("images", img);
    }

    await pb.collection("inquiries").create(pbFormData);

    return NextResponse.json(
      { message: "Cererea a fost trimisă cu succes." },
      { status: 200 }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    // Log all error properties for debugging
    if (err instanceof Error) {
      const e = err as Error & { status?: number; url?: string; data?: unknown; response?: unknown; cause?: unknown };
      console.error("PocketBase error details:", JSON.stringify({
        message: e.message,
        status: e.status,
        url: e.url,
        data: e.data,
        response: e.response,
        cause: e.cause,
      }, null, 2));
    }
    console.error("Inquiry submission failed:", message);
    return NextResponse.json(
      { message: `A apărut o eroare: ${message}` },
      { status: 500 }
    );
  }
}
