import { getAdmin, adminCanAccess, getUserById, emit, userCh, emitToAdmins, markReadIds, setUnreadFlag } from "@/lib/db";

export const dynamic = "force-dynamic";

/* WhatsApp-style "mark as unread" on the customer list — a flag independent
   of read receipts. unread:false additionally marks the chat read for real. */
export async function POST(req) {
  const admin = await getAdmin();
  if (!admin) return Response.json({ success: false }, { status: 401 });
  let b = {};
  try { b = await req.json(); } catch {}
  const userId = Number(b.userId);
  const user = await getUserById(userId);
  if (!user) return Response.json({ success: false, error: "User not found" }, { status: 404 });
  if (!adminCanAccess(admin, user)) return Response.json({ success: false, error: "Not your user" }, { status: 403 });

  const on = !!b.unread;
  await setUnreadFlag(userId, on);
  if (!on) {
    const readIds = await markReadIds(userId, "user");
    if (readIds.length) {
      emit(userCh(userId), "read", { ids: readIds });
      emitToAdmins(user, "read", { userId, ids: readIds });
    }
  }
  emitToAdmins(user, "user", { userId }); // other consoles refresh their list
  return Response.json({ success: true });
}
