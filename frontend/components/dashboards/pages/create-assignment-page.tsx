"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { useSchoolData } from "@/lib/school/school-data-provider";

export function CreateAssignmentPage({ onComplete, onCancel }: { onComplete: (page: string) => void; onCancel: () => void }) {
  const { data, updateData } = useSchoolData();
  const [error, setError] = useState("");
  const assignedClasses = [...new Set(data.assignments.filter((item) => item.teacher === "Priya Nair").map((item) => item.classSection))];

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const title = String(form.get("title") ?? "").trim();
    const subject = String(form.get("subject") ?? "").trim();
    const classSection = String(form.get("classSection") ?? "");
    const dueDate = String(form.get("dueDate") ?? "");
    const description = String(form.get("description") ?? "").trim();
    if (!title || !subject || !assignedClasses.includes(classSection) || !dueDate) {
      setError("Enter an assignment title, subject, assigned class and due date.");
      return;
    }

    updateData((current) => ({
      ...current,
      learningAssignments: [{
        id: `LA-${Date.now()}`,
        title,
        subject,
        classSection,
        dueDate,
        description: description || "Review the assignment instructions and submit your work.",
      }, ...current.learningAssignments],
    }));
    onComplete("Assignments");
  }

  return <section className="feature-page">
    <div className="prototype-notice"><strong>Demo workspace</strong>Assignments are saved only in this browser.</div>
    <Card className="form-card"><form onSubmit={submit}>
      <h2>Create a class assignment</h2>
      <div className="form-grid">
        <label>Assignment title<Input name="title" required /></label>
        <label>Subject<Input name="subject" required /></label>
        <label>Assigned class<NativeSelect name="classSection" required defaultValue={assignedClasses[0]}>{assignedClasses.map((className) => <option key={className}>{className}</option>)}</NativeSelect></label>
        <label>Due date<Input name="dueDate" type="date" required /></label>
        <label className="form-field-wide">Instructions<Textarea name="description" rows={3} /></label>
      </div>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="form-actions"><Button type="button" variant="outline" onClick={onCancel}>Cancel</Button><Button type="submit">Create assignment</Button></div>
    </form></Card>
  </section>;
}
