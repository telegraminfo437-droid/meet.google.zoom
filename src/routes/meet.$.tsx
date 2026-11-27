import { createFileRoute } from "@tanstack/react-router";

import { MeetPreview } from "@/components/meeting/meet-preview";

export const Route = createFileRoute("/meet/$")({
  head: () => ({
    meta: [
      { title: "Google Meet Pre-Join | meet&zoom" },
      {
        name: "description",
        content: "A shareable Google Meet-style pre-join screen with camera and microphone controls.",
      },
      { property: "og:title", content: "Google Meet Pre-Join | meet&zoom" },
      {
        property: "og:description",
        content: "A shareable Google Meet-style pre-join screen with camera and microphone controls.",
      },
      { property: "og:type", content: "website" },
      { property: "og:image", content: "/og-image.jpg" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: "/og-image.jpg" },
    ],
  }),
  component: MeetRoute,
});

function MeetRoute() {
  const { _splat } = Route.useParams();
  return <MeetPreview meetingPath={_splat ?? "meeting"} />;
}