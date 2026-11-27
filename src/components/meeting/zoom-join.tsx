import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronDown, MessageCircle, X } from "lucide-react";

import { AttendeeForm } from "@/components/meeting/attendee-form";
import { Button } from "@/components/ui/button";
import { MEETING_ROUTE_PREFIXES } from "@/lib/meeting-route-config";

type JoinChoice = "app" | "browser";

export function ZoomJoinPreview({ meetingPath }: { meetingPath: string }) {
  const [joinChoice, setJoinChoice] = useState<JoinChoice | null>(null);
  const [joinStatus, setJoinStatus] = useState("");
  const [supportOpen, setSupportOpen] = useState(false);

  const showAttendeeForm = (choice: JoinChoice) => {
    setJoinStatus("");
    setJoinChoice(choice);
  };

  const onJoined = () => {
    setJoinStatus(joinChoice === "app" ? "Joined from Zoom Workplace app." : "Joined from browser.");
    setJoinChoice(null);
  };

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="flex h-20 shrink-0 items-center justify-between border-b border-border px-6 sm:px-16">
        <Link to="/" className="text-4xl font-bold text-meet-blue" aria-label="Meeting rooms home">
          zoom
        </Link>
        <nav className="flex items-center gap-6 text-sm text-meet-blue">
          <a href="https://support.zoom.us/" target="_blank" rel="noreferrer" className="hover:underline">
            Support
          </a>
          <label className="relative inline-flex items-center">
            <span className="sr-only">Language</span>
            <select className="appearance-none bg-transparent pr-5 outline-none" aria-label="Language">
              <option>English</option>
              <option>Español</option>
              <option>Français</option>
            </select>
            <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-0 size-4" />
          </label>
        </nav>
      </header>

      <main className="flex flex-1 items-center justify-center px-6 py-12">
        <section className="w-full max-w-[500px] text-center">
          <h1 className="mb-5 text-3xl font-semibold">Join meeting</h1>
          <p className="mb-16 break-all font-mono text-sm text-muted-foreground">
            /{MEETING_ROUTE_PREFIXES.zoom}/{meetingPath}
          </p>
          {joinStatus ? (
            <p className="text-sm text-muted-foreground" role="status">
              {joinStatus}
            </p>
          ) : joinChoice ? (
            <AttendeeForm
              provider="zoom"
              meetingPath={meetingPath}
              submitLabel={joinChoice === "app" ? "Join with Zoom Workplace" : "Join from browser"}
              onJoined={onJoined}
              onCancel={() => setJoinChoice(null)}
            />
          ) : (
            <>
              <Button
                className="h-[61px] w-full rounded-lg bg-meet-blue text-base hover:bg-meet-blue/90"
                onClick={() => showAttendeeForm("app")}
              >
                Join from Zoom Workplace app
              </Button>
              <Button
                variant="outline"
                className="mt-6 h-[60px] w-full rounded-lg border-muted-foreground/50 text-base font-normal"
                onClick={() => showAttendeeForm("browser")}
              >
                Join from browser
              </Button>
            </>
          )}
          <p className="mt-6 text-sm">
            Don’t have the Zoom Workplace app installed?{" "}
            <a href="https://zoom.us/download" target="_blank" rel="noreferrer" className="text-meet-blue hover:underline">
              Download Now
            </a>
          </p>
          <p className="mt-8 text-sm leading-6 text-muted-foreground">
            By joining a meeting, you agree to our{" "}
            <a href="https://explore.zoom.us/en/terms/" target="_blank" rel="noreferrer" className="text-meet-blue hover:underline">
              Terms of Service
            </a>{" "}
            and{" "}
            <a href="https://explore.zoom.us/en/privacy/" target="_blank" rel="noreferrer" className="text-meet-blue hover:underline">
              Privacy Statement
            </a>
          </p>
        </section>
      </main>

      <footer className="px-5 pb-14 pt-5 text-center text-sm leading-6 text-muted-foreground">
        <p>©2026 Zoom Communications, Inc. All rights reserved.</p>
        <p className="flex flex-wrap justify-center gap-x-2">
          <a href="https://explore.zoom.us/en/trust/" className="hover:underline">Trust Center</a>
          <span aria-hidden="true">|</span>
          <a href="https://explore.zoom.us/en/acceptable-use-guidelines/" className="hover:underline">Acceptable Use Guidelines</a>
          <span aria-hidden="true">|</span>
          <a href="https://explore.zoom.us/en/legal/" className="hover:underline">Legal &amp; Compliance</a>
          <span aria-hidden="true">|</span>
          <a href="https://zoom.us/privacy" className="hover:underline">Do Not Sell My Personal Information</a>
          <span aria-hidden="true">|</span>
          <Button variant="link" className="h-auto p-0 text-sm font-normal text-muted-foreground hover:text-foreground">
            Cookie Preferences
          </Button>
        </p>
      </footer>

      {supportOpen && (
        <aside className="fixed bottom-24 right-6 w-72 rounded-md border border-border bg-background p-5 shadow-lg" aria-label="Support chat">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold">Zoom Support</h2>
            <Button variant="ghost" size="icon" aria-label="Close support" onClick={() => setSupportOpen(false)}>
              <X aria-hidden="true" />
            </Button>
          </div>
          <p className="text-sm text-muted-foreground">How can we help with your meeting?</p>
        </aside>
      )}
      <Button
        size="icon"
        className="fixed bottom-6 right-6 size-14 rounded-full bg-meet-blue shadow-md hover:bg-meet-blue/90"
        aria-label={supportOpen ? "Close support chat" : "Open support chat"}
        onClick={() => setSupportOpen((value) => !value)}
      >
        {supportOpen ? <X aria-hidden="true" /> : <MessageCircle aria-hidden="true" />}
      </Button>
    </div>
  );
}