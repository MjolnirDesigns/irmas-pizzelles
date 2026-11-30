"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function ContactForm() {
  const [pending, setPending] = useState(false);
  const [marketing, setMarketing] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPending(true);
    try {
      const response = await fetch("/api/commerce/survey", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          email: form.get("email"),
          firstName: form.get("firstName"),
          message: form.get("message"),
          thirdFlavorIdea: form.get("thirdFlavorIdea"),
          marketingOptIn: marketing,
        }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error || "Could not send that.");
      toast("Received. The kitchen has the note.");
      event.currentTarget.reset();
      setMarketing(false);
    } catch (error) {
      toast(error instanceof Error ? error.message : "Could not send that.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="paper-card space-y-4 rounded-3xl p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field name="firstName" label="Name" autoComplete="given-name" />
        <Field name="email" label="Email" type="email" autoComplete="email" required />
      </div>
      <Field name="thirdFlavorIdea" label="A third flavor, if you have one" />
      <div className="space-y-2">
        <Label htmlFor="message">Note</Label>
        <textarea
          id="message"
          name="message"
          rows={5}
          className="w-full rounded-md border border-espresso/15 bg-sugar px-3 py-2 text-sm"
        />
      </div>
      <label className="flex items-start gap-3 text-sm text-muted">
        <Checkbox checked={marketing} onCheckedChange={(value) => setMarketing(value === true)} aria-label="Marketing opt in" />
        <span>Send occasional batch notes. Unchecked unless you check it.</span>
      </label>
      <Button type="submit" disabled={pending}>
        {pending ? "Sending" : "Send the note"}
      </Button>
    </form>
  );
}

function Field({ label, ...props }: React.ComponentProps<"input"> & { label: string }) {
  const id = props.name || label;
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} {...props} />
    </div>
  );
}
