import type { WhiteboardObject } from "./types";

type FileRecord = { id: string; board_id: string; lesson_id: string; storage_url: string };

// Never sign a path supplied by an editable whiteboard object.
export function sharedMaterialPath(lessonId: string, object: WhiteboardObject, file?: FileRecord) {
  if (!file || file.id !== object.data.fileId || file.lesson_id !== lessonId ||
      file.board_id !== object.board_id || file.storage_url !== object.data.storagePath) return null;
  const [lesson, board, name, ...extra] = file.storage_url.split("/");
  if (lesson !== lessonId || board !== object.board_id || extra.length ||
      !name || !/^[a-zA-Z0-9._-]+$/.test(name) || name === "." || name === "..") return null;
  return file.storage_url;
}
