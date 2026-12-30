import { NextRequest, NextResponse } from "next/server";
import { CONSTRUCTION_CONTACT } from "@/lib/construction-config";
import { LOGISTICS_CONTACT } from "@/lib/logistics-config";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import { quoteSubmissionSchema } from "@/lib/validation/quote";

// Sliding-window in-memory rate limit (6 submissions / minute per IP).
// For multi-instance deployments, pair with an Edge/Redis limiter.
const rateMap = new Map<string, number[]>();
const WINDOW_MS = 60_000;
const MAX_REQUESTS = 6;

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const prev = (rateMap.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (prev.length >= MAX_REQUESTS) return true;
  prev.push(now);
  rateMap.set(ip, prev);
  return false;
}

function makeFallbackRef(division: "logistics" | "construction"): string {
  const tag = division === "construction" ? "CON" : "LOG";
  const d = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `NLC-${tag}-${d}-${rand}`;
}

export async function POST(req: NextRequest) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (isRateLimited(ip)) {
    return NextResponse.json(
      {
        ok: false,
        error: "Too many submissions. Please wait a minute and try again.",
      },
      { status: 429 }
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request payload." },
      { status: 400 }
    );
  }

  const parsed = quoteSubmissionSchema.safeParse(rawBody);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    const isHoneypot = firstIssue?.path.includes("website");
    return NextResponse.json(
      {
        ok: false,
        error: firstIssue?.message || "Please check the submitted fields.",
      },
      { status: isHoneypot ? 403 : 400 }
    );
  }

  const data = parsed.data;
  const division = data.division;
  let referenceCode = makeFallbackRef(division);
  let enquiryId: string | null = null;
  let persisted = false;

  // Persist to Supabase `public.enquiries` when server credentials are configured.
  // Triggers automatically populate `division_id`, atomic `reference_code`
  // (`NLC-LOG-YYYYMMDD-XXXX` / `NLC-CON-YYYYMMDD-XXXX`), and initial audit log.
  const supabaseAdmin = createSupabaseAdminClient();
  if (supabaseAdmin) {
    try {
      const insertPayload = {
        division_slug: division,
        enquiry_type:
          division === "construction"
            ? ("consultation_request" as const)
            : ("quote_request" as const),
        full_name: data.fullName,
        company_name: data.companyName ?? null,
        phone: data.phone,
        email: data.email ?? null,
        pickup_location: division === "logistics" ? data.pickup ?? null : null,
        drop_location: division === "logistics" ? data.drop ?? null : null,
        material_type: division === "logistics" ? data.material ?? null : null,
        approx_weight: division === "logistics" ? data.weight ?? null : null,
        vehicle_type: division === "logistics" ? data.vehicleType ?? null : null,
        project_type:
          division === "construction" ? data.projectType ?? null : null,
        site_location:
          division === "construction" ? data.location ?? null : null,
        preferred_date: data.date ?? null,
        notes: data.notes ?? null,
        source_page: data.sourcePage ?? null,
        idempotency_key: data.idempotencyKey ?? null,
        consent_privacy: true,
      };

      const { data: inserted, error: insertError } = await supabaseAdmin
        .from("enquiries")
        .insert(insertPayload)
        .select("id, reference_code")
        .single();

      if (insertError) {
        // Handle duplicate idempotency_key cleanly without double-creating rows
        if (insertError.code === "23505" && data.idempotencyKey) {
          const { data: existing } = await supabaseAdmin
            .from("enquiries")
            .select("id, reference_code")
            .eq("idempotency_key", data.idempotencyKey)
            .maybeSingle();
          if (existing) {
            enquiryId = existing.id;
            referenceCode = existing.reference_code;
            persisted = true;
          }
        } else {
          return NextResponse.json(
            {
              ok: false,
              error:
                "Could not save your enquiry right now. Please try WhatsApp or call us directly.",
            },
            { status: 500 }
          );
        }
      } else if (inserted) {
        enquiryId = inserted.id;
        referenceCode = inserted.reference_code;
        persisted = true;
      }
    } catch {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Could not save your enquiry right now. Please try WhatsApp or call us directly.",
        },
        { status: 500 }
      );
    }
  }

  // Build ready-to-send summary for WhatsApp / Email handoff & optional webhook
  const lines =
    division === "logistics"
      ? [
          `New Logistics Quote Request (${referenceCode})`,
          `Name: ${data.fullName}`,
          `Phone: ${data.phone}`,
          data.email ? `Email: ${data.email}` : null,
          `Pickup: ${data.pickup ?? "-"}`,
          `Drop: ${data.drop ?? "-"}`,
          `Material: ${data.material ?? "-"}`,
          `Weight: ${data.weight ?? "-"}`,
          `Vehicle: ${data.vehicleType ?? "-"}`,
          `Date: ${data.date ?? "-"}`,
          data.notes ? `Notes: ${data.notes}` : null,
        ].filter(Boolean)
      : [
          `New Construction Quote / Consultation (${referenceCode})`,
          `Name: ${data.fullName}`,
          `Phone: ${data.phone}`,
          data.email ? `Email: ${data.email}` : null,
          `Project Type: ${data.projectType ?? "-"}`,
          `Site Location: ${data.location ?? "-"}`,
          `Timeline: ${data.date ?? "-"}`,
          data.notes ? `Scope: ${data.notes}` : null,
        ].filter(Boolean);

  const summaryText = lines.join("\n");

  const whatsappDigits =
    division === "construction"
      ? CONSTRUCTION_CONTACT.whatsappDigits
      : LOGISTICS_CONTACT.whatsappDigits;
  const targetEmail =
    division === "construction"
      ? CONSTRUCTION_CONTACT.email
      : LOGISTICS_CONTACT.email;

  const whatsappAlertUrl = `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(summaryText)}`;
  const emailAlertUrl = `mailto:${targetEmail}?subject=${encodeURIComponent(
    `${division === "construction" ? "Construction" : "Logistics"} Quote Request — ${referenceCode}`
  )}&body=${encodeURIComponent(summaryText)}`;

  // Optional server-side webhook notification (e.g. Google Apps Script secondary backend).
  // Never exposes secrets to browsers; passes optional shared secret if configured.
  let automatedAlertSent = false;
  const webhookUrl = process.env.QUOTE_ALERT_WEBHOOK_URL;
  const webhookSecret = process.env.QUOTE_ALERT_WEBHOOK_SECRET || undefined;
  if (webhookUrl) {
    try {
      const r = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          secret: webhookSecret,
          enquiryId,
          referenceCode,
          division,
          persistedInSupabase: persisted,
          sourcePage: data.sourcePage ?? null,
          summaryText,
          payload: {
            fullName: data.fullName,
            companyName: data.companyName ?? null,
            phone: data.phone,
            email: data.email ?? null,
            pickup: data.pickup ?? null,
            drop: data.drop ?? null,
            material: data.material ?? null,
            weight: data.weight ?? null,
            vehicleType: data.vehicleType ?? null,
            projectType: data.projectType ?? null,
            location: data.location ?? null,
            date: data.date ?? null,
            notes: data.notes ?? null,
          },
        }),
      });
      automatedAlertSent = r.ok;
    } catch {
      automatedAlertSent = false;
    }

    if (automatedAlertSent && supabaseAdmin && enquiryId) {
      try {
        await supabaseAdmin
          .from("enquiries")
          .update({
            automated_alert_sent: true,
            alert_sent_at: new Date().toISOString(),
          })
          .eq("id", enquiryId);
      } catch {
        // Non-blocking: enquiry is already saved and webhook delivered
      }
    }
  }

  return NextResponse.json(
    {
      ok: true,
      referenceCode,
      persisted,
      automatedAlertSent,
      whatsappAlertUrl,
      emailAlertUrl,
      note: automatedAlertSent
        ? "Thank you — your enquiry has been saved and sent to our team."
        : persisted
          ? "Thank you — your enquiry has been recorded. Use the WhatsApp or Email button below for the fastest response."
          : "Your enquiry is ready. Use the WhatsApp or Email button below to send it directly to our team for the fastest response.",
    },
    { status: 201 }
  );
}
