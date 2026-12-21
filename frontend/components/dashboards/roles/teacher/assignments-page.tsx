"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useSchoolData } from "@/lib/school/school-data-provider";

export function TeacherAssignmentsPage({ onCreate, onGradebook }: { onCreate: () => void; onGradebook: () => void }) {
  const { data } = useSchoolData();
  const teachingClasses = data.assignments.filter((item) => item.teacher === "Priya Nair").map((item) => item.classSection);
  const assignments = data.learningAssignments.filter((item) => teachingClasses.includes(item.classSection));
  return <section className="feature-page">
    <div className="feature-toolbar"><span className="sample-caption">Assignments are scoped to your teaching responsibilities.</span><Button onClick={onCreate}>Create assignment</Button></div>
    <div className="assignment-list">{assignments.map((assignment) => <Card className="assignment-card" key={assignment.id}>
      <div><Badge variant="secondary">{assignment.subject} · {assignment.classSection}</Badge><h2>{assignment.title}</h2><p>{assignment.description}</p><small className="assignment-due">Due {assignment.dueDate}</small></div>
      <Button variant="outline" onClick={onGradebook}>Open gradebook</Button>
    </Card>)}</div>
    {!assignments.length && <Card className="empty-panel"><p>No assignments have been published for your classes.</p><Button onClick={onCreate}>Create your first assignment</Button></Card>}
  </section>;
}
