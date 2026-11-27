import { createFileRoute } from "@tanstack/react-router";

import { ZoomJoinPreview } from "@/components/meeting/zoom-join";

export const Route = createFileRoute("/zoom/$")({
  head: () => ({
    meta: [
      { title: "Zoom Join Meeting | meet&zoom" },
      {
        name: "description",
        content: "A Zoom-style meeting join page with app and browser options.",
      },
      { property: "og:title", content: "Zoom Join Meeting | meet&zoom" },
      {
        property: "og:description",
        content: "A Zoom-style meeting join page with app and browser options.",
      },
      { property: "og:type", content: "website" },
      { property: "og:image", content: "/og-image.jpg" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: "/og-image.jpg" },
    ],
  }),
  component: ZoomRoute,
});

function ZoomRoute() {
  const { _splat } = Route.useParams();
  return <ZoomJoinPreview meetingPath={_splat ?? "meeting"} />;
}