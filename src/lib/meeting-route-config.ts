export const MEETING_ROUTE_PREFIXES = {
  meet: "meet",
  zoom: "zoom",
} as const;

export type MeetingProvider = keyof typeof MEETING_ROUTE_PREFIXES;

export function cleanMeetingPath(value: string): string {
  return value.trim().replace(/^\/+|\/+$/g, "");
}

export function buildMeetingPath(provider: MeetingProvider, customPath: string): string | null {
  const suffix = cleanMeetingPath(customPath);
  if (!suffix) return null;
  return `/${MEETING_ROUTE_PREFIXES[provider]}/${suffix}`;
}

export function resolveConfiguredMeetingPath(splat: string): {
  provider: MeetingProvider;
  meetingPath: string;
} | null {
  const [prefix, ...pathParts] = splat.split("/").filter(Boolean);
  const meetingPath = pathParts.join("/");
  if (!prefix || !meetingPath) return null;

  if (prefix === MEETING_ROUTE_PREFIXES.meet) return { provider: "meet", meetingPath };
  if (prefix === MEETING_ROUTE_PREFIXES.zoom) return { provider: "zoom", meetingPath };
  return null;
}