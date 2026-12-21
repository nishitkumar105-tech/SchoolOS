"use client";

import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { useSchoolData } from "@/lib/school/school-data-provider";
import type { Role } from "@/lib/types";

type AttendanceStatus = "Present" | "Absent" | "Late";
const seededDate = "2026-10-29";
const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const emptyAttendance: Record<string, AttendanceStatus> = {};

function dateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function AttendanceCalendar({ selectedDate, onSelect, recordedDates }: {
  selectedDate: string;
  onSelect: (date: string) => void;
  recordedDates: Set<string>;
}) {
  const [monthView, setMonthView] = useState<{ selectedDate: string; month: Date } | null>(null);
  const [selectedYear, selectedMonth] = selectedDate.split("-").map(Number);
  const selectedDateMonth = new Date(selectedYear, selectedMonth - 1, 1);
  const visibleMonth = monthView?.selectedDate === selectedDate ? monthView.month : selectedDateMonth;
  const days = useMemo(() => {
    const firstDay = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth(), 1);
    const start = new Date(firstDay.getFullYear(), firstDay.getMonth(), 1 - firstDay.getDay());
    return Array.from({ length: 42 }, (_, index) => {
      const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + index);
      return { key: dateKey(date), day: date.getDate(), inMonth: date.getMonth() === visibleMonth.getMonth() };
    });
  }, [visibleMonth]);

  function moveMonth(amount: number) {
    setMonthView({
      selectedDate,
      month: new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() + amount, 1),
    });
  }

  return <Card className="attendance-calendar" aria-label="Attendance calendar">
    <div className="attendance-calendar-header">
      <Button variant="outline" size="icon" aria-label="Previous month" onClick={() => moveMonth(-1)}><ChevronLeft /></Button>
      <h2>{visibleMonth.toLocaleDateString("en", { month: "long", year: "numeric" })}</h2>
      <Button variant="outline" size="icon" aria-label="Next month" onClick={() => moveMonth(1)}><ChevronRight /></Button>
    </div>
    <div className="attendance-calendar-grid" role="grid" aria-label={visibleMonth.toLocaleDateString("en", { month: "long", year: "numeric" })}>
      {weekdays.map((day) => <span className="attendance-calendar-weekday" role="columnheader" key={day}>{day}</span>)}
      {days.map((day) => <Button
        variant="ghost"
        size="sm"
        role="gridcell"
        aria-label={new Date(`${day.key}T12:00:00`).toLocaleDateString("en", { weekday: "long", month: "long", day: "numeric", year: "numeric" })}
        aria-selected={selectedDate === day.key}
        className={`attendance-calendar-day${day.inMonth ? "" : " outside-month"}${selectedDate === day.key ? " selected" : ""}${recordedDates.has(day.key) ? " has-record" : ""}`}
        key={day.key}
        onClick={() => {
          onSelect(day.key);
          if (!day.inMonth) {
            setMonthView({
              selectedDate: day.key,
              month: new Date(Number(day.key.slice(0, 4)), Number(day.key.slice(5, 7)) - 1, 1),
            });
          }
        }}
      >{day.day}</Button>)}
    </div>
  </Card>;
}

export function AttendancePage({ role }: { role: Role }) {
  const { data, updateData } = useSchoolData();
  const canEdit = role === "Teacher";
  const [selectedDate, setSelectedDate] = useState(seededDate);
  const [saved, setSaved] = useState(false);
  const teacherClasses = data.assignments.filter((item) => item.teacher === "Priya Nair").map((item) => item.classSection);
  const rows = role === "Teacher"
    ? data.students.filter((student) => teacherClasses.includes(student.detail))
    : data.students.filter((student) => student.name === "Maya Sharma");
  const selectedData = data.attendanceByDate?.[selectedDate] ?? (selectedDate === seededDate ? data.attendance : emptyAttendance);
  const [draftState, setDraftState] = useState({ date: selectedDate, values: data.attendance });
  const draft = draftState.date === selectedDate ? draftState.values : selectedData;

  function save() {
    updateData((current) => ({
      ...current,
      attendance: selectedDate === seededDate ? draft : current.attendance,
      attendanceByDate: { ...(current.attendanceByDate ?? {}), [selectedDate]: draft },
    }));
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2500);
  }

  const visibleAttendance = rows.map((row) => draft[row.id] ?? "Present");
  const present = visibleAttendance.filter((value) => value === "Present").length;
  const dateLabel = new Date(`${selectedDate}T12:00:00`).toLocaleDateString("en", { weekday: "long", month: "long", day: "numeric", year: "numeric" });
  const recordedDates = new Set(Object.keys(data.attendanceByDate ?? {}));
  return <section className="feature-page">
    <AttendanceCalendar selectedDate={selectedDate} onSelect={setSelectedDate} recordedDates={recordedDates} />
    <div className="attendance-toolbar">
      <label htmlFor="attendance-date">Selected date</label>
      <Input id="attendance-date" type="date" value={selectedDate} onChange={(event) => {
        if (!event.target.value) return;
        setSelectedDate(event.target.value);
      }} />
    </div>
    <div className="kpi-grid compact-kpis">
      <Card className="kpi-card"><div className="kpi-label">Marked present</div><strong>{present} / {rows.length}</strong><small>{role === "Teacher" ? "Your assigned classes" : "Your class"}</small></Card>
      <Card className="kpi-card"><div className="kpi-label">Register status</div><strong>{canEdit ? "In progress" : "Read only"}</strong><small>{dateLabel}</small></Card>
    </div>
    <Card className="directory-card">
      <CardHeader><div><CardTitle>{role === "Teacher" ? "Attendance for your assigned classes" : "Your attendance"}</CardTitle><p className="feature-subtitle">{canEdit ? `Update the student register for ${dateLabel}.` : `Attendance for ${dateLabel} is read-only.`}</p></div></CardHeader>
      <CardContent className="attendance-register">{rows.map((row) => (
        <label className="attendance-student" key={row.id}><span className="person-cell"><span>{row.name.split(" ").map((part) => part[0]).slice(0, 2).join("")}</span><strong>{row.name}<small>{row.id}</small></strong></span>
          <NativeSelect aria-label={`${row.name} attendance`} disabled={!canEdit} value={draft[row.id] ?? "Present"} onChange={(event) => setDraftState({ date: selectedDate, values: { ...draft, [row.id]: event.target.value as AttendanceStatus } })}><option>Present</option><option>Absent</option><option>Late</option></NativeSelect>
        </label>
      ))}</CardContent>
    </Card>
    {canEdit && <div className="form-actions"><span className="sample-caption">Calendar dots mark dates with saved attendance. Changes stay in this browser.</span><Button onClick={save}>Save attendance register</Button></div>}
    {saved && <p role="status" className="inline-success">Attendance register saved for {dateLabel} in this browser.</p>}
  </section>;
}
