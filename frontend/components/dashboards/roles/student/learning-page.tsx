"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useSchoolData } from "@/lib/school/school-data-provider";

export function LearningPage({ child = "Maya Sharma" }: { child?: string }) {
  const { data, updateData } = useSchoolData();
  const classSection = child === "Rohan Sharma" ? "Year 7 · 7-B" : "Year 10 · 10-A";
  const assignments = data.learningAssignments.filter((item) => item.classSection === classSection);

  function markReviewed(title: string) {
    updateData((current) => current.reviewedAssignments.includes(title) ? current : { ...current, reviewedAssignments: [...current.reviewedAssignments, title] });
  }

  return <section className="feature-page">
    <div className="prototype-notice"><strong>{child} · {classSection}</strong>Assignments are shown for the linked class. Review status is stored in this browser only.</div>
    <div className="assignment-list">{assignments.map((item) => {
      const reviewed = data.reviewedAssignments.includes(item.title);
      return <Card className="assignment-card" key={item.id}>
        <div><Badge variant="secondary">{item.subject}</Badge><h2>{item.title}</h2><p>{item.description}</p><small className="assignment-due">Due {item.dueDate}</small></div>
        <Button variant="outline" disabled={reviewed} onClick={() => markReviewed(item.title)}>{reviewed ? "Reviewed" : "Mark reviewed"}</Button>
      </Card>;
    })}</div>
    {!assignments.length && <Card className="empty-panel"><p>No assignments are currently available for this class.</p></Card>}
  </section>;
}
