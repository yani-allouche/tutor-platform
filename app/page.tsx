import { BrandMark } from "@/components/brand-mark";
import { PilotVisit } from "@/components/pilot-visit";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, BookOpen, FileText, Highlighter, History, MousePointer2, Pencil, Play, Type } from "lucide-react";
import { redirect } from "next/navigation";
import { getOptionalUser } from "@/lib/auth";
import styles from "./home.module.css";

export const metadata = {
  title: "LessonPip | A lesson workspace for independent tutors",
  description: "Teach with your own PDFs, annotate a whiteboard and keep each student’s lessons together. Try a sample lesson without an account."
};

export default async function HomePage() {
  if (await getOptionalUser()) redirect("/dashboard");

  return (
    <main className={styles.page}>
      <PilotVisit />
      <nav className={styles.nav} aria-label="Main">
        <Link href="/" className={styles.brand}><BrandMark /> LessonPip</Link>
        <div className="flex items-center gap-4 sm:gap-8">
          <Link href="/login">Log in</Link>
          <Link className={styles.account} href="/signup">Sign up free</Link>
        </div>
      </nav>
      <section className={styles.hero}>
        <div>
          <p className={styles.label}>For independent language tutors</p>
          <h1>Pick up where<br/>you <em>left off.</em></h1>
          <p className={styles.intro}>Teach with your own materials, mark up PDFs and keep each student’s whiteboards together for the next lesson.</p>
          <div className="flex flex-wrap items-center gap-5">
            <Link href="/demo" className={styles.try}>Try a lesson <ArrowRight size={20}/></Link>
            <Link href="/dashboard" className="font-medium underline underline-offset-4">Open workspace</Link>
          </div>
          <p className="mt-4 text-sm text-[#536b60]">Free during the pilot. No account needed to try.</p>
        </div>
        <Link href="/demo" className={styles.preview} aria-label="Open the café lesson demo">
          <div className={styles.top}><span><BookOpen size={17}/> Sofia’s lessons</span><span>English · A2</span></div>
          <div className={styles.board}>
            <div className={styles.tools}><MousePointer2/><Pencil/><Highlighter/><Type/></div>
            <p className={styles.tag}>Speaking practice</p>
            <h2>At the café</h2>
            <Image src="/coffee.svg" alt="" width={320} height={270} priority unoptimized />
            <p>I’d like <mark>a coffee</mark>, please.</p>
            <p>For here or to go?</p>
            <p>For here, please.</p>
            <div className={styles.note}>What would you order?</div>
          </div>
          <div className={styles.bottom}><Play size={15} fill="currentColor"/> Open interactive lesson</div>
        </Link>
      </section>
      <section className={styles.steps} aria-label="Teaching workflow">
        {([
          [FileText, "Bring your materials", "Open a PDF or image on the whiteboard before your call."],
          [Pencil, "Teach on the board", "Share your screen in your usual video app. Highlight phrases and write corrections."],
          [History, "Return next time", "Create an account before class to save your boards and reopen them by student."]
        ] as const).map(([Icon, title, copy]) => (
          <article key={title}><Icon aria-hidden="true" size={24}/><h2>{title}</h2><p>{copy}</p></article>
        ))}
      </section>
    </main>
  );
}
