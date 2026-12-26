import { ClassroomEditor } from "@/components/classroom-editor";
import type { WhiteboardObject } from "@/lib/types";

export const metadata = { title: "At the café | LessonPip" };

const date = "2026-01-01";
const board = { id: "cafe", lesson_id: "sample", name: "At the café", order: 1, created_at: date, updated_at: date };

function line(id: string, text: string, y: number, fontSize: number, fill = "#193b31"): WhiteboardObject {
  return {
    id, board_id: board.id, type: "text", x: 10, y, width: id.startsWith("phrase") ? 405 : 620,
    height: fontSize + 26, rotation: 0, z_index: y, data: { text, fill, fontSize }
  };
}

const sample: WhiteboardObject[] = [
  line("level", "A2   /   SPEAKING PRACTICE", 0, 20, "#29725b"),
  line("title", "At the café", 40, 54),
  line("phrase1", "I’d like a coffee, please.", 136, 32),
  line("phrase2", "For here or to go?", 192, 32),
  line("phrase3", "For here, please.", 248, 32),
  { id: "cup", board_id: board.id, type: "image", x: 406, y: 80, width: 224, height: 189,
    rotation: 0, z_index: 300, data: { url: "/coffee.svg", filename: "Coffee", naturalWidth: 320, naturalHeight: 270 } },
  line("question", "What would you order?", 341, 34, "#ae4824"),
  line("answer", "I’d like …", 405, 34, "#287458"),
  line("hint", "Double tap or double click the answer to edit it.", 485, 23, "#546678")
];

export default function Demo() {
  return <ClassroomEditor isGuestMode sample={sample} lesson={{ id: board.lesson_id, lesson_date: date, student_name: "Sofia" }} boards={[board]} lessonOptions={[]} />;
}
