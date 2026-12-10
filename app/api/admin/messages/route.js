import { getAdmin, adminCanAccess, listMessages, emit, userCh, userOnline, getUserById, emitToAdmins, markReadIds, setUnreadFlag } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(req) {
  const admin = await getAdmin();
  if (!admin) return Response.json({ success: false }, { status: 401 });
  const userId = Number(new URL(req.url).searchParams.get("u"));
  const user = await getUserById(userId);
  if (!user) return Response.json({ success: false, error: "User not found" }, { status: 404 });
  if (!adminCanAccess(admin, user)) return Response.json({ success: false, error: "Not your user" }, { status: 403 });

  const [readIds, messages, online] = await Promise.all([
    markReadIds(userId, "user"),
    listMessages(userId),
    userOnline(userId),
  ]);
  setUnreadFlag(userId, false); // opening the chat clears any mark-unread flag
  if (readIds.length) emit(userCh(userId), "read", { ids: readIds });
  if (readIds.length) emitToAdmins(user, "read", { userId, ids: readIds });

  return Response.json({
    success: true,
    messages,
    user: {
      id: user.id, mobile: user.mobile, cc: user.cc, username: user.username,
      display_name: user.display_name, blocked: !!user.blocked,
      online, last_seen: user.last_seen,
    },
  });
}
