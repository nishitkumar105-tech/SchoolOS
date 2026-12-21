"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Activity, ArrowRight, BookOpen, Check, CalendarDays, ClipboardCheck, CreditCard, FileText, LayoutDashboard, Megaphone, Menu, ShieldCheck, Users, X } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { Role } from "@/lib/types";

import { Brand } from "@/components/SchoolOSBrand";

const links = [
  ["Features", "#features"], ["Solutions", "#solutions"], ["Security", "#security"], ["FAQ", "#faq"],
] as const;

export function Landing({ onLogin, onRegister }: { onLogin: () => void; onRegister: () => void }) {
  const [preview, setPreview] = useState<Role>("Teacher");
  const [mobileNav, setMobileNav] = useState(false);
  useEffect(() => {
    if (!mobileNav) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileNav(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [mobileNav]);
  const descriptions: Record<string, string> = {
    Teacher: "Your classes, teaching work and follow-ups.",
    Student: "Your timetable and work for today.",
  };
  const metrics: Record<string, [string, string][]> = {
    Teacher: [["Classes today", "4"], ["Attendance due", "1 register"], ["To grade", "12"], ["Next class", "10:30 am"]],
    Student: [["Next class", "10:30 am"], ["Assignments due", "2"], ["Attendance", "96%"], ["Latest result", "Published"]],
  };
  const updates: Record<string, [string, string, string][]> = {
    Teacher: [["Mathematics · 10-A", "Period 2 · Room 14", "Upcoming"], ["Weekly practice", "12 submissions received", "Review"], ["Class follow-up", "Maya Sharma · 10-A", "Open"]],
    Student: [["Mathematics practice", "Due Thursday", "In progress"], ["Science assessment", "Friday · Period 3", "Upcoming"], ["School notice", "Sports day details", "New"]],
  };
  return <>
    <header className="marketing-header"><div className="marketing-header-inner"><Brand onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} />
      <nav className="desktop-links" aria-label="Main navigation">{links.map(([label, href]) => <a key={label} href={href}>{label}</a>)}</nav>
      <div className="header-ctas"><Button variant="ghost" onClick={onLogin}>Log in</Button><Button onClick={onRegister}>Register school</Button></div>
      <Button variant="outline" size="icon" className="mobile-nav-button" aria-label={mobileNav ? "Close menu" : "Open menu"} aria-expanded={mobileNav} aria-controls="marketing-mobile-navigation" onClick={() => setMobileNav((v) => !v)}>{mobileNav ? <X /> : <Menu />}</Button>
      {mobileNav && <nav id="marketing-mobile-navigation" className="mobile-links" aria-label="Mobile navigation">{links.map(([label, href]) => <a key={label} href={href} onClick={() => setMobileNav(false)}>{label}</a>)}<Button variant="outline" onClick={onLogin}>Log in</Button><Button onClick={onRegister}>Register school</Button></nav>}
    </div></header>
    <main>
      <section className="hero"><div className="container hero-inner"><span className="eyebrow"><i />A connected platform for school operations</span><h1>Run your entire school<br className="desktop-break" /> from one place.</h1><p>Manage students, academics, attendance, examinations, fees and communication through one connected school-management platform.</p><div className="hero-actions"><Button size="lg" onClick={onRegister}>Create your school <ArrowRight /></Button><Button size="lg" variant="outline" onClick={() => document.querySelector("#features")?.scrollIntoView({ behavior: "smooth" })}>Explore SchoolOS</Button></div><small>One school workspace. Clear access for every role.</small></div></section>
      <section className="preview-section" aria-label="SchoolOS product preview"><div className="preview-window"><div className="window-bar"><i /><i /><i /><span>schoolos.app / workspace</span></div><div className="preview-layout"><aside className="preview-sidebar"><Brand /><div className="preview-nav active"><LayoutDashboard /> Overview</div><div className="preview-nav"><CalendarDays /> Timetable</div><div className="preview-nav"><ClipboardCheck /> Attendance</div><div className="preview-nav"><FileText /> Assignments</div><div className="preview-nav"><Activity /> Gradebook / Results</div><div className="preview-nav"><BookOpen /> Library</div></aside><div className="preview-main"><h2>{preview === "Teacher" ? "My day" : "My learning"}</h2><p>{descriptions[preview]}</p><div className="preview-metrics">{metrics[preview].map(([label, value]) => <div key={label}><span>{label}</span><strong>{value}</strong></div>)}</div><div className="preview-lower"><div className="preview-list"><h3>{preview === "Teacher" ? "My day" : "Learning tasks"}</h3>{updates[preview].map(([label, note, status]) => <div className="preview-row" key={label}><span>{label}<small>{note}</small></span><span className="badge">{status}</span></div>)}</div><div className="preview-list attendance-preview"><h3>Attendance by section</h3>{[["Year 10", 94], ["Year 9", 97], ["Year 8", 91]].map(([name, n]) => <div className="preview-bar" key={name}><span>{name}</span><div><i style={{ width: `${n}%` }} /></div><b>{n}%</b></div>)}</div></div></div></div></div>
        <div className="preview-tabs" role="tablist" aria-label="Workspace previews">{(["Teacher", "Student"] as Role[]).map((r) => <Button variant="ghost" size="sm" key={r} role="tab" aria-selected={preview === r} className={preview === r ? "selected" : ""} onClick={() => setPreview(r)}>{r}</Button>)}</div>
      </section>
      <section className="section container" id="features"><div className="section-title"><span className="eyebrow"><i />School operations, connected</span><h2>Everyday work, in one clear view.</h2><p>Bring school records and daily workflows together without making the work harder to find.</p></div><div className="feature-grid">{[
        [Users, "Students & guardians", "Keep student records, enrollment and guardian relationships organized."], [BookOpen, "Academics & classes", "Configure sessions, sections, subjects and class structures."], [Activity, "Teacher assignments", "Keep class and subject responsibilities on one teacher account."], [ClipboardCheck, "Attendance", "Record, review and follow up on daily attendance."], [FileText, "Assessments & results", "Manage assessment work through review and publication."], [CreditCard, "Fees & financial records", "Track invoices, recorded payments and outstanding balances."], [Megaphone, "Communication", "Share school notices with the right school community."], [LayoutDashboard, "Reporting & oversight", "Review school activity within each role’s authorized scope."],
      ].map(([Icon, title, description]) => { const I = Icon as LucideIcon; return <article className="feature" key={title as string}><span className="feature-icon"><I /></span><h3>{title as string}</h3><p>{description as string}</p><a href="#solutions">Learn more <ArrowRight /></a></article>; })}</div></section>
      <section className="section section-quiet" id="solutions"><div className="container"><div className="section-title"><span className="eyebrow"><i />Workspaces for the people who make school work</span><h2>One school. The right view for each role.</h2><p>Access follows the work a person is authorized to do—not a role switcher.</p></div><div className="role-grid">{[
        ["Teacher", "Work with assigned classes, attendance, assignments and assessments."], ["Student", "See personal timetable, learning work, attendance and published results."],
      ].map(([name, description]) => <Card className="role-card" key={name}><CardContent><h3>{name}</h3><p>{description}</p></CardContent></Card>)}</div></div></section>
      <section className="security-band" id="security"><div className="container security-inner"><div><span className="security-icon"><ShieldCheck /></span><h2>School-specific access, built into the experience.</h2><p>SchoolOS authentication and role checks are handled by its backend. Some dashboard sections in this visual preview still use sample data until matching SchoolOS APIs are available.</p></div><div className="security-points"><span><Check /> Backend-verified sign-in</span><span><Check /> Role-restricted workspaces</span><span><Check /> Sample data clearly identified</span></div></div></section>
      <section className="section container" id="faq"><div className="section-title"><span className="eyebrow"><i />A few practical details</span><h2>Frequently asked questions</h2></div><FAQ /></section>
    </main><footer><div className="container footer-inner"><div><Brand /><p>A connected platform for school operations.</p><small>© 2026 SchoolOS. Prototype environment.</small></div><nav aria-label="Footer navigation">{links.map(([label, href]) => <a key={label} href={href}>{label}</a>)}<a href="/contact">Contact</a></nav></div></footer>
    <div className="demo-ribbon">Dashboard preview · sample data</div>
  </>;
}

function FAQ() {
  const [open, setOpen] = useState<string | null>(null);
  const items: [string, string][] = [
    ["How does a school register?", "A school owner can register a school and administrator account using the SchoolOS registration form. Teachers and students are added by a school administrator."],
    ["What is a School Code?", "SchoolOS currently signs users in with the email address and password issued for their account. School Code sign-in is not supported by the current backend."],
    ["How do teachers and students receive their accounts?", "The School Admin creates their accounts and provides initial credentials through the school’s chosen secure process. Public self-registration and invitation emails are not part of the model."],
    ["Can a teacher be both Class Teacher and Subject Teacher?", "Yes. They remain one Teacher account with both responsibilities combined in one dashboard."],
    ["What happens if a user forgets their password?", "Password recovery is not available in the current SchoolOS backend. Contact the school administrator for account support."],
    ["How does a parent access multiple children?", "A parent account can be explicitly linked to multiple children in the same school. A child switcher should update all child-specific records."],
    ["Can a school manage multiple campuses?", "Campus-specific workflows depend on backend support. Some sections shown in the dashboard preview are sample interfaces and are not connected to production records."],
  ];
  return <div className="faq-list">{items.map(([q, a]) => <div className="faq-item" key={q}><Button variant="ghost" aria-expanded={open === q} onClick={() => setOpen(open === q ? null : q)}><span>{q}</span><span>{open === q ? "−" : "+"}</span></Button>{open === q && <p>{a}</p>}</div>)}</div>;
}

export function LandingPage() {
  const router = useRouter();
  return <div className="schoolos-ui"><Landing onLogin={() => router.push("/login")} onRegister={() => router.push("/register")} /></div>;
}
