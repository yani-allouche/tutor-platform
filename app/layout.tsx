import type { Metadata } from "next";
import { ProductAnalytics } from "@/components/product-analytics";
import "./globals.css";

export const metadata: Metadata = {
  title: "LessonPip",
  icons: { icon: "/lessonpip.svg" },
  description: "Lesson workspace for independent language tutors"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <ProductAnalytics />
      </body>
    </html>
  );
}
