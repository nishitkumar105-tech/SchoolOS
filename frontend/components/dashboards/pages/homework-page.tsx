"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { useSchoolData } from "@/lib/school/school-data-provider";
import type { ClassTask } from "@/lib/school/school-data";
import type { Role } from "@/lib/types";

function formatDueDate(value: string) {
  const parsed = new Date(`${value}T12:00:00`);
  return Number.isNaN(parsed.getTime()) ? value : parsed.toLocaleDateString("en", { weekday: "long", month: "short", day: "numeric" });
}

export function HomeworkPage({ role, kind }: { role: Role; kind: "Homework" | "Classwork" }) {
  const { data, updateData } = useSchoolData();
  const [message, setMessage] = useState("");
  const teachingAssignments = data.assignments.filter((item) => item.teacher === "Priya Nair");
  const assignedClasses = [...new Set(teachingAssignments.map((item) => item.classSection))];
  const classSection = "Year 10 · 10-A";
  const allTasks = data.homework ?? data.learningAssignments.map((item) => ({
    id: item.id,
    kind: "Homework" as const,
    title: item.title,
    subject: item.subject,
    classSection: item.classSection,
    dueDate: item.dueDate,
    instructions: item.description,
    teacher: "School",
    postedAt: "Recently",
  }));
  const tasks = allTasks.filter((task) => task.kind === kind && (role === "Teacher"
    ? assignedClasses.includes(task.classSection)
    : task.classSection === classSection));
  const completed = data.completedHomework ?? [];
  const canCreate = role === "Teacher" && assignedClasses.length > 0;

  function createTask(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const title = String(form.get("title") ?? "").trim();
    const subject = String(form.get("subject") ?? "").trim();
    const classValue = String(form.get("classSection") ?? "");
    const dueDate = String(form.get("dueDate") ?? "");
    const instructions = String(form.get("instructions") ?? "").trim();
    if (!title || !subject || !assignedClasses.includes(classValue) || !dueDate || !instructions) {
      setMessage("Complete the title, subject, assigned class, due date and instructions.");
      return;
    }
    const task: ClassTask = {
      id: `HW-${Date.now()}`,
      kind,
      title,
      subject,
      classSection: classValue,
      dueDate,
      instructions,
      teacher: "Priya Nair",
      postedAt: "Just now",
    };
    updateData((current) => ({ ...current, homework: [task, ...(current.homework ?? [])] }));
    event.currentTarget.reset();
    setMessage(`${kind} posted to ${classValue}.`);
  }

  function markComplete(id: string) {
    updateData((current) => {
      const currentCompleted = current.completedHomework ?? [];
      return currentCompleted.includes(id) ? current : { ...current, completedHomework: [...currentCompleted, id] };
    });
  }

  return <section className="feature-page">
    <div className="prototype-notice"><strong>{role === "Teacher" ? "Class-scoped teaching work" : `Maya Sharma · ${classSection}`}</strong>{role === "Teacher" ? "Only classes on your current teaching assignments can receive work." : "Work and completion status are sample records saved in this browser."}</div>
    {canCreate && <Card className="form-card"><form onSubmit={createTask}>
      <h2>Post {kind.toLowerCase()} to a class</h2>
      <div className="form-grid">
        <label>Title<Input name="title" maxLength={100} required placeholder={kind === "Homework" ? "e.g. Algebra practice" : "e.g. Lab worksheet"} /></label>
        <label>Subject<Input name="subject" required placeholder="Mathematics" /></label>
        <label>Class<NativeSelect name="classSection" required defaultValue={assignedClasses[0]}>{assignedClasses.map((className) => <option key={className}>{className}</option>)}</NativeSelect></label>
        <label>Due date<Input name="dueDate" type="date" required /></label>
        <label className="form-field-wide">Instructions<Textarea name="instructions" rows={4} maxLength={2000} required placeholder="Tell students exactly what to complete and how to submit it." /></label>
      </div>
      <div className="form-actions"><span className="sample-caption">This posts to the selected assigned class only.</span><Button type="submit">Post {kind.toLowerCase()}</Button></div>
    </form></Card>}
    {message && <p role="status" className={message.startsWith("Complete") ? "form-error" : "inline-success"}>{message}</p>}
    <div className="assignment-list">{tasks.map((task) => {
      const isComplete = completed.includes(task.id);
      return <Card className="assignment-card" key={task.id}>
        <div><Badge variant="secondary">{task.subject} · {task.classSection}</Badge><h2>{task.title}</h2><p>{task.instructions}</p><small className="assignment-due">Due {formatDueDate(task.dueDate)} · Posted by {task.teacher}</small></div>
        {role === "Student" && <Button variant={isComplete ? "secondary" : "outline"} disabled={isComplete} onClick={() => markComplete(task.id)}>{isComplete ? "Marked complete" : "Mark complete"}</Button>}
      </Card>;
    })}</div>
    {!tasks.length && <Card className="empty-panel"><p>No {kind.toLowerCase()} has been posted for this class yet.</p>{canCreate && <p>Use the form above to share the first task with your class.</p>}</Card>}
  </section>;
}
