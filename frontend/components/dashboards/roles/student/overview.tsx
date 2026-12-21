"use client";

import { MetricGrid, Panel, ScheduleList, WorkList } from "@/components/dashboards/dashboard-primitives";

export function StudentOverview({ onNavigate }: { onNavigate: (page: string) => void }) {
  return <div className="role-dashboard">
    <MetricGrid onNavigate={onNavigate} metrics={[
      { label: "Next class", value: "10:30 am", detail: "Mathematics · Room 14", destination: "Timetable & classes" },
      { label: "Assignments due", value: "2", detail: "Next one due Thursday", destination: "Assignments" },
      { label: "Attendance", value: "96%", detail: "This academic term", destination: "Attendance" },
      { label: "New result", value: "1", detail: "Published this week", destination: "Results" },
    ]} />
    <div className="dashboard-grid">
      <Panel title="Today’s classes" description="Your personal timetable" action="Full timetable" onAction={() => onNavigate("Timetable & classes")}>
        <ScheduleList items={[["09:00", "English · Year 10-A", "Room 12"], ["10:30", "Mathematics · Year 10-A", "Room 14"], ["12:00", "Biology · Year 10-A", "Lab 01"], ["14:00", "History · Year 10-A", "Room 08"]]} />
      </Panel>
      <Panel title="Learning tasks" description="Your next steps" action="Open assignments" onAction={() => onNavigate("Assignments")}>
        <WorkList onNavigate={onNavigate} items={[
          { title: "Mathematics practice", detail: "12 questions · Due Thursday", status: "Due soon", destination: "Assignments" },
          { title: "Science assessment", detail: "Friday · Period 3", status: "Upcoming", destination: "Assignments" },
          { title: "Term 2 result", detail: "Published by your school", status: "New", destination: "Results" },
        ]} />
      </Panel>
    </div>
    <div className="student-guidance"><strong>Keep your school day on track</strong><span>Check your timetable, review due work and ask a teacher if an assignment or result looks incorrect.</span></div>
  </div>;
}
