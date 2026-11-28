"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

const inputClass =
  "w-full bg-surface border border-border-color rounded-md px-3.5 py-2.5 text-text-primary text-sm placeholder:text-text-secondary/50 focus:outline-none focus:border-accent transition-colors";

export function ContactForm() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    eventType: "",
    date: "",
    message: "",
    website: "", // honeypot field
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const set =
    (field: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(
          data.error || "Could not send request. Please email business@8beat.org directly."
        );
      }
      setSubmitted(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please email business@8beat.org directly."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="w-12 h-12 rounded-full bg-accent/15 flex items-center justify-center mb-4">
          <span className="text-accent text-xl">✓</span>
        </div>
        <h3 className="text-text-primary font-semibold text-lg mb-2">Request Sent</h3>
        <p className="text-text-secondary text-sm max-w-sm">
          Thanks, {form.name}! Your inquiry was sent to business@8beat.org and we&apos;ll reply to{" "}
          {form.email} within a few business days.
        </p>
        <button
          onClick={() => {
            setForm({
              name: "",
              email: "",
              eventType: "",
              date: "",
              message: "",
              website: "",
            });
            setSubmitted(false);
          }}
          className="mt-6 text-accent text-sm hover:underline cursor-pointer"
        >
          Send another request
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Honeypot — invisible to humans */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="contact-website">Website</label>
        <input
          id="contact-website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={form.website}
          onChange={set("website")}
        />
      </div>

      {error && (
        <div className="p-3 rounded border border-red-500/40 bg-red-500/10 text-red-200 text-xs leading-relaxed">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-text-secondary text-xs mb-1.5 uppercase tracking-wide">
            Name
          </label>
          <input
            type="text"
            required
            placeholder="Your name"
            value={form.name}
            onChange={set("name")}
            className={inputClass}
          />
        </div>
        <div>
          <label className="block text-text-secondary text-xs mb-1.5 uppercase tracking-wide">
            Email
          </label>
          <input
            type="email"
            required
            placeholder="you@example.com"
            value={form.email}
            onChange={set("email")}
            className={inputClass}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-text-secondary text-xs mb-1.5 uppercase tracking-wide">
            Event Type
          </label>
          <select
            required
            value={form.eventType}
            onChange={set("eventType")}
            className={cn(inputClass, "cursor-pointer")}
          >
            <option value="" disabled>
              Select type
            </option>
            <option value="concert">Public Concert</option>
            <option value="private">Private Event</option>
            <option value="corporate">Corporate / Conference</option>
            <option value="campus">Campus Event</option>
            <option value="other">Other</option>
          </select>
        </div>
        <div>
          <label className="block text-text-secondary text-xs mb-1.5 uppercase tracking-wide">
            Event Date
          </label>
          <input
            type="date"
            value={form.date}
            onChange={set("date")}
            className={cn(inputClass, "cursor-pointer")}
          />
        </div>
      </div>

      <div>
        <label className="block text-text-secondary text-xs mb-1.5 uppercase tracking-wide">
          Message
        </label>
        <textarea
          required
          rows={5}
          placeholder="Tell us about your event — venue, expected audience size, any special requests..."
          value={form.message}
          onChange={set("message")}
          className={cn(inputClass, "resize-none")}
        />
      </div>

      <Button
        type="submit"
        size="lg"
        className="w-full justify-center"
        disabled={submitting}
      >
        {submitting ? (
          <>
            <Loader2 size={16} className="animate-spin" />
            Sending...
          </>
        ) : (
          "Send Request"
        )}
      </Button>
    </form>
  );
}
