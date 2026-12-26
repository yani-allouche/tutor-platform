import { BrandMark } from "@/components/brand-mark";
import { Feedback } from "@/components/feedback";
import Link from "next/link";
import { LayoutDashboard, LogIn, LogOut, Users, NotebookTabs, UserPlus } from "lucide-react";
import { logOut } from "@/app/(auth)/auth/actions";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/students", label: "Students", icon: Users },
  { href: "/lessons", label: "Lessons", icon: NotebookTabs }
];

export function AppShell({
  children,
  tutorName,
  isGuest = false
}: {
  children: React.ReactNode;
  tutorName: string;
  isGuest?: boolean;
}) {
  return (
    <div className="min-h-screen bg-mist">
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-slate-200 bg-white px-4 py-5 lg:block">
        <Link href="/dashboard" className="mb-8 flex items-center gap-3">
          <BrandMark size={40} />
          <span>
            <span className="block text-sm font-semibold text-ink">LessonPip</span>
            <span className="block text-xs text-slate-500">Tutor workspace</span>
          </span>
        </Link>

        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-ink"
              >
                <Icon size={18} aria-hidden="true" />
                {item.label}
              </Link>
            );
          })}
          <Feedback source={isGuest ? "guest" : "workspace"} />
        </nav>

        <div className="absolute inset-x-4 bottom-5 border-t border-slate-200 pt-4">
          <p className="mb-3 truncate text-sm font-medium text-ink">{tutorName}</p>
          {isGuest ? (
            <div className="space-y-2">
              <Link className="flex w-full items-center gap-3 rounded-md bg-leaf px-3 py-2 text-sm font-medium text-white hover:bg-leaf/90" href="/signup">
                <UserPlus size={18} aria-hidden="true" />
                Create account
              </Link>
              <Link className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm text-slate-600 hover:bg-slate-100 hover:text-ink" href="/login">
                <LogIn size={18} aria-hidden="true" />
                Log in
              </Link>
            </div>
          ) : (
            <form action={logOut}>
              <button className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm text-slate-600 hover:bg-slate-100 hover:text-ink">
                <LogOut size={18} aria-hidden="true" />
                Log out
              </button>
            </form>
          )}
        </div>
      </aside>

      <header className="border-b border-slate-200 bg-white px-4 py-3 lg:hidden">
        <div className="flex items-center justify-between gap-3">
          <Link href="/dashboard" className="flex items-center gap-2 font-semibold text-ink">
            <BrandMark size={26} />
            LessonPip
          </Link>
          {isGuest ? (
            <div className="flex items-center gap-2">
              <Link className="rounded-md p-2 text-slate-600 hover:bg-slate-100" href="/login" aria-label="Log in">
                <LogIn size={18} aria-hidden="true" />
              </Link>
              <Link className="rounded-md bg-leaf px-3 py-2 text-sm font-medium text-white" href="/signup">
                Sign up
              </Link>
            </div>
          ) : (
            <form action={logOut}>
              <button className="rounded-md p-2 text-slate-600 hover:bg-slate-100" aria-label="Log out">
                <LogOut size={18} aria-hidden="true" />
              </button>
            </form>
          )}
        </div>
        <nav className="mt-3 flex gap-2 overflow-x-auto">
          <Feedback source={isGuest ? "guest" : "workspace"} />
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="whitespace-nowrap rounded-md border border-slate-200 px-3 py-1.5 text-sm text-slate-700"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </header>

      <main className="px-4 py-6 lg:ml-64 lg:px-8">
        {isGuest ? (
          <div className="mx-auto mb-5 max-w-6xl rounded-md border border-leaf/20 bg-white px-4 py-3 text-sm text-slate-700 shadow-sm">
            You are exploring a demo workspace. Create an account to save your students, lessons, and whiteboard work permanently.
          </div>
        ) : null}
        {children}
      </main>
    </div>
  );
}
