import { cookies } from "next/headers";
import { ClassroomEditor } from "@/components/classroom-editor";
import { digest, guestSession, sharingClient } from "@/lib/sharing";
import { sharedMaterialPath } from "@/lib/shared-materials";
import { MATERIAL_BUCKET } from "@/lib/materials";
import type { WhiteboardObject } from "@/lib/types";

export const metadata = { title: "Shared lesson | LessonPip", robots: { index: false, follow: false } };

function Unavailable() {
  return (
    <main className="mx-auto mt-20 max-w-md space-y-3 rounded-lg bg-white p-6">
      <h1 className="text-xl font-semibold">Lesson unavailable</h1>
      <p>Open your email invitation or ask your tutor for a new one.</p>
    </main>
  );
}

export default async function SharedLesson({ searchParams }: { searchParams: Promise<{ invite?: string }> }) {
  const { invite } = await searchParams;
  if (!invite || typeof invite !== "string" || !/^[0-9a-f-]{36}$/.test(invite)) return <Unavailable />;
  const token = (await cookies()).get(`${guestSession}_${invite}`)?.value;
  const admin = sharingClient();
  if (!admin || !token || !/^[a-f0-9]{64}$/.test(token)) return <Unavailable />;

  // The reader never supplies a lesson or board ID. Resolve both from the grant.
  const { data: grant } = await admin.from("lesson_invitations")
    .select("lesson_id,tutor_id,expires_at").eq("id", invite).eq("session_hash", digest(token))
    .gt("expires_at", new Date().toISOString()).single();
  if (!grant) return <Unavailable />;
  const { data: lesson } = await admin.from("lessons").select("id,lesson_date")
    .eq("id", grant.lesson_id).eq("tutor_id", grant.tutor_id).is("deleted_at", null).single();
  if (!lesson) return <Unavailable />;
  const { data: boards } = await admin.from("boards").select("id,lesson_id,name,order,created_at,updated_at")
    .eq("lesson_id", lesson.id).order("order");
  if (!boards?.length) return <Unavailable />;
  const { data: objects } = await admin.from("whiteboard_objects")
    .select("id,board_id,parent_material_id,page_number,type,x,y,width,height,rotation,z_index,data")
    .in("board_id", boards.map(board => board.id)).order("z_index");
  if (!objects) return <Unavailable />;
  const { data: files } = await admin.from("uploaded_files").select("id,lesson_id,board_id,storage_url")
    .eq("lesson_id", lesson.id);
  const byId = new Map(files?.map(file => [file.id, file]));
  const pages: Record<string, WhiteboardObject[]> = Object.fromEntries(boards.map(board => [board.id, []]));
  const rows = await Promise.all((objects as WhiteboardObject[]).map(async object => {
    if (object.type !== "pdf" && object.type !== "image") return object;
    const path = sharedMaterialPath(lesson.id, object, byId.get(object.data.fileId));
    if (!path) return null;
    const ttl = Math.min(3600, Math.floor((Date.parse(grant.expires_at) - Date.now()) / 1000));
    if (!(ttl > 0)) return null;
    const { data } = await admin.storage.from(MATERIAL_BUCKET).createSignedUrl(path, ttl);
    if (!data?.signedUrl) return null;
    const material = { ...object.data, url: data.signedUrl };
    Reflect.deleteProperty(material, "storagePath");
    Reflect.deleteProperty(material, "fileId");
    return { ...object, data: material };
  }));
  for (const row of rows) {
    if (!row) return <Unavailable />;
    pages[row.board_id].push(row);
  }
  return <ClassroomEditor lesson={{ ...lesson, student_name: null }}
    boards={boards} lessonOptions={[]} sharedObjects={pages} />;
}
