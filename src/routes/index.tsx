import { useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { buildMeetingPath, MEETING_ROUTE_PREFIXES, type MeetingProvider } from "@/lib/meeting-route-config";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "meet&zoom | Open a meeting" },
      {
        name: "description",
        content: "Open a Google Meet or Zoom-style meeting preview with a custom address.",
      },
      { property: "og:title", content: "meet&zoom | Open a meeting" },
      {
        property: "og:description",
        content: "Open a Google Meet or Zoom-style meeting preview with a custom address.",
      },
      { property: "og:type", content: "website" },
      { property: "og:image", content: "/og-image.jpg" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: "/og-image.jpg" },
    ],
  }),
  component: Index,
});

function Index() {
  const navigate = useNavigate({ from: "/" });
  const [meetPath, setMeetPath] = useState("home/asjn/janj");
  const [zoomPath, setZoomPath] = useState("weekly-review");

  const openMeeting = (event: FormEvent<HTMLFormElement>, provider: MeetingProvider, customPath: string) => {
    event.preventDefault();
    const target = buildMeetingPath(provider, customPath);
    if (target) void navigate({ to: "/$", params: { _splat: target.slice(1) } });
  };

  return (
    <main className="min-h-screen bg-background text-foreground">
      <header className="flex h-16 items-center justify-between border-b border-border px-6 sm:px-10">
        <div className="flex items-center gap-3">
          <img src="/logo.svg" alt="meet&zoom" className="size-8" />
          <span className="text-lg font-semibold">meet&amp;zoom</span>
        </div>
        <div className="flex items-center gap-5">
          <span className="hidden text-sm text-muted-foreground sm:inline">Choose a room</span>
          <Link to="/admin" className="text-sm text-muted-foreground hover:text-foreground">Admin</Link>
        </div>
      </header>

      <section className="mx-auto max-w-5xl px-6 py-14 sm:px-10 sm:py-20">
        <div className="mb-10 max-w-2xl">
          <p className="mb-3 text-sm font-medium text-meet-blue">MEETING PREVIEWS</p>
          <h1 className="text-4xl font-semibold tracking-normal sm:text-5xl">Open a meeting</h1>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <form onSubmit={(event) => openMeeting(event, "meet", meetPath)} className="rounded-md border border-border p-6 sm:p-8">
            <div className="mb-8 flex items-center gap-3">
              <span className="relative flex size-10 items-center justify-center rounded-md bg-meet-yellow">
                <span className="size-4 rounded-sm bg-background" />
                <span className="absolute -right-1.5 h-4 w-2 rounded-r-sm bg-meet-yellow" />
              </span>
              <div>
                <h2 className="text-xl font-semibold">Google Meet</h2>
                <p className="text-sm text-muted-foreground">Pre-join screen</p>
              </div>
            </div>
            <label className="mb-2 block text-sm font-medium" htmlFor="meet-path">
              Meeting path
            </label>
            <div className="flex items-center gap-2">
              <span className="shrink-0 font-mono text-sm text-muted-foreground">/{MEETING_ROUTE_PREFIXES.meet}/</span>
              <Input
                id="meet-path"
                value={meetPath}
                onChange={(event) => setMeetPath(event.target.value)}
                autoComplete="off"
                aria-label="Google Meet path"
              />
            </div>
            <Button type="submit" className="mt-5 h-11 w-full gap-2 rounded-full bg-meet-blue hover:bg-meet-blue/90">
              Open Meet preview <ArrowRight aria-hidden="true" />
            </Button>
          </form>

          <form onSubmit={(event) => openMeeting(event, "zoom", zoomPath)} className="rounded-md border border-border p-6 sm:p-8">
            <div className="mb-8 flex items-center gap-3">
              <span className="text-3xl font-bold text-meet-blue">zoom</span>
              <div>
                <h2 className="text-xl font-semibold">Zoom</h2>
                <p className="text-sm text-muted-foreground">Join meeting screen</p>
              </div>
            </div>
            <label className="mb-2 block text-sm font-medium" htmlFor="zoom-path">
              Meeting path
            </label>
            <div className="flex items-center gap-2">
              <span className="shrink-0 font-mono text-sm text-muted-foreground">/{MEETING_ROUTE_PREFIXES.zoom}/</span>
              <Input
                id="zoom-path"
                value={zoomPath}
                onChange={(event) => setZoomPath(event.target.value)}
                autoComplete="off"
                aria-label="Zoom path"
              />
            </div>
            <Button type="submit" className="mt-5 h-11 w-full gap-2 rounded-full bg-meet-blue hover:bg-meet-blue/90">
              Open Zoom preview <ArrowRight aria-hidden="true" />
            </Button>
          </form>
        </div>
      </section>
    </main>
  );
}
