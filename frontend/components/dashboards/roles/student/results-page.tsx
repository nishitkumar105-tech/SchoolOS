"use client";

import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useSchoolData } from "@/lib/school/school-data-provider";

export function StudentResultsPage({ child = "Maya Sharma" }: { child?: string }) {
  const { data } = useSchoolData();
  const results = data.marks.filter((mark) => mark.student === child && mark.status === "Published");
  return <section className="feature-page">
    <div className="prototype-notice"><strong>Published results · {child}</strong>Only results marked published by the school are visible in this family workspace.</div>
    <Card className="directory-card"><div className="feature-table-heading"><div><h2>Term 1 examination</h2><p>2026/2027 academic session</p></div><span>{results.length} subjects</span></div>
      {results.length ? <div className="table-scroll"><Table className="data-table"><TableHeader><TableRow><TableHead>Subject</TableHead><TableHead>Assessment</TableHead><TableHead>Score</TableHead><TableHead>Result status</TableHead></TableRow></TableHeader><TableBody>{results.map((mark) => <TableRow key={mark.id}><TableCell>{mark.subject}</TableCell><TableCell>{mark.assessment}</TableCell><TableCell><strong>{mark.score}%</strong></TableCell><TableCell><Badge>{mark.status}</Badge></TableCell></TableRow>)}</TableBody></Table></div> : <div className="table-empty"><strong>No published results yet</strong><span>Your school will display results here after approval and publication.</span></div>}
    </Card>
  </section>;
}
