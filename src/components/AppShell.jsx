import { Link, Outlet, useRouterState, useNavigate } from "@tanstack/react-router";
import { Home as HomeIcon, Clapperboard, Search, Globe, BookOpen, CalendarDays, LayoutDashboard, LogOut, Presentation, ListChecks, TrendingUp, Bell, Video, BarChart3 } from "lucide-react";
import { useEffect, useState } from "react";
import { Link as RLink } from "@tanstack/react-router";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { useStudentData } from "@/lib/studentData";
import { pushSync, readSync, routeLabel } from "@/lib/sync";
import { ZOOM_A } from "@/lib/zoom";
import NotificationsPanel from "@/components/NotificationsPanel";
import GlobalSearch from "@/components/GlobalSearch";
import useDismiss from "@/hooks/useDismiss";
import CompactHeader from "@/components/CompactHeader";
import Community from "@/components/Community";
import ZoomPopupBar from "@/components/ZoomPopupBar";
import { OWNER_PHOTO, TYPED_GROUPS_COUNT } from "@/lib/contact";


const TABS = [["Today", "/es/profesor/", 1], ["Pending", "/teacher/pending"], ["Lista de espera", "/teacher/waitlist"], ["Studio", "/en/studio/", 1], ["Session", "/es/sesion-b11-03/#profe", 1], ["Presentation", "/es/docente-s1.html", 1], ["Courses", "/es/courses.html", 1], ["Students", "/teacher/students"], ["Student Codes", "/en/studio/students.html", 1], ["Groups", "/teacher/groups"], ["Niveles", "/teacher/levels"], ["Equipo", "/teacher/team"], ["Jobs", "/teacher/jobs"], ["Settings", "/teacher/settings"]];
function TeacherTabs({ pathname, extra }) {
  // One clean top bar and one sidebar. The teacher tools live here, once, inside Profesor (nothing deleted).
  if (pathname !== "/teacher") return pathname.startsWith("/teacher") ? <Link to="/teacher" className="no-print mb-4 inline-flex rounded-full border border-[#0E3A6E] px-4 py-2 text-sm font-semibold text-[#0E3A6E]" data-testid="teacher-back">← Profesor</Link> : null;
  const all = [["Clase en vivo", "/live"], ...TABS];
  return (
    <details className="no-print mb-4 rounded-2xl border border-[#0E3A6E]/40 bg-white p-3" data-testid="teacher-tabs">
      <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-semibold text-[#0E3A6E]"><span>Herramientas del profesor</span><span aria-hidden="true">⌄</span></summary>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {extra}
        {all.map(([label, to, ext]) => { const cls = "shrink-0 rounded-full border border-[#0E3A6E] bg-white px-4 py-2 text-sm font-semibold text-[#0E3A6E]"; return ext ? <a key={label} href={to} className={cls}>{label}</a> : <Link key={label} to={to} className={cls}>{label}</Link>; })}
      </div>
    </details>);
}

export default function AppShell() {
  const { user, profile, logout } = useAuth();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [langOpen, setLangOpen] = useState(false);
  const data = useStudentData();
  const [now, setNow] = useState(new Date());
  const [bellOpen, setBellOpen] = useState(false);
  useDismiss(langOpen, () => setLangOpen(false), "[data-popup=lang]");
  useDismiss(bellOpen, () => setBellOpen(false), "[data-popup=bell]");
  useEffect(() => { setLangOpen(false); setBellOpen(false); }, [pathname]);
  const [communityOpen,setCommunityOpen]=useState(false);
  const [q, setQ] = useState("");
  const [people, setPeople] = useState(null);
  useEffect(() => { const t = setInterval(() => setNow(new Date()), 1000); return () => clearInterval(t); }, []);
  const isAdmin = user?.role === "admin";
  const navigate = useNavigate();
  const [syncOn, setSyncOn] = useState(() => localStorage.getItem("swm_sync_on") === "1");
  const [syncLevel] = useState(() => localStorage.getItem("swm_sync_level") || "B1.1");
  const [follow, setFollow] = useState(null);
  const myLevel = profile?.level && profile.level.includes(".") ? profile.level : "B1.1";
  const toggleSync = () => { const n = !syncOn; setSyncOn(n); localStorage.setItem("swm_sync_on", n ? "1" : "0"); pushSync(syncLevel, pathname, n).catch(() => {}); };
  useEffect(() => { if (isAdmin && syncOn) pushSync(syncLevel, pathname, true).catch(() => {}); }, [pathname, syncOn, isAdmin]);
  useEffect(() => {
    if (isAdmin || !user) return;
    let alive = true;
    const tick = async () => { try { const r = await readSync(myLevel); if (!alive) return; setFollow(r && r.on ? r : null); if (r && r.on && r.route && !r.route.startsWith("/teacher") && r.route !== window.location.hash.replace(/^#/, "").split("?")[0] && r.route !== pathname) navigate({ to: r.route }); } catch { /* offline */ } };
    tick(); const t = setInterval(tick, 5000);
    return () => { alive = false; clearInterval(t); };
  }, [isAdmin, user, myLevel, pathname]);
  const name = user?.full_name || user?.email || "";
  // Teacher-only view: for owners/teachers the avatar opens /teacher. This link is only navigation; the real gate is the Firestore rules (the /teacher pages also show "Teacher only" to non-admins).
  const Chip = isAdmin ? Link : "div"; const chipProps = isAdmin ? { to: "/teacher", title: "Vista del profesor (solo profesores)" } : {};
  const initials = name.split(/[\s@.]+/).filter(Boolean).slice(0, 2).map((x) => x[0].toUpperCase()).join("") || "?";
  const zoomUrl = ZOOM_A;
  const live = !!zoomUrl;

  const links = [
    { to: isAdmin ? "/teacher/dashboard" : "/dashboard", label: "Home", icon: HomeIcon, home: true },
    { to: "/dashboard", label: "Resumen", icon: LayoutDashboard },
    
    { to: "/sessions", label: "Sesiones", icon: BookOpen },
    { to: "/cinema", label: "Cine", icon: Clapperboard },
    { to: "/calendar", label: "Calendario", icon: CalendarDays },
    { to: "/tasks", label: "Tareas", icon: ListChecks, badge: isAdmin ? null : data.pendingTasks.length || null },
    { to: "/progress", label: "Progreso", icon: TrendingUp },
    // Students keep "Clase en vivo" (Zoom). The teacher reaches it, Pendientes and Lista de espera once, inside Profesor.
    ...(isAdmin ? [{ to: "/teacher", label: "Profesor", icon: Presentation }] : [{ to: "/live", label: "Clase en vivo", icon: Video, badge: live ? "ZOOM" : null, badgeTone: "live" }]),
  ];
  const active = (to) => pathname === to || (to !== "/dashboard" && pathname.startsWith(to));

  return (
    <div className="min-h-screen bg-brand-ink pb-20 lg:pb-0">
      <CompactHeader links={links} isAdmin={isAdmin} profile={profile} logout={logout} notifications={data.notifications} onChanged={data.reload} onCommunity={()=>setCommunityOpen(true)} search={<GlobalSearch isAdmin={isAdmin} notices={data.notifications || []} />} />

      <div className="flex w-full gap-0">
        <aside data-testid="left-sidebar" className="sticky top-[67px] hidden h-[calc(100dvh-67px)] w-[220px] shrink-0 flex-col overflow-y-auto bg-[#0F2A44] p-3 text-white lg:flex">
          <div className="flex items-center gap-3 border-b border-white/20 px-1 py-3">
            {isAdmin && OWNER_PHOTO ? <img src={OWNER_PHOTO} alt="" className="h-10 w-10 shrink-0 rounded-full object-cover" /> : <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#C9A227] text-sm font-semibold text-[#0F2A44]">{initials}</span>}
            <div className="min-w-0 leading-tight">
              <p className="break-words text-sm font-medium">{isAdmin ? "Muhammad" : name}{!isAdmin && profile?.sid && <span className="ms-2 rounded-full bg-white/15 px-2 py-0.5 text-[10px] tracking-wider">{profile.sid}</span>}</p>
              <p className="mt-0.5 text-[11px] text-white/60">{isAdmin ? "Profesor" : [profile?.level, profile?.group && "Grupo " + profile.group].filter(Boolean).join(" · ") || "Estudiante"}</p>
            </div>
          </div>
          <nav className="mt-5 flex flex-col gap-1">
            {links.map(({ to, label, icon: Icon, badge, badgeTone, home }) => (
              <Link key={to + label} to={to} data-testid={label === "Home" ? "nav-home" : undefined} className={`flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-[13px] transition-colors ${active(to) ? "bg-white/15 text-white" : "text-white/70 hover:bg-white/10 hover:text-white"}`}>
                <Icon style={{color:home ? "#F5A623" : "#FFFFFF"}} className="h-4 w-4" />
                <span className="flex-1">{label}</span>
                {badge ? <span className={badgeTone === "live" ? "text-[10px] font-semibold tracking-wider text-[#FFB4A8]" : "flex h-5 min-w-5 items-center justify-center rounded-full bg-[#C9A227] px-1.5 text-[11px] font-semibold text-[#0F2A44]"}>{badge}</span> : null}
              </Link>
            ))}
            <button type="button" data-testid="community-open" onClick={()=>setCommunityOpen(true)} className="flex min-h-11 items-center gap-2.5 px-2.5 text-sm text-white"><BookOpen className="h-4 w-4"/>Comunidad</button>
          </nav>
          <p className="mt-auto px-2 text-[10px] leading-relaxed text-white/45">Learn Spanish. Build Your Future.</p>
        </aside>
        <main className={`min-w-0 flex-1 px-4 py-5 ${isAdmin && !pathname.startsWith("/live") ? "pb-[100px]" : "pb-6"}`}>{isAdmin && syncOn && <p className="no-print mb-3 rounded-xl bg-[#E7F1EC] px-4 py-2 text-xs font-medium text-[#1F6B5E]">SYNC ON · Los estudiantes ven lo mismo que tú (se actualiza cada ~5 s)</p>}{!isAdmin && follow && <p className="no-print mb-3 rounded-xl bg-[#E7F1EC] px-4 py-2 text-xs font-medium text-[#1F6B5E]">SYNC ON · Ves lo mismo que Mo</p>}{isAdmin && <TeacherTabs pathname={pathname} extra={<button type="button" onClick={toggleSync} className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold ${syncOn ? "bg-[#0E3A6E] text-white" : "border border-[#0E3A6E] text-[#0E3A6E]"}`} title={"Nivel " + syncLevel} data-testid="sync-toggle">{syncOn ? "SYNC ON · " + syncLevel : "SYNC OFF"}</button>} />}<Outlet /></main>
      </div>
      {communityOpen&&<Community onClose={()=>setCommunityOpen(false)}/>}
    </div>
  );
}
