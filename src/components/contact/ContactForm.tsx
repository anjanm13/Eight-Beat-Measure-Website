"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

const inputClass =
  "w-full bg-surface border border-border-color rounded px-3 py-2.5 text-text-primary text-sm placeholder:text-text-secondary/50 focus:outline-none focus:border-accent transition-colors";

export function ContactForm() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    eventType: "",
    date: "",
    message: "",
  });
  const [submitted, setSubmitted] = useState(false);

  const set = (field: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // TODO: wire to API route / AWS SES in Phase 2
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="w-12 h-12 rounded-full bg-accent/15 flex items-center justify-center mb-4">
          <span className="text-accent text-xl">✓</span>
        </div>
        <h3 className="text-text-primary font-semibold text-lg mb-2">Request Received</h3>
        <p className="text-text-secondary text-sm max-w-sm">
          Thanks, {form.name}! We&apos;ll be in touch at {form.email} within a few business days.
        </p>
        <button
          onClick={() => setSubmitted(false)}
          className="mt-6 text-accent text-sm hover:underline"
        >
          Send another request
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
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
            <option value="" disabled>Select type</option>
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

      <Button type="submit" size="lg" className="w-full justify-center">
        Send Request
      </Button>
    </form>
  );
}
