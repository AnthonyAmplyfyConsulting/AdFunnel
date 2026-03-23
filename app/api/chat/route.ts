import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    // sendBeacon sends text/plain, regular fetch sends application/json
    const contentType = req.headers.get("content-type") || "";
    const leadData = contentType.includes("application/json")
      ? await req.json()
      : JSON.parse(await req.text());

    const webhookUrl = process.env.GHL_WEBHOOK_URL;

    if (!webhookUrl || webhookUrl === "YOUR_GHL_WEBHOOK_URL_HERE") {
      console.log("[api/chat] No GHL webhook configured — payload received:", JSON.stringify(leadData, null, 2));
      return NextResponse.json({ success: true, note: "No webhook configured — logged to console" });
    }

    const res = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(leadData),
    });

    if (!res.ok) {
      console.error(`[api/chat] Webhook responded with ${res.status}: ${await res.text()}`);
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("[api/chat] Error:", err);
    return NextResponse.json(
      { success: false, error: "Failed to process lead" },
      { status: 500 }
    );
  }
}
