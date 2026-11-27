import { createServerFn } from "@tanstack/react-start";
import { useSession } from "@tanstack/react-start/server";

type AdminSession = { unlocked?: boolean };

function getMissingAdminConfig(): string[] {
  const missing: string[] = [];
  const sessionSecret = process.env["SESSION_SECRET"];
  if (!sessionSecret || sessionSecret.length < 32) {
    missing.push("SESSION_SECRET (32+ chars)");
  }
  if (!process.env["SITE_PASSWORD"]) {
    missing.push("SITE_PASSWORD");
  }
  return missing;
}

async function getAdminSession() {
  const sessionSecret = process.env["SESSION_SECRET"];
  if (!sessionSecret || sessionSecret.length < 32) {
    throw new Error("Admin session is not configured.");
  }

  return useSession<AdminSession>({
    password: sessionSecret,
    name: "meeting-attendee-admin",
    maxAge: 60 * 60 * 24 * 7,
    cookie: {
      httpOnly: true,
      secure: process.env["NODE_ENV"] === "production",
      sameSite: "lax",
      path: "/",
    },
  });
}

async function passwordMatches(input: string, expected: string): Promise<boolean> {
  const { createHash, timingSafeEqual } = await import("node:crypto");
  const inputDigest = createHash("sha256").update(input, "utf8").digest();
  const expectedDigest = createHash("sha256").update(expected, "utf8").digest();
  return timingSafeEqual(inputDigest, expectedDigest);
}

export const unlockAdmin = createServerFn({ method: "POST" })
  .inputValidator((data: { password: string }) => ({
    password: typeof data.password === "string" ? data.password : "",
  }))
  .handler(async ({ data }) => {
    const missing = getMissingAdminConfig();
    if (missing.length > 0) {
      return { ok: false as const, error: `Missing server env: ${missing.join(", ")}` };
    }

    const expectedPassword = process.env["SITE_PASSWORD"]!;
    if (!(await passwordMatches(data.password, expectedPassword))) {
      return { ok: false as const, error: "That password didn’t match." };
    }

    const session = await getAdminSession();
    await session.update({ unlocked: true });
    return { ok: true as const };
  });

export const getAdminAttendees = createServerFn({ method: "GET" }).handler(async () => {
  const missing = getMissingAdminConfig();
  if (missing.length > 0) {
    return {
      unlocked: false as const,
      configured: false as const,
      missingConfig: missing,
      attendees: [],
    };
  }

  const session = await getAdminSession();
  if (!session.data.unlocked) {
    return {
      unlocked: false as const,
      configured: true as const,
      missingConfig: [] as string[],
      attendees: [],
    };
  }

  if (!process.env["SUPABASE_URL"] || !process.env["SUPABASE_SERVICE_ROLE_KEY"]) {
    return {
      unlocked: true as const,
      configured: true as const,
      missingConfig: [] as string[],
      attendees: [],
      dbError: "",
    };
  }

  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin
    .from("meeting_attendees")
    .select("id, name, email, provider, meeting_path, joined_at")
    .order("joined_at", { ascending: false })
    .limit(500);

  if (error) {
    return {
      unlocked: true as const,
      configured: true as const,
      missingConfig: [] as string[],
      attendees: [],
      dbError: "Could not load the attendee list.",
    };
  }

  return {
    unlocked: true as const,
    configured: true as const,
    missingConfig: [] as string[],
    attendees: data ?? [],
  };
});

export const deleteAdminAttendee = createServerFn({ method: "POST" })
  .inputValidator((data: { id: string }) => ({
    id: typeof data.id === "string" ? data.id.trim() : "",
  }))
  .handler(async ({ data }) => {
    const session = await getAdminSession();
    if (!session.data.unlocked) {
      throw new Error("Unauthorized");
    }
    if (!data.id) {
      throw new Error("Attendee ID is required.");
    }

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin
      .from("meeting_attendees")
      .delete()
      .eq("id", data.id);

    if (error) {
      throw new Error("Could not remove attendee.");
    }

    return { ok: true as const };
  });

export const lockAdmin = createServerFn({ method: "POST" }).handler(async () => {
  const missing = getMissingAdminConfig();
  if (missing.length > 0) {
    return { ok: true as const };
  }
  const session = await getAdminSession();
  await session.clear();
  return { ok: true as const };
});
