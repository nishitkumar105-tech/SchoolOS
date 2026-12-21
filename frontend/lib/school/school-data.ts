
//Needed to add a features of Announcement, Classwork so need things for it as well

import type { DirectoryRow } from "@/lib/types";
import { Item } from "radix-ui/accordion";

export type Assignment = {
    id: string;
    teacher: string;
    responsibility: "Class Teacher" | "Subject Teacher";
    session: string;
    classSection: string;
    subject: string;
};

export type LearningAssignment = {
    id: string;
    title: string;
    subject: string;
    classSection: string;
    dueDate: string;
    description: string;
};

export type ClassTask = {
    id: string;
    kind: "Homework" | "Classwork";
    title: string;
    subject: string;
    classSection: string;
    dueDate: string;
    instructions: string;
    teacher: string;
    postedAt: string;
};

export type StudentMark = {
    id: string;
    student: string;
    subject: string;
    classSection: string;
    assessment: string;
    score: number;
    status: "Draft" | "Submitted" | "Published";
};

export type Approval = {
  id: string;
  title: string;
  detail: string;
  status: "Pending" | "Approved" | "Returned";
};

export type Invoice = {
  id: string;
  amount: number;
  paid: number;
};

export type SchoolAnnouncement = {
  id: string;
  title: string;
  message: string;
  scope: "class" | "school";
  classSection?: string;
  audience: "All families" | "Teaching staff" | "All students" | "Parents and guardians";
  author?: string;
  postedAt: string;
};

export type ParentRequest = {
  id: string;
  student: string;
  topic: string;
  message: string;
  status: "Received" | "Reviewed";
  postedAt: string;
};

export type SchoolData = {
  students: DirectoryRow[];
  staff: DirectoryRow[];
  assignments: Assignment[];
  learningAssignments: LearningAssignment[];
  homework?: ClassTask[];
  completedHomework?: string[];
  marks: StudentMark[];
  reviewedAssignments: string[];
  attendance: Record<string, "Present" | "Absent" | "Late">;
  attendanceByDate?: Record<string, Record<string, "Present" | "Absent" | "Late">>;
  staffAttendanceByDate?: Record<string, Record<string, "Present" | "Absent" | "Late">>;
  approvals: Approval[];
  invoices: Invoice[];
  announcements: SchoolAnnouncement[];
  parentRequests: ParentRequest[];
};

type PersistedSchoolData = Omit<
  SchoolData,
  "announcements" | "invoices" | "parentRequests"
> &
  Partial<Pick<SchoolData, "announcements" | "invoices" | "parentRequests">>;

export const initialSchoolData: SchoolData = {
  approvals: [
    { id: "AP-01", title: "Year 10 mid-term results", detail: "Submitted by Priya Nair · 28 students", status: "Pending" },
    { id: "AP-02", title: "Sports Day announcement", detail: "For all students and families", status: "Pending" },
    { id: "AP-03", title: "Year 9 assessment schedule", detail: "Submitted by David Mensah", status: "Approved" },
  ],
  invoices: [
    { id: "INV-2026-001", amount: 240000, paid: 240000 },
    { id: "INV-2026-002", amount: 240000, paid: 150000 },
    { id: "INV-2026-003", amount: 240000, paid: 0 },
  ],
  announcements: [
    {
      id: "AN-01",
      title: "School Sports Day",
      message: "School Sports Day will take place on 31 October.",
      scope: "school",
      audience: "All families",
      author: "School office",
      postedAt: "28 Oct",
    },
    {
      id: "AN-02",
      title: "Year 10 mathematics assessment",
      message: "The assessment is scheduled for Friday, 6 November.",
      scope: "class",
      classSection: "Year 10 · 10-A",
      audience: "Teaching staff",
      author: "Priya Nair",
      postedAt: "29 Oct",
    },
  ],
  parentRequests: [],
  students: [
    { name: "Maya Sharma", id: "ST-2026-0842", detail: "Year 10 · 10-A", status: "Active" },
    { name: "Daniel Okafor", id: "ST-2026-0839", detail: "Year 10 · 10-A", status: "Active" },
    { name: "Amina Yusuf", id: "ST-2026-0788", detail: "Year 9 · 9-B", status: "Active" },
    { name: "Leo Martinez", id: "ST-2026-0771", detail: "Year 8 · 8-A", status: "Pending" },
    { name: "Rohan Sharma", id: "ST-2026-0744", detail: "Year 7 · 7-B", status: "Active" },
  ],
  staff: [
    { name: "Priya Nair", id: "T-014", detail: "Mathematics · Class Teacher 10-A", status: "Active" },
    { name: "David Mensah", id: "T-021", detail: "Science · Subject Teacher", status: "Active" },
    { name: "Mariam Bello", id: "T-008", detail: "Registrar", status: "Active" },
  ],
  assignments: [
    { id: "AS-01", teacher: "Priya Nair", responsibility: "Class Teacher", session: "2026/2027", classSection: "Year 10 · 10-A", subject: "—" },
    { id: "AS-02", teacher: "Priya Nair", responsibility: "Subject Teacher", session: "2026/2027", classSection: "Year 10 · 10-A", subject: "Mathematics" },
    { id: "AS-03", teacher: "Priya Nair", responsibility: "Subject Teacher", session: "2026/2027", classSection: "Year 9 · 9-B", subject: "Mathematics" },
  ],
  learningAssignments: [
    { id: "LA-01", title: "Algebra practice", subject: "Mathematics", classSection: "Year 10 · 10-A", dueDate: "Thursday, 5 November", description: "Complete questions 1–12 in your workbook." },
    { id: "LA-02", title: "Science assessment", subject: "Science", classSection: "Year 10 · 10-A", dueDate: "Friday, 6 November", description: "Review the revision notes before the assessment." },
    { id: "LA-03", title: "Fractions worksheet", subject: "Mathematics", classSection: "Year 7 · 7-B", dueDate: "Monday, 9 November", description: "Complete the assigned practice problems." },
  ],
  marks: [
    { id: "MK-01", student: "Maya Sharma", classSection: "Year 10 · 10-A", subject: "Mathematics", assessment: "Term 1 examination", score: 84, status: "Published" },
    { id: "MK-02", student: "Maya Sharma", classSection: "Year 10 · 10-A", subject: "Science", assessment: "Term 1 examination", score: 79, status: "Published" },
    { id: "MK-03", student: "Maya Sharma", classSection: "Year 10 · 10-A", subject: "English", assessment: "Term 1 examination", score: 88, status: "Published" },
    { id: "MK-04", student: "Rohan Sharma", classSection: "Year 7 · 7-B", subject: "Mathematics", assessment: "Term 1 examination", score: 81, status: "Published" },
    { id: "MK-05", student: "Amina Yusuf", classSection: "Year 9 · 9-B", subject: "Mathematics", assessment: "Term 1 examination", score: 76, status: "Submitted" },
  ],
  reviewedAssignments: [],
  attendance: {
    "ST-2026-0842": "Present",
    "ST-2026-0839": "Present",
    "ST-2026-0788": "Present",
    "ST-2026-0771": "Absent",
    "ST-2026-0744": "Present",
  },
 attendanceByDate: {
    "2026-10-29": {
      "ST-2026-0842": "Present",
      "ST-2026-0839": "Present",
      "ST-2026-0788": "Present",
      "ST-2026-0771": "Absent",
      "ST-2026-0744": "Present",
    },
  },
  staffAttendanceByDate: {
    "2026-10-29": {
      "T-014": "Present",
      "T-021": "Present",
      "T-008": "Present",
    },
  },

};

export function updateApproval(data: SchoolData, id: string, status: "Approved" | "Returned"): SchoolData {
  const approval = data.approvals.find((item) => item.id === id);
  return {
    ...data,
    approvals: data.approvals.map((item) => item.id === id ? { ...item, status } : item),
    marks: approval?.title.toLowerCase().includes("result") && status === "Approved"
      ? data.marks.map((mark) => mark.status === "Submitted" ? { ...mark, status: "Published" } : mark)
      : data.marks,
  };
}

export function isSchoolData(value: unknown): value is PersistedSchoolData {
  if (!value || typeof value !== "object") return false;
  const data = value as Record<string, unknown>;
  const requiredArrays = [
    "students",
    "staff",
    "assignments",
    "learningAssignments",
    "marks",
    "reviewedAssignments",
    "approvals",
  ];
  const optionalArrays = ["announcements", "invoices", "parentRequests"];
  return (
    requiredArrays.every((key) => Array.isArray(data[key])) &&
    optionalArrays.every((key) => data[key] === undefined || Array.isArray(data[key])) &&
    Boolean(data.attendance && typeof data.attendance === "object")
  );
}
