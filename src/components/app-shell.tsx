import { Link, useRouterState, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { useState, useEffect } from "react";
import {
  LayoutDashboard,
  Users,
  Target,
  Lightbulb,
  Sparkles,
  BarChart3,
  ShieldCheck,
  Menu,
  X,
  LogOut,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { AlertsBell } from "@/components/alerts-bell";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const nav = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/customers", label: "Risk Explorer", icon: Users },
  { to: "/predict", label: "Predict Churn", icon: Target },
  { to: "/explain", label: "Explainability", icon: Lightbulb },
  { to: "/recommendations", label: "Retention", icon: Sparkles },
  { to: "/insights", label: "Insights", icon: BarChart3 },
] as const;

export function AppShell({ children, title, subtitle, actions }: {
  children: ReactNode;
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [user, setUser] = useState<{ email?: string; user_metadata?: { full_name?: string } } | null>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) setUser(data.user);
    });
  }, []);

  const displayName = user?.user_metadata?.full_name || user?.email || "";
  const initials = displayName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2) || "U";

  const signOut = async () => {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    toast.success("Signed out");
    navigate({ to: "/auth", replace: true });
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Sidebar — desktop */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 flex-col border-r border-sidebar-border bg-sidebar lg:flex">
        <SidebarInner pathname={pathname} />
      </aside>

      {/* Sidebar — mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" onClick={() => setOpen(false)}>
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
          <aside
            className="absolute inset-y-0 left-0 flex w-72 max-w-[86vw] flex-col border-r border-sidebar-border bg-sidebar animate-slide-in-right"
            onClick={(e) => e.stopPropagation()}
          >
            <SidebarInner pathname={pathname} onNavigate={() => setOpen(false)} />
          </aside>
        </div>
      )}

      {/* Main */}
      <div className="lg:pl-72">
        <header className="sticky top-0 z-30 border-b border-border/60 bg-background/80 backdrop-blur-xl">
          <div className="flex items-center gap-3 px-4 py-4 sm:px-6 lg:px-8">
            <button
              className="rounded-md border border-border p-2 text-muted-foreground hover:text-foreground lg:hidden"
              onClick={() => setOpen(true)}
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="min-w-0 flex-1">
              <h1 className="truncate text-xl font-semibold tracking-tight sm:text-2xl">{title}</h1>
              {subtitle && (
                <p className="mt-1 truncate text-base text-muted-foreground">{subtitle}</p>
              )}
            </div>
            {actions && <div className="shrink-0">{actions}</div>}
            {user && (
              <div className="hidden sm:flex items-center gap-2 shrink-0">
                <div className="grid h-8 w-8 place-items-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                  {initials}
                </div>
                <div className="text-left leading-tight">
                  <div className="text-xs font-medium text-foreground truncate max-w-[120px]">
                    {displayName}
                  </div>
                </div>
              </div>
            )}
            <AlertsBell />
            <button
              onClick={signOut}
              className="inline-flex items-center gap-1.5 rounded-md border border-border/60 px-2.5 py-1.5 text-xs text-muted-foreground hover:text-foreground hover:bg-muted/40 transition-colors"
              aria-label="Sign out"
              title="Sign out"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </header>

        <main className="px-4 py-7 sm:px-6 lg:px-8 animate-fade-in">{children}</main>
      </div>
    </div>
  );
}

function SidebarInner({ pathname, onNavigate }: { pathname: string; onNavigate?: () => void }) {
  return (
    <>
      <div className="flex items-center justify-between gap-3 px-5 py-7">
        <Link to="/" onClick={onNavigate} className="flex items-center gap-2.5">
          <div className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-primary to-chart-5 glow-primary">
            <ShieldCheck className="h-6 w-6 text-primary-foreground" />
          </div>
          <div className="leading-tight">
            <div className="text-xl font-bold tracking-tight">ChurnGuard</div>
            <div className="mt-0.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">AI · Telecom</div>
          </div>
        </Link>
        {onNavigate && (
          <button onClick={onNavigate} className="rounded p-1 text-muted-foreground lg:hidden">
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <nav className="flex-1 space-y-2 px-3">
        {nav.map((item) => {
          const active = item.to === "/" ? pathname === "/" : pathname.startsWith(item.to);
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              to={item.to}
              onClick={onNavigate}
              className={cn(
                "group flex items-center gap-3 rounded-lg px-3.5 py-3 text-base font-medium transition-all",
                active
                  ? "bg-primary/10 text-foreground shadow-[inset_0_0_0_1px] shadow-primary/20"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              <Icon className={cn("h-5 w-5 shrink-0", active && "text-primary")} />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="m-3 rounded-lg border border-border/60 bg-card p-5">
        <div className="flex items-center gap-2 text-sm font-medium text-foreground">
          <span className="inline-block h-2 w-2 rounded-full bg-success" />
          Model v2.4 · Live
        </div>
        <p className="mt-2 text-sm text-muted-foreground">
          Trained on 47k telecom accounts. AUC 0.87.
        </p>
      </div>
    </>
  );
}
