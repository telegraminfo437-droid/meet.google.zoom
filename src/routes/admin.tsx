import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import {
  ArrowLeft,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  LockKeyhole,
  LogOut,
  RefreshCw,
  Search,
  Trash2,
  Users,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Tables } from "@/integrations/supabase/types";
import {
  deleteAdminAttendee,
  getAdminAttendees,
  lockAdmin,
  unlockAdmin,
} from "@/lib/admin.functions";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Admin | meet&zoom" },
      {
        name: "description",
        content: "Private admin access to attendee records on meet&zoom.",
      },
      { property: "og:title", content: "Admin | meet&zoom" },
      {
        property: "og:description",
        content: "Private admin access to attendee records on meet&zoom.",
      },
      { property: "og:type", content: "website" },
      { property: "og:image", content: "/og-image.jpg" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: "/og-image.jpg" },
    ],
  }),
  component: AdminPage,
});

type Attendee = Tables<"meeting_attendees">;
type ProviderFilter = "all" | "meet" | "zoom";

function AdminPage() {
  const getAttendees = useServerFn(getAdminAttendees);
  const unlock = useServerFn(unlockAdmin);
  const lock = useServerFn(lockAdmin);
  const removeAttendee = useServerFn(deleteAdminAttendee);

  const [unlocked, setUnlocked] = useState(false);
  const [configured, setConfigured] = useState(true);
  const [missingConfig, setMissingConfig] = useState<string[]>([]);
  const [attendees, setAttendees] = useState<Attendee[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingPassword, setSavingPassword] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [providerFilter, setProviderFilter] = useState<ProviderFilter>("all");
  const [message, setMessage] = useState("");

  const refreshAttendees = useCallback(async () => {
    setLoading(true);
    setMessage("");
    try {
      const result = await getAttendees();
      setConfigured(result.configured);
      setMissingConfig(result.missingConfig ?? []);
      setUnlocked(result.unlocked);
      setAttendees(result.attendees);
      if ("dbError" in result && result.dbError) {
        setMessage(result.dbError);
      }
    } catch {
      setMessage("The attendee list could not be loaded. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [getAttendees]);

  useEffect(() => {
    void refreshAttendees();
  }, [refreshAttendees]);

  const counts = useMemo(() => {
    let meet = 0;
    let zoom = 0;
    for (const attendee of attendees) {
      if (attendee.provider === "meet") meet += 1;
      else if (attendee.provider === "zoom") zoom += 1;
    }
    return { total: attendees.length, meet, zoom };
  }, [attendees]);

  const filteredAttendees = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return attendees.filter((attendee) => {
      if (providerFilter !== "all" && attendee.provider !== providerFilter) {
        return false;
      }
      if (!q) return true;
      return (
        attendee.name.toLowerCase().includes(q) ||
        attendee.email.toLowerCase().includes(q) ||
        attendee.meeting_path.toLowerCase().includes(q)
      );
    });
  }, [attendees, providerFilter, searchQuery]);

  async function submitPassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSavingPassword(true);
    setMessage("");
    try {
      const result = await unlock({ data: { password } });
      if (!result.ok) {
        setMessage(result.error ?? "That password didn’t match.");
        return;
      }
      setPassword("");
      setShowPassword(false);
      await refreshAttendees();
    } catch {
      setMessage("Admin access could not be checked. Please try again.");
    } finally {
      setSavingPassword(false);
    }
  }

  async function signOut() {
    try {
      await lock();
      setUnlocked(false);
      setAttendees([]);
      setSearchQuery("");
      setProviderFilter("all");
      setMessage("");
    } catch {
      setMessage("Admin access could not be locked. Please try again.");
    }
  }

  async function handleDelete(id: string) {
    setDeletingId(id);
    setMessage("");
    try {
      await removeAttendee({ data: { id } });
      setAttendees((prev) => prev.filter((item) => item.id !== id));
    } catch {
      setMessage("Could not remove that attendee record.");
    } finally {
      setDeletingId(null);
    }
  }

  function exportCsv() {
    const header = ["Name", "Email", "Provider", "Meeting Path", "Joined At"];
    const rows = filteredAttendees.map((a) => [
      a.name,
      a.email,
      a.provider,
      `/${a.provider}/${a.meeting_path}`,
      a.joined_at,
    ]);
    const csv = [header, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "meet-and-zoom-attendees.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  if (loading) {
    return (
      <main
        className="flex min-h-screen items-center justify-center bg-background px-6 text-sm text-muted-foreground"
        role="status"
      >
        Checking admin access…
      </main>
    );
  }

  if (!unlocked) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background px-6 py-10 text-foreground">
        <section className="w-full max-w-sm rounded-lg border border-border bg-card p-7 shadow-sm">
          <div className="mb-8 flex items-center justify-between">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft aria-hidden="true" className="size-4" />
              meet&amp;zoom
            </Link>
            <img src="/logo.svg" alt="meet&zoom" className="h-6 w-auto" />
          </div>
          <div className="mb-6 flex size-11 items-center justify-center rounded-md bg-secondary text-secondary-foreground">
            <LockKeyhole aria-hidden="true" className="size-5" />
          </div>
          <h1 className="text-2xl font-semibold">Admin Login</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Enter the admin password to view and manage meeting attendees.
          </p>

          {!configured && (
            <div
              className="mt-5 rounded-md border border-destructive/40 bg-destructive/10 p-3 text-xs text-destructive"
              role="alert"
            >
              <p className="font-medium">Admin environment not configured</p>
              <p className="mt-1">
                Set {missingConfig.join(" and ")} in <code className="font-mono">.env</code> and
                restart the server.
              </p>
            </div>
          )}

          <form onSubmit={submitPassword} className="mt-6 space-y-4">
            <label className="block space-y-2 text-sm font-medium" htmlFor="admin-password">
              Password
              <div className="relative">
                <Input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  disabled={!configured}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute inset-y-0 right-0 flex items-center px-3 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? (
                    <EyeOff aria-hidden="true" className="size-4" />
                  ) : (
                    <Eye aria-hidden="true" className="size-4" />
                  )}
                </button>
              </div>
            </label>
            {message && (
              <p className="text-sm text-destructive" role="alert">
                {message}
              </p>
            )}
            <Button
              type="submit"
              className="w-full"
              disabled={savingPassword || !configured}
            >
              {savingPassword ? "Checking…" : "Sign in"}
            </Button>
          </form>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background text-foreground">
      <header className="flex min-h-16 items-center justify-between border-b border-border px-6 sm:px-10">
        <div className="flex items-center gap-4">
          <Link
            to="/"
            className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            <span>Back to rooms</span>
          </Link>
          <span className="text-border">|</span>
          <div className="flex items-center gap-2">
            <img src="/logo.svg" alt="meet&zoom" className="h-6 w-auto" />
            <span className="text-sm font-semibold">meet&amp;zoom</span>
          </div>
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="gap-2"
          aria-label="Lock admin page"
          onClick={signOut}
        >
          <LogOut aria-hidden="true" className="size-4" />
          <span className="hidden sm:inline">Sign out</span>
        </Button>
      </header>

      <section className="mx-auto w-full max-w-5xl px-6 py-10 sm:px-10">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6">
          <div>
            <p className="text-sm font-medium text-meet-blue">ADMIN</p>
            <h1 className="mt-1 text-3xl font-semibold">Attendees</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Name and email details captured from meeting join previews.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              className="gap-2"
              onClick={exportCsv}
              disabled={filteredAttendees.length === 0}
            >
              <Download aria-hidden="true" className="size-4" />
              Export CSV
            </Button>
            <Button
              variant="outline"
              size="icon"
              aria-label="Refresh attendee list"
              title="Refresh attendee list"
              onClick={() => void refreshAttendees()}
              disabled={loading}
            >
              <RefreshCw aria-hidden="true" className="size-4" />
            </Button>
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-md border border-border p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Total Attendees
            </p>
            <p className="mt-1 text-2xl font-semibold">{counts.total}</p>
          </div>
          <div className="rounded-md border border-border p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Google Meet
            </p>
            <p className="mt-1 text-2xl font-semibold">{counts.meet}</p>
          </div>
          <div className="rounded-md border border-border p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Zoom
            </p>
            <p className="mt-1 text-2xl font-semibold">{counts.zoom}</p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <div className="relative w-full sm:max-w-xs">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              type="search"
              placeholder="Search name, email, or path…"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              className="pl-9"
              aria-label="Search attendees"
            />
          </div>
          <div className="flex items-center gap-1 rounded-md border border-border p-1">
            {(["all", "meet", "zoom"] as const).map((filter) => (
              <button
                key={filter}
                type="button"
                onClick={() => setProviderFilter(filter)}
                className={`rounded px-3 py-1 text-xs font-medium transition-colors ${
                  providerFilter === filter
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {filter === "all" ? "All" : filter === "meet" ? "Google Meet" : "Zoom"}
              </button>
            ))}
          </div>
        </div>

        {message && (
          <p className="mt-5 text-sm text-destructive" role="alert">
            {message}
          </p>
        )}

        {filteredAttendees.length === 0 ? (
          <div className="py-20 text-center">
            <Users aria-hidden="true" className="mx-auto size-8 text-muted-foreground" />
            <h2 className="mt-4 text-lg font-medium">
              {attendees.length === 0 ? "No attendees yet" : "No matching attendees"}
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              {attendees.length === 0
                ? "Join a meeting preview and its profile will appear here."
                : "Try clearing your search or provider filter."}
            </p>
          </div>
        ) : (
          <ul className="mt-4 divide-y divide-border" aria-label="Meeting attendees">
            {filteredAttendees.map((attendee) => (
              <li
                key={attendee.id}
                className="grid gap-4 py-5 sm:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_auto_auto] sm:items-center"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className="flex size-10 shrink-0 items-center justify-center rounded-full bg-meet-yellow text-sm font-semibold text-foreground"
                    aria-hidden="true"
                  >
                    {initials(attendee.name)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-medium">{attendee.name}</p>
                    <a
                      href={`mailto:${attendee.email}`}
                      className="block truncate text-sm text-muted-foreground hover:text-foreground"
                    >
                      {attendee.email}
                    </a>
                  </div>
                </div>
                <div className="min-w-0 text-sm">
                  <p className="font-medium">
                    {attendee.provider === "meet" ? "Google Meet" : "Zoom"}
                  </p>
                  <Link
                    to="/$"
                    params={{ _splat: `${attendee.provider}/${attendee.meeting_path}` }}
                    className="inline-flex max-w-full items-center gap-1 truncate font-mono text-xs text-muted-foreground hover:text-foreground"
                  >
                    <span className="truncate">
                      /{attendee.provider}/{attendee.meeting_path}
                    </span>
                    <ExternalLink aria-hidden="true" className="size-3 shrink-0" />
                  </Link>
                </div>
                <time
                  className="text-sm text-muted-foreground"
                  dateTime={attendee.joined_at}
                >
                  {new Intl.DateTimeFormat(undefined, {
                    dateStyle: "medium",
                    timeStyle: "short",
                  }).format(new Date(attendee.joined_at))}
                </time>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Remove ${attendee.name}`}
                  title={`Remove ${attendee.name}`}
                  disabled={deletingId === attendee.id}
                  onClick={() => void handleDelete(attendee.id)}
                >
                  <Trash2 aria-hidden="true" className="size-4 text-muted-foreground hover:text-destructive" />
                </Button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}

function initials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.slice(0, 1).toUpperCase())
    .join("");
}
