import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";
import { buildMeetingPath, resolveConfiguredMeetingPath } from "@/lib/meeting-route-config";

// Match routes without running loaders or rendering: loaders may need a server or
// network the test run lacks, and jsdom never loads the stylesheets React waits on.
describe("App routing", () => {
  it("matches a page for / instead of falling back to not found", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/");

    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
  });

  it("matches nested custom paths on the Meet screen", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/meet/home/asjn/janj");

    expect(matches.at(-1)?.routeId).toBe("/meet/$");
  });

  it("matches custom meeting paths on the Zoom screen", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/zoom/weekly-review");

    expect(matches.at(-1)?.routeId).toBe("/zoom/$");
  });

  it("matches the password-gated admin page", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/admin");

    expect(matches.at(-1)?.routeId).toBe("/admin");
  });

  it("keeps the nested Meet URL from the original example intact", () => {
    expect(buildMeetingPath("meet", "/home/asjn/janj/")).toBe("/meet/home/asjn/janj");
    expect(resolveConfiguredMeetingPath("meet/home/asjn/janj")).toEqual({
      provider: "meet",
      meetingPath: "home/asjn/janj",
    });
  });

  it("builds nested Zoom URLs from the configured prefix", () => {
    expect(buildMeetingPath("zoom", "weekly-review")).toBe("/zoom/weekly-review");
    expect(resolveConfiguredMeetingPath("zoom/weekly-review")).toEqual({
      provider: "zoom",
      meetingPath: "weekly-review",
    });
  });
});
