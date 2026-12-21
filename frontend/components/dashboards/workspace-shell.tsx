"use client";

import type { ReactNode } from "react";
import { Activity, ArrowDownLeft, Menu, Users, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Brand } from "@/components/SchoolOSBrand";
import { navMap } from "@/lib/dashboards/navigation";
import type { Role } from "@/lib/types";

export function WorkspaceShell({ role, schoolName, accountName, page, title, description, onNavigate, onSignOut, mobileSidebar, setMobileSidebar, children }: {
  role: Role;
  schoolName: string;
  accountName: string;
  page: string;
  title: string;
  description: string;
  onNavigate: (page: string) => void;
  onSignOut: () => void;
  mobileSidebar: boolean;
  setMobileSidebar: (open: boolean) => void;
  children: ReactNode;
}) {
  return <div className="app-shell">
    <Button variant="ghost" className={`sidebar-shade ${mobileSidebar ? "shown" : ""}`} aria-label="Close navigation" onClick={() => setMobileSidebar(false)} />
    <aside className={`app-sidebar ${mobileSidebar ? "opened" : ""}`}>
      <div className="sidebar-brand">
        <Brand onClick={() => onNavigate("Overview")} />
        <div className="school-select"><span><b>{schoolName}</b><small>{role} workspace</small></span></div>
      </div>
      <nav aria-label={`${role} navigation`}>{(navMap[role] ?? []).map(([group, entries]) => <div className="nav-group" key={group}>
        <span>{group}</span>
        {entries.map(([label, Icon]) => <Button variant="ghost" key={label} className={page === label ? "active" : ""} aria-current={page === label ? "page" : undefined} onClick={() => { onNavigate(label); setMobileSidebar(false); }}><Icon aria-hidden="true" />{label}</Button>)}
      </div>)}</nav>
      <div className="sidebar-bottom"><span>ACCOUNT</span>
        <Button variant="ghost" onClick={() => onNavigate("My profile")}><Users aria-hidden="true" />My profile</Button>
        <Button variant="ghost" onClick={onSignOut}><ArrowDownLeft aria-hidden="true" />Sign out</Button>
      </div>
    </aside>
    <main className="workspace-main">
      <header className="workspace-header">
        <Button className="mobile-menu" size="icon" variant="ghost" aria-label={mobileSidebar ? "Close navigation" : "Open navigation"} onClick={() => setMobileSidebar(!mobileSidebar)}>{mobileSidebar ? <X /> : <Menu />}</Button>
        <div className="breadcrumb">SchoolOS <span>/</span> {role} <span>/</span> {title}</div>
        <div className="header-tools">
          <Button size="icon" variant="ghost" aria-label="View announcements" onClick={() => onNavigate("Announcements")}><Activity /></Button>
          <span className="workspace-account">{accountName}</span>
        </div>
      </header>
      <div className="workspace-content">
        <div className="page-heading"><div><h1>{title}</h1><p>{description}</p></div></div>
        {children}
      </div>
  </main>
  </div>;
}
