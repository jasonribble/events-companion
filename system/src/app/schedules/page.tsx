"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface ScheduleSummary {
  id: number;
  name: string;
  sessions: unknown[];
}

interface ListSchedulesResponse {
  schedules?: ScheduleSummary[];
}

export default function SchedulesPage() {
  const [schedules, setSchedules] = useState<ScheduleSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const response = await fetch("/api/schedules");
        const data = (await response.json()) as ListSchedulesResponse;
        if (cancelled) return;

        if (!response.ok) {
          setError("Failed to load schedules");
          return;
        }
        setSchedules(data.schedules ?? []);
      } catch {
        if (!cancelled) setError("Failed to load schedules");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load().catch(() => {
      if (!cancelled) {
        setError("Failed to load schedules");
        setLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div>
      <nav aria-label="breadcrumb">
        <ol className="breadcrumb">
          <li className="breadcrumb-item">
            <Link href="/">Home</Link>
          </li>
          <li className="breadcrumb-item active">Schedules</li>
        </ol>
      </nav>

      <div className="card mb-4">
        <div className="card-header bg-primary text-white d-flex justify-content-between align-items-center">
          <h4 className="mb-0">Schedules</h4>
          <Link className="btn btn-light btn-sm" href="/schedules/new">
            Create schedule
          </Link>
        </div>
        <div className="card-body" data-testid="schedule-list">
          {loading && <p>Loading schedules...</p>}
          {!loading && error && (
            <div className="notification error" role="alert">
              <div className="error-message">{error}</div>
            </div>
          )}
          {!loading && !error && schedules.length === 0 && (
            <div className="notification error" role="alert">
              <div className="error-message">No schedules, or events yet</div>
            </div>
          )}
          {!loading && !error && schedules.length > 0 && (
            <table className="table" aria-label="Schedule List">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Sessions</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {schedules.map((schedule) => (
                  <tr key={schedule.id}>
                    <td>{schedule.name}</td>
                    <td>{schedule.sessions.length}</td>
                    <td>
                      <Link className="btn btn-outline-primary btn-sm" href={`/schedules/${schedule.id}`}>
                        View
                      </Link>
                    </td>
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
