import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import type { MeetingProvider } from "@/lib/meeting-route-config";

type AttendeeFormProps = {
  provider: MeetingProvider;
  meetingPath: string;
  submitLabel: string;
  onJoined: () => void;
  onCancel: () => void;
};

export function AttendeeForm({
  provider,
  meetingPath,
  submitLabel,
  onJoined,
  onCancel,
}: AttendeeFormProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function submitAttendee(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSaving(true);

    try {
      const { error: insertError } = await supabase.from("meeting_attendees").insert({
        name: name.trim(),
        email: email.trim(),
        provider,
        meeting_path: meetingPath,
      });

      if (insertError) {
        setError("We couldn’t save your details. Please try again.");
        return;
      }

      onJoined();
    } catch {
      setError("We couldn’t save your details. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submitAttendee} className="space-y-4 text-left">
      <label className="block space-y-2 text-sm font-medium" htmlFor={`${provider}-attendee-name`}>
        Name
        <Input
          id={`${provider}-attendee-name`}
          name="name"
          autoComplete="name"
          maxLength={120}
          required
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
      </label>
      <label className="block space-y-2 text-sm font-medium" htmlFor={`${provider}-attendee-email`}>
        Email
        <Input
          id={`${provider}-attendee-email`}
          name="email"
          type="email"
          autoComplete="email"
          maxLength={320}
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
      </label>
      <p className="text-xs leading-5 text-muted-foreground">
        Your name and email will be visible to the meeting host.
      </p>
      {error && (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      )}
      <div className="flex gap-2">
        <Button type="button" variant="outline" className="flex-1" onClick={onCancel} disabled={saving}>
          Cancel
        </Button>
        <Button type="submit" className="flex-1 bg-meet-blue hover:bg-meet-blue/90" disabled={saving}>
          {saving ? "Saving…" : submitLabel}
        </Button>
      </div>
    </form>
  );
}