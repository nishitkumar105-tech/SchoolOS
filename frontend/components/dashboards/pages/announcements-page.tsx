"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { useSchoolData } from "@/lib/school/school-data-provider";
import { RichTextEditor, AnnouncementText } from "@/components/dashboards/rich-text";
import type { Role } from "@/lib/types";

export function AnnouncementsPage({ role }: { role: Role }) {
  const { data, updateData } = useSchoolData();
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const teacherClasses = [...new Set(data.assignments.filter((item) => item.teacher === "Priya Nair").map((item) => item.classSection))];
  const canPublishClass = role === "Teacher" && teacherClasses.length > 0;
  const studentClass = "Year 10 · 10-A";
  const announcements = data.announcements.filter((item) => {
    if (item.scope === "class") {
      return role === "Teacher" ? teacherClasses.includes(item.classSection ?? "") : item.classSection === studentClass;
    }
    if (role === "Student") return ["All families", "All students"].includes(item.audience);
    if (role === "Teacher") return ["All families", "Teaching staff"].includes(item.audience);
    return false;
  });

  function publish(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const title = String(form.get("title") ?? "").trim();
    const classSection = canPublishClass ? String(form.get("classSection") ?? "") : undefined;
    if (!title || !message.trim() || (canPublishClass && !classSection)) {
      setError("Enter a title and message, then choose who should receive it.");
      return;
    }
    updateData((current) => ({
      ...current,
      announcements: [{
        id: `AN-${Date.now()}`,
        title,
        message: message.trim(),
        audience: "Teaching staff",
        scope: "class",
        classSection,
        author: "Priya Nair",
        postedAt: "Just now",
      }, ...current.announcements],
    }));
    event.currentTarget.reset();
    setMessage("");
    setError("");
  }

  return <section className="feature-page">
    {canPublishClass && <Card className="form-card"><form onSubmit={publish}>
      <h2>Message your assigned class</h2>
      <p className="feature-subtitle">Class-only messages go to students in one of your assigned classes.</p>
      <div className="form-grid">
        <label>Title<Input name="title" maxLength={100} required /></label>
        <label>Assigned class<NativeSelect name="classSection" required defaultValue={teacherClasses[0]}>{teacherClasses.map((className) => <option key={className}>{className}</option>)}</NativeSelect></label>
        <div className="form-field-wide"><RichTextEditor label="Announcement message" value={message} onChange={setMessage} rows={5} /></div>
      </div>
      {error && <p role="alert" className="form-error">{error}</p>}
      <div className="form-actions"><span className="sample-caption">Posts are saved in this browser’s demo workspace.</span><Button type="submit">Send class message</Button></div>
    </form></Card>}
    {role === "Teacher" && <div className="prototype-notice"><strong>Class-only posting</strong>Only school leadership can publish general announcements. Your messages are limited to your assigned classes.</div>}
    <div className="announcement-list">{announcements.map((item) => <Card className="announcement-card" key={item.id}>
      <div className="notice-header"><Badge variant={item.scope === "class" ? "secondary" : "default"}>{item.scope === "class" ? item.classSection : item.audience}</Badge><small>{item.author ? `${item.author} · ` : ""}{item.postedAt}</small></div>
      <h2>{item.title}</h2><AnnouncementText text={item.message} />
    </Card>)}</div>
    {!announcements.length && <Card className="empty-panel"><p>No announcements are available for this class or audience yet.</p></Card>}
  </section>;
}
