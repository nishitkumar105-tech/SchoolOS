"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useSchoolData } from "@/lib/school/school-data-provider";

export function TeacherGradebookPage() {
  const { data, updateData } = useSchoolData();
  const [scores, setScores] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const allowedClasses = data.assignments.filter((item) => item.teacher === "Priya Nair" && item.responsibility === "Subject Teacher" && item.subject === "Mathematics").map((item) => item.classSection);
  const marks = data.marks.filter((mark) => mark.subject === "Mathematics" && allowedClasses.includes(mark.classSection));

  function saveScores(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const changed = marks.map((mark) => ({ ...mark, score: Number(scores[mark.id] ?? mark.score) }));
    if (changed.some((mark) => !Number.isFinite(mark.score) || mark.score < 0 || mark.score > 100)) {
      setMessage("Enter a score from 0 to 100 for every student.");
      return;
    }
    updateData((current) => ({
      ...current,
      marks: current.marks.map((mark) => {
        const updated = changed.find((item) => item.id === mark.id);
        return updated ? { ...mark, score: updated.score, status: "Published" } : mark;
      }),
    }));
    setMessage("Scores saved and published to the student results page.");
  }

  return <section className="feature-page">
    <div className="prototype-notice"><strong>Authorized teaching scope · Mathematics</strong>Only classes linked to Priya Nair’s subject-teaching assignments are shown. Saving scores publishes them to student results.</div>
    <Card className="directory-card"><CardHeader><div><CardTitle>Term 1 mathematics examination</CardTitle><p className="feature-subtitle">Enter and review scores from 0 to 100.</p></div></CardHeader>
      <form onSubmit={saveScores}><div className="table-scroll"><Table className="data-table"><TableHeader><TableRow><TableHead>Student</TableHead><TableHead>Class / section</TableHead><TableHead>Assessment</TableHead><TableHead>Score</TableHead><TableHead>Status</TableHead></TableRow></TableHeader><TableBody>
        {marks.map((mark) => <TableRow key={mark.id}><TableCell>{mark.student}</TableCell><TableCell>{mark.classSection}</TableCell><TableCell>{mark.assessment}</TableCell><TableCell><label><span className="sr-only">Score for {mark.student}</span><Input className="grade-input" type="number" min="0" max="100" step="1" value={scores[mark.id] ?? String(mark.score)} onChange={(event) => setScores((current) => ({ ...current, [mark.id]: event.target.value }))} /></label></TableCell><TableCell><Badge variant="default">Published</Badge></TableCell></TableRow>)}
      </TableBody></Table></div><div className="form-actions"><span className="sample-caption">Only assigned-subject sample scores are shown.</span><Button type="submit">Save and publish scores</Button></div></form>
    </Card>
    {message && <p role="status" className={message.startsWith("Enter") ? "form-error" : "inline-success"}>{message}</p>}
  </section>;
}
