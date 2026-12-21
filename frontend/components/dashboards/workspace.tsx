"use client";

import { useEffect, useState } from "react";
import * as api from "@/lib/api";
import type {
  AnnouncementResponseDto,
  StudentResponseDto,
} from "@/lib/api";
import { useAuthContext } from "@/contexts/AuthProvider";
import { Card, CardContent } from "@/components/ui/card";
import { WorkspaceShell } from "@/components/dashboards/workspace-shell";
import { titleMap } from "@/lib/dashboards/navigation";
import type { Role } from "@/lib/types";

function isNoRecordsError(message: string, resource: "announcements" | "students") {
  return resource === "announcements"
    ? message === "No announcements yet"
    : message === "No students found";
}

function AnnouncementList({
  announcements,
}: {
  announcements: AnnouncementResponseDto[];
}) {
  if (announcements.length === 0) {
    return (
      <Card className="empty-panel">
        <CardContent>
          <p>No announcements are available for your account yet.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="announcement-list">
      {announcements.map((announcement) => {
        const createdAt = new Date(announcement.createdAt);
        const validDate = !Number.isNaN(createdAt.getTime());

        return (
          <Card className="announcement-card" key={announcement.id}>
            <div className="notice-header">
              <span className="badge">{announcement.targetAudience.replaceAll("_", " ")}</span>
              <small>{announcement.priority}</small>
            </div>
            <h2>{announcement.title}</h2>
            <p className="whitespace-pre-wrap">{announcement.content}</p>
            <time
              className="mt-3 block text-xs text-muted-foreground"
              dateTime={validDate ? createdAt.toISOString() : undefined}
            >
              {validDate ? createdAt.toLocaleDateString() : "Date unavailable"}
            </time>
          </Card>
        );
      })}
    </div>
  );
}

function UnsupportedPage({ page }: { page: string }) {
  return (
    <Card className="empty-panel">
      <CardContent>
        <h2>{page} is not available yet</h2>
        <p>
          The current SchoolOS backend does not provide an API for this feature.
          No sample records are shown or saved.
        </p>
      </CardContent>
    </Card>
  );
}

function Profile({ role }: { role: Role }) {
  const { user, school } = useAuthContext();

  return (
    <Card className="directory-card">
      <CardContent className="grid gap-4 p-5 text-sm sm:grid-cols-2">
        <div>
          <span className="text-muted-foreground">Name</span>
          <p className="font-medium">{user?.firstName} {user?.lastName}</p>
        </div>
        <div>
          <span className="text-muted-foreground">Email</span>
          <p className="font-medium">{user?.email}</p>
        </div>
        <div>
          <span className="text-muted-foreground">School</span>
          <p className="font-medium">{school?.name ?? "School unavailable"}</p>
        </div>
        <div>
          <span className="text-muted-foreground">Role</span>
          <p className="font-medium">{role}</p>
        </div>
        {user?.role === "student" && (
          <>
            <div>
              <span className="text-muted-foreground">Admission number</span>
              <p className="font-medium">{user.student.admissionNumber}</p>
            </div>
            <div>
              <span className="text-muted-foreground">Class record</span>
              <p className="font-medium">{user.student.classId}</p>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}

function WorkspaceContent({ initialRole }: { initialRole: Role }) {
  const { user, school, signOut } = useAuthContext();
  const [page, setPage] = useState("Overview");
  const [mobileSidebar, setMobileSidebar] = useState(false);
  const [announcements, setAnnouncements] = useState<AnnouncementResponseDto[]>([]);
  const [students, setStudents] = useState<StudentResponseDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadWorkspaceData() {
      const accessToken = localStorage.getItem("access_token");
      if (!accessToken) {
        signOut();
        return;
      }

      setLoading(true);
      setLoadError("");

      try {
        const [announcementsResult, studentsResult] = await Promise.all([
          api.announcements.announcementsControllerFindAllV1({
            auth: accessToken,
          }),
          initialRole === "Teacher"
            ? api.students.studentsControllerFindMyStudentsV1({
                auth: accessToken,
              })
            : Promise.resolve(null),
        ]);

        if (!active) return;

        const errors: string[] = [];
        if (announcementsResult.error) {
          if (!isNoRecordsError(announcementsResult.error.message, "announcements")) {
            errors.push(announcementsResult.error.message);
          }
        } else {
          setAnnouncements(announcementsResult.data);
        }

        if (studentsResult?.error) {
          if (!isNoRecordsError(studentsResult.error.message, "students")) {
            errors.push(studentsResult.error.message);
          }
        } else if (studentsResult) {
          setStudents(studentsResult.data);
        }

        setLoadError(errors.join(" "));
      } catch (error) {
        if (active) {
          setLoadError(
            error instanceof Error
              ? error.message
              : "School data could not be loaded. Please try again.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadWorkspaceData();
    return () => {
      active = false;
    };
  }, [initialRole, signOut]);

  if (!user) return null;

  const role = initialRole;
  const pageTitle =
    page === "Overview"
      ? `Welcome, ${user.firstName}`
      : titleMap[page] ?? page;
  const description =
    page === "Overview"
      ? role === "Teacher"
        ? "Your school records and the updates available to your account."
        : "Your school profile and updates available to your account."
      : page === "Announcements"
        ? "Notices visible to your account role."
        : page === "My profile"
          ? "Account details from your SchoolOS record."
          : "This feature is not supported by the current SchoolOS backend.";

  let content;
  if (loading) {
    content = (
      <p className="py-8 text-sm text-muted-foreground" role="status">
        Loading your SchoolOS records...
      </p>
    );
  } else if (page === "Announcements") {
    content = <AnnouncementList announcements={announcements} />;
  } else if (page === "My profile") {
    content = <Profile role={role} />;
  } else if (page !== "Overview") {
    content = <UnsupportedPage page={page} />;
  } else {
    content = (
      <div className="role-dashboard">
        <div className="kpi-grid">
          {role === "Teacher" ? (
            <Card className="kpi-card">
              <CardContent>
                <span className="kpi-label">Students in assigned classes</span>
                <strong>{students.length}</strong>
                <small>Records returned by your SchoolOS account</small>
              </CardContent>
            </Card>
          ) : (
            <Card className="kpi-card">
              <CardContent>
                <span className="kpi-label">Admission number</span>
                <strong className="break-all">
                  {user.role === "student" ? user.student.admissionNumber : "Unavailable"}
                </strong>
                <small>Your SchoolOS student record</small>
              </CardContent>
            </Card>
          )}
          <Card className="kpi-card">
            <CardContent>
              <span className="kpi-label">School announcements</span>
              <strong>{announcements.length}</strong>
              <small>Notices visible to your account role</small>
            </CardContent>
          </Card>
        </div>

        {role === "Teacher" && (
          <Card className="dashboard-panel">
            <CardContent>
              <h2 className="panel-title">My students</h2>
              {students.length === 0 ? (
                <p className="empty-note">No students are assigned to your classes yet.</p>
              ) : (
                <ul className="mt-3 divide-y">
                  {students.map((student) => (
                    <li
                      className="flex flex-wrap justify-between gap-2 py-3 text-sm"
                      key={student.id}
                    >
                      <span className="font-medium">
                        {student.user.firstName} {student.user.lastName}
                      </span>
                      <span className="text-muted-foreground">
                        {student.admissionNumber}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        )}

        <section>
          <h2 className="mb-3 text-base font-semibold">School announcements</h2>
          <AnnouncementList announcements={announcements} />
        </section>

        <p className="student-guidance">
          Timetables, assignments, attendance history, and grades are not
          available through the current SchoolOS backend.
        </p>
      </div>
    );
  }

  return (
    <WorkspaceShell
      role={role}
      schoolName={school?.name ?? "SchoolOS"}
      accountName={`${user.firstName} ${user.lastName}`}
      page={page}
      title={pageTitle}
      description={description}
      onNavigate={(nextPage) => {
        setPage(nextPage);
        setMobileSidebar(false);
        if (nextPage === "Overview") {
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      }}
      onSignOut={signOut}
      mobileSidebar={mobileSidebar}
      setMobileSidebar={setMobileSidebar}
    >
      {loadError && (
        <p className="form-error" role="alert">
          Some SchoolOS records could not be loaded: {loadError}
        </p>
      )}
      {content}
    </WorkspaceShell>
  );
}

export function Workspace({ initialRole = "Teacher" }: { initialRole?: Role }) {
  return <WorkspaceContent initialRole={initialRole} />;
}
