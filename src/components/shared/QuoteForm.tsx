"use client";

import React, { useMemo, useState } from "react";
import { CheckCircle2, Mail, MessageCircle, ShieldCheck } from "lucide-react";
import { VEHICLE_TYPE_OPTIONS } from "@/lib/logistics-config";

interface QuoteFormProps {
  division: "logistics" | "construction";
  defaultService?: string;
}

interface SubmitResult {
  referenceCode: string;
  automatedAlertSent: boolean;
  whatsappAlertUrl: string;
  emailAlertUrl: string;
  note: string;
}

export function QuoteForm({ division, defaultService = "" }: QuoteFormProps) {
  const isLogistics = division === "logistics";

  // Client-side arithmetic spam challenge (re-verified server-side in /api/quote)
  const challenge = useMemo(() => {
    const a = 3 + ((division.length * 7) % 5);
    const b = 2 + ((defaultService.length + 3) % 6);
    return { a, b };
  }, [division, defaultService]);

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [pickup, setPickup] = useState("");
  const [drop, setDrop] = useState("");
  const [material, setMaterial] = useState("");
  const [weight, setWeight] = useState("");
  const [vehicleType, setVehicleType] = useState(
    defaultService || VEHICLE_TYPE_OPTIONS[0]
  );
  const [projectType, setProjectType] = useState(
    defaultService || "Civil & Structural Works"
  );
  const [location, setLocation] = useState("");
  const [date, setDate] = useState("");
  const [notes, setNotes] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [challengeAnswer, setChallengeAnswer] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SubmitResult | null>(null);
  const [idempotencyKey, setIdempotencyKey] = useState(() =>
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          division,
          fullName,
          phone,
          email,
          pickup,
          drop,
          material,
          weight,
          vehicleType,
          projectType,
          location,
          date,
          notes,
          sourcePage:
            typeof window !== "undefined" ? window.location.pathname : undefined,
          idempotencyKey,
          website,
          challengeA: challenge.a,
          challengeB: challenge.b,
          challengeAnswer: Number(challengeAnswer),
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json.error || "Could not submit your request. Please check the fields.");
      } else {
        setResult(json);
      }
    } catch {
      setError("Network error while submitting. Please try WhatsApp or click-to-call.");
    } finally {
      setSubmitting(false);
    }
  };

  if (result) {
    return (
      <div className="rounded-3xl border border-[#1B7F4B]/50 bg-[#0B1612]/90 p-6 sm:p-8">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="h-6 w-6 shrink-0 text-[#4ADE80]" />
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#4ADE80]">
              Enquiry Reference · {result.referenceCode}
            </p>
            <h3 className="mt-1 font-display text-2xl font-semibold text-white">
              Ready to Connect With Our Team
            </h3>
            <p className="mt-2 text-sm text-[#C7D2CC]">{result.note}</p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <a
            href={result.whatsappAlertUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-[#1B7F4B] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-white hover:bg-[#176c40]"
          >
            <MessageCircle className="h-4 w-4" />
            Send Alert via WhatsApp
          </a>
          <a
            href={result.emailAlertUrl}
            className="inline-flex items-center gap-2 rounded-full border border-[#F0A818]/50 bg-[#F0A818]/10 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#F0A818] hover:bg-[#F0A818]/20"
          >
            <Mail className="h-4 w-4" />
            Send Alert via Email
          </a>
          <button
            type="button"
            onClick={() => {
              setResult(null);
              setChallengeAnswer("");
              setIdempotencyKey(
                typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
                  ? crypto.randomUUID()
                  : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
              );
            }}
            className="rounded-full border border-white/15 px-5 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-[#C7CDD6] hover:border-white/40"
          >
            New Quote
          </button>
        </div>
      </div>
    );
  }

  const inputCls =
    "nlc-focus mt-1.5 w-full rounded-xl border border-white/15 bg-[#0A0E14] px-3.5 py-2.5 text-sm text-white placeholder:text-[#9AA4B2] focus:border-[#F0A818]";
  const labelCls = "block font-mono text-[10px] uppercase tracking-[0.2em] text-[#C7CDD6]";

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-3xl border border-white/15 bg-[#070A0F]/85 p-6 sm:p-8 backdrop-blur-xl shadow-2xl space-y-5"
      noValidate
    >
      {/* Honeypot anti-spam field (hidden from real users) */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="website">Website</label>
        <input
          id="website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="fullName" className={labelCls}>Full Name *</label>
          <input
            id="fullName"
            required
            className={inputCls}
            placeholder="Your name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="phone" className={labelCls}>Phone / WhatsApp *</label>
          <input
            id="phone"
            type="tel"
            required
            className={inputCls}
            placeholder="+91 ..."
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="email" className={labelCls}>Email (Optional)</label>
          <input
            id="email"
            type="email"
            className={inputCls}
            placeholder="you@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="date" className={labelCls}>
            {isLogistics ? "Pickup Date *" : "Preferred Consultation / Start Date"}
          </label>
          <input
            id="date"
            type="date"
            required={isLogistics}
            className={inputCls}
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>
      </div>

      {isLogistics ? (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="pickup" className={labelCls}>Pickup City / Location *</label>
              <input
                id="pickup"
                required
                className={inputCls}
                placeholder="Pickup location"
                value={pickup}
                onChange={(e) => setPickup(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="drop" className={labelCls}>Drop City / Location *</label>
              <input
                id="drop"
                required
                className={inputCls}
                placeholder="Drop location"
                value={drop}
                onChange={(e) => setDrop(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="material" className={labelCls}>Material / Cargo *</label>
              <input
                id="material"
                required
                className={inputCls}
                placeholder="e.g., Steel, Machinery, Pallets"
                value={material}
                onChange={(e) => setMaterial(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="weight" className={labelCls}>Approx. Weight *</label>
              <input
                id="weight"
                required
                className={inputCls}
                placeholder="e.g., 12 MT / 800 kg"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="vehicleType" className={labelCls}>Vehicle Type *</label>
              <select
                id="vehicleType"
                required
                className={inputCls}
                value={vehicleType}
                onChange={(e) => setVehicleType(e.target.value)}
              >
                {VEHICLE_TYPE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="projectType" className={labelCls}>Project Type *</label>
            <select
              id="projectType"
              required
              className={inputCls}
              value={projectType}
              onChange={(e) => setProjectType(e.target.value)}
            >
              <option>Civil &amp; Structural Works</option>
              <option>Commercial &amp; Industrial Buildings</option>
              <option>Infrastructure &amp; Earthworks</option>
              <option>Project Management &amp; Contracting</option>
              <option>Consultation / BOQ Review</option>
            </select>
          </div>
          <div>
            <label htmlFor="location" className={labelCls}>Site Location *</label>
            <input
              id="location"
              required
              className={inputCls}
              placeholder="City / Site area"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
          </div>
        </div>
      )}

      <div>
        <label htmlFor="notes" className={labelCls}>Additional Details</label>
        <textarea
          id="notes"
          rows={3}
          className={inputCls}
          placeholder={
            isLogistics
              ? "Dimensions, loading constraints, return load, urgency..."
              : "Brief project scope, built-up area, or tender details..."
          }
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </div>

      {/* Spam Protection Check */}
      <div className="rounded-2xl border border-white/10 bg-white/5 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs text-[#C7CDD6]">
          <ShieldCheck className="h-4 w-4 text-[#F0A818] shrink-0" aria-hidden="true" />
          <span>
            Spam check: What is <strong>{challenge.a} + {challenge.b}</strong>?
          </span>
        </div>
        <input
          type="number"
          inputMode="numeric"
          required
          aria-label="Spam verification answer"
          placeholder="Answer"
          className="nlc-focus w-28 rounded-xl border border-white/15 bg-[#0A0E14] px-3 py-1.5 text-sm text-white placeholder:text-[#9AA4B2] focus:border-[#F0A818]"
          value={challengeAnswer}
          onChange={(e) => setChallengeAnswer(e.target.value)}
        />
      </div>

      {error && (
        <div role="alert" className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-2.5 text-sm text-red-200">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="nlc-focus nlc-btn-gold w-full rounded-full py-3 text-xs font-semibold uppercase tracking-[0.18em] disabled:opacity-60"
      >
        {submitting ? "Submitting..." : isLogistics ? "Submit Logistics Quote Request" : "Submit Construction Enquiry"}
      </button>
    </form>
  );
}
