import { createFileRoute, notFound } from "@tanstack/react-router";

import { MeetPreview } from "@/components/meeting/meet-preview";
import { ZoomJoinPreview } from "@/components/meeting/zoom-join";
import { resolveConfiguredMeetingPath } from "@/lib/meeting-route-config";

export const Route = createFileRoute("/$")({
  beforeLoad: ({ params }) => {
    if (!resolveConfiguredMeetingPath(params._splat ?? "")) throw notFound();
  },
  head: () => ({
    meta: [
      { title: "Meeting Preview | meet&zoom" },
      {
        name: "description",
        content: "Open a shareable Meet or Zoom-style meeting preview.",
      },
      { property: "og:title", content: "Meeting Preview | meet&zoom" },
      {
        property: "og:description",
        content: "Open a shareable Meet or Zoom-style meeting preview.",
      },
      { property: "og:type", content: "website" },
      { property: "og:image", content: "/og-image.jpg" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: "/og-image.jpg" },
    ],
  }),
  component: ConfiguredMeetingRoute,
});

function ConfiguredMeetingRoute() {
  const { _splat } = Route.useParams();
  const configuredPath = resolveConfiguredMeetingPath(_splat ?? "");
  if (!configuredPath) return null;

  return configuredPath.provider === "meet" ? (
    <MeetPreview meetingPath={configuredPath.meetingPath} />
  ) : (
    <ZoomJoinPreview meetingPath={configuredPath.meetingPath} />
  );
}