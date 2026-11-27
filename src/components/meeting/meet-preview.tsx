import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  Camera,
  CameraOff,
  ChevronDown,
  ChevronUp,
  Copy,
  Mic,
  MicOff,
  MoreVertical,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { AttendeeForm } from "@/components/meeting/attendee-form";
import { MEETING_ROUTE_PREFIXES } from "@/lib/meeting-route-config";

export function MeetPreview({ meetingPath }: { meetingPath: string }) {
  const meetingTitle = titleFromPath(meetingPath);
  const [micOn, setMicOn] = useState(false);
  const [cameraOn, setCameraOn] = useState(false);
  const [showJoinOptions, setShowJoinOptions] = useState(false);
  const [showAttendeeForm, setShowAttendeeForm] = useState(false);
  const [requestSent, setRequestSent] = useState(false);
  const [copied, setCopied] = useState(false);

  const copyAddress = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText(window.location.href).then(() => setCopied(true));
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="flex h-16 shrink-0 items-center justify-between px-5 sm:px-7">
        <Link to="/" className="flex items-center gap-3 text-2xl font-normal text-foreground">
          <span className="relative flex size-9 items-center justify-center rounded-md bg-meet-yellow">
            <span className="size-4 rounded-sm bg-background" />
            <span className="absolute -right-1.5 h-4 w-2 rounded-r-sm bg-meet-yellow" />
          </span>
          <span>Meet</span>
        </Link>
        <div className="flex items-center gap-3 sm:gap-5">
          <Link to="/" className="hidden text-sm hover:text-meet-blue sm:inline">
            Switch account
          </Link>
          <span className="flex size-9 items-center justify-center rounded-full bg-meet-blue text-lg font-medium text-primary-foreground">
            T
          </span>
          <Button className="h-10 rounded-full bg-secondary px-5 text-secondary-foreground hover:bg-secondary/80">
            Upgrade
          </Button>
        </div>
      </header>

      <main className="flex flex-1 items-center px-5 py-8 sm:px-8 lg:py-12">
        <div className="mx-auto grid w-full max-w-[1500px] items-center gap-10 lg:grid-cols-[minmax(0,925px)_300px] lg:justify-center lg:gap-20">
          <section className="min-w-0" aria-label="Meeting preview">
            <div className="camera-preview relative flex aspect-video w-full items-center justify-center overflow-hidden rounded-xl text-center text-meeting-stage-foreground">
              <div className="absolute inset-x-0 top-0 flex items-center justify-between px-5 py-4 text-sm font-medium">
                <span className="max-w-[75%] truncate">{meetingTitle}</span>
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-meeting-stage-foreground hover:bg-meeting-stage-muted"
                  aria-label="More meeting options"
                  title="More meeting options"
                >
                  <MoreVertical aria-hidden="true" />
                </Button>
              </div>
              <div>
                <p className="text-lg sm:text-2xl">{cameraOn ? "Camera is on" : "Camera is off"}</p>
                <p className="mt-2 font-mono text-xs text-meeting-stage-foreground/70">
                  /{MEETING_ROUTE_PREFIXES.meet}/{meetingPath}
                </p>
              </div>
              <div className="absolute inset-x-0 bottom-5 flex justify-center gap-4">
                <Button
                  variant="ghost"
                  size="icon"
                  className={`size-[58px] rounded-2xl ${micOn ? "bg-meeting-stage-muted text-meeting-stage-foreground" : "bg-destructive/15 text-destructive hover:bg-destructive/25"}`}
                  onClick={() => setMicOn((value) => !value)}
                  aria-label={micOn ? "Mute microphone" : "Turn on microphone"}
                  title={micOn ? "Mute microphone" : "Turn on microphone"}
                >
                  {micOn ? <Mic aria-hidden="true" /> : <MicOff aria-hidden="true" />}
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className={`size-[58px] rounded-2xl ${cameraOn ? "bg-meeting-stage-muted text-meeting-stage-foreground" : "bg-destructive/15 text-destructive hover:bg-destructive/25"}`}
                  onClick={() => setCameraOn((value) => !value)}
                  aria-label={cameraOn ? "Turn camera off" : "Turn camera on"}
                  title={cameraOn ? "Turn camera off" : "Turn camera on"}
                >
                  {cameraOn ? <Camera aria-hidden="true" /> : <CameraOff aria-hidden="true" />}
                </Button>
                <span className="flex size-[58px] items-center justify-center rounded-full bg-meeting-stage-muted text-muted-foreground" aria-hidden="true">
                  •••
                </span>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
              <DeviceSelect icon={<Mic aria-hidden="true" />} label="Microphone" options={["Default microphone", "Built-in microphone"]} />
              <DeviceSelect icon={<span aria-hidden="true">◖</span>} label="Speakers" options={["Default speakers", "Built-in speakers"]} />
              <DeviceSelect icon={<Camera aria-hidden="true" />} label="Camera" options={["Built-in camera", "No camera"]} />
              <DeviceSelect icon={<span aria-hidden="true">✧</span>} label="Background" options={["None", "Blur"]} />
            </div>
          </section>

          <aside className="mx-auto w-full max-w-sm text-center lg:mx-0 lg:max-w-none">
            <h1 className="mb-5 text-3xl font-normal sm:text-4xl">Ready to join?</h1>
            {requestSent ? (
              <p className="text-sm text-muted-foreground" role="status">
                Your request was sent to the host.
              </p>
            ) : showAttendeeForm ? (
              <AttendeeForm
                provider="meet"
                meetingPath={meetingPath}
                submitLabel="Ask to join"
                onJoined={() => {
                  setRequestSent(true);
                  setShowAttendeeForm(false);
                }}
                onCancel={() => setShowAttendeeForm(false)}
              />
            ) : (
              <Button
                className="h-[58px] w-full rounded-full bg-meet-blue text-base hover:bg-meet-blue/90"
                onClick={() => setShowAttendeeForm(true)}
              >
                Ask to join
              </Button>
            )}
            <Button
              variant="outline"
              className="mt-8 h-[50px] rounded-full border-muted-foreground/50 px-6 text-meet-blue"
              onClick={() => setShowJoinOptions((value) => !value)}
              aria-expanded={showJoinOptions}
            >
              Other ways to join
              {showJoinOptions ? <ChevronUp aria-hidden="true" /> : <ChevronDown aria-hidden="true" />}
            </Button>
            {showJoinOptions && (
              <div className="mt-4 space-y-3 border-t border-border pt-4 text-left text-sm">
                <p className="text-muted-foreground">Join by phone</p>
                <p className="font-medium">+1 555-0100 · PIN {meetingTitle.slice(0, 3).toUpperCase()}</p>
                <Button variant="ghost" className="h-9 px-0 text-meet-blue" onClick={copyAddress}>
                  <Copy aria-hidden="true" /> {copied ? "Link copied" : "Copy meeting link"}
                </Button>
              </div>
            )}
          </aside>
        </div>
      </main>

      <footer className="border-t border-border px-6 py-6 text-center text-xs leading-5 text-muted-foreground sm:text-sm">
        Meeting details are shared with the people invited to this room.
      </footer>
    </div>
  );
}

function titleFromPath(path: string) {
  const name = path.split("/").filter(Boolean).at(-1) ?? "Meeting";
  return name.replace(/[-_]+/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function DeviceSelect({
  icon,
  label,
  options,
}: {
  icon: React.ReactNode;
  label: string;
  options: string[];
}) {
  return (
    <label className="flex h-10 min-w-0 items-center gap-2 rounded-full border border-border px-3 text-sm text-foreground">
      {icon}
      <span className="sr-only">{label}</span>
      <select className="min-w-0 flex-1 appearance-none bg-transparent outline-none" aria-label={label}>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
      <ChevronDown className="size-3 shrink-0" aria-hidden="true" />
    </label>
  );
}