"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";

interface ScheduleSession {
  id?: string;
  title?: string;
  time?: string;
  room?: string;
}

interface ScheduleDetail {
  id: number;
  name: string;
  sessions: ScheduleSession[];
}

interface ProblemDetail {
  detail?: string;
}

export default function ScheduleDetailPage() {
  const params = useParams<{ scheduleId: string }>();
  const scheduleId = params?.scheduleId;

  const [schedule, setSchedule] = useState<ScheduleDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!scheduleId) return;
    let cancelled = false;

    async function load() {
      try {
        const response = await fetch(`/api/schedules/${scheduleId}`);
        if (cancelled) return;

        if (!response.ok) {
          const problem = (await response.json().catch(() => ({}))) as ProblemDetail;
          setError(
            response.status === 404
              ? "No schedules, or events yet"
              : (problem.detail ?? "Failed to load schedule"),
          );
          return;
        }

        setSchedule((await response.json()) as ScheduleDetail);
      } catch {
        if (!cancelled) setError("Failed to load schedule");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load().catch(() => {
      if (!cancelled) {
        setError("Failed to load schedule");
        setLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [scheduleId]);

  return (
    <div>
      <nav aria-label="breadcrumb">
        <ol className="breadcrumb">
          <li className="breadcrumb-item">
            <Link href="/">Home</Link>
          </li>
          <li className="breadcrumb-item">
            <Link href="/schedules">Schedules</Link>
          </li>
          <li className="breadcrumb-item active">{scheduleId}</li>
        </ol>
      </nav>

      <div className="card mb-4">
        <div className="card-header bg-primary text-white d-flex justify-content-between align-items-center">
          <h4 className="mb-0" data-testid="schedule-name">
            {schedule ? schedule.name : "Schedule"}
          </h4>
          <Link className="btn btn-light btn-sm" href="/schedules">
            Back to list
          </Link>
        </div>
        <div className="card-body" data-testid="schedule-detail">
          {loading && <p>Loading schedule...</p>}
          {!loading && error && (
            <div className="notification error" role="alert">
              <div className="error-message">{error}</div>
            </div>
          )}
          {!loading && !error && schedule && (
            <table className="table" aria-label="Session List">
              <thead>
                <tr>
                  <th>Id</th>
                  <th>Title</th>
                  <th>Time</th>
                  <th>Room</th>
                </tr>
              </thead>
              <tbody>
                {schedule.sessions.map((session, index) => (
                  <tr key={session.id ?? index}>
                    <td>{session.id ?? ""}</td>
                    <td>{session.title ?? ""}</td>
                    <td>{session.time ?? ""}</td>
                    <td>{session.room ?? ""}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
