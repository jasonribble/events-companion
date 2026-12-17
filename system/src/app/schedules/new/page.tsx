"use client";

import { useState } from "react";
import Link from "next/link";

interface SessionRow {
  id: string;
  title: string;
  time: string;
  room: string;
}

interface FieldError {
  field: string;
  message: string;
}

interface ProblemDetail {
  detail?: string;
  errors?: FieldError[];
}

interface CreatedSchedule {
  id: number;
  name: string;
  sessions: unknown[];
}

const EMPTY_SESSION: SessionRow = { id: "", title: "", time: "", room: "" };

const SESSION_FIELDS: { key: keyof SessionRow; label: string }[] = [
  { key: "id", label: "Id" },
  { key: "title", label: "Title" },
  { key: "time", label: "Time" },
  { key: "room", label: "Room" },
];

export default function CreateSchedulePage() {
  const [name, setName] = useState("");
  const [sessions, setSessions] = useState<SessionRow[]>([{ ...EMPTY_SESSION }]);
  const [submitting, setSubmitting] = useState(false);
  const [created, setCreated] = useState<CreatedSchedule | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldError[]>([]);
  const [validationMessage, setValidationMessage] = useState<string | null>(null);

  function updateSession(index: number, key: keyof SessionRow, value: string) {
    setSessions((current) =>
      current.map((session, i) => (i === index ? { ...session, [key]: value } : session)),
    );
  }

  function addSession() {
    setSessions((current) => [...current, { ...EMPTY_SESSION }]);
  }

  function removeSession(index: number) {
    setSessions((current) => (current.length === 1 ? current : current.filter((_, i) => i !== index)));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setFieldErrors([]);
    setValidationMessage(null);
    setCreated(null);

    if (name.trim() === "") {
      setValidationMessage("Schedule name is required");
      return;
    }

    const filledSessions = sessions.filter((s) => SESSION_FIELDS.some((f) => s[f.key].trim() !== ""));
    for (const session of filledSessions) {
      const missing = SESSION_FIELDS.find((f) => session[f.key].trim() === "");
      if (missing) {
        setValidationMessage(`Every session needs an ${missing.label.toLowerCase()} value`);
        return;
      }
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/schedules", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          sessions: filledSessions.map((s) => ({
            id: s.id,
            title: s.title,
            time: s.time,
            room: s.room,
          })),
        }),
      });

      if (!response.ok) {
        const problem = (await response.json().catch(() => ({}))) as ProblemDetail;
        setError(problem.detail ?? "Failed to create the schedule");
        setFieldErrors(problem.errors ?? []);
        return;
      }

      setCreated((await response.json()) as CreatedSchedule);
    } catch {
      setError("Failed to create the schedule");
    } finally {
      setSubmitting(false);
    }
  }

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
          <li className="breadcrumb-item active">New</li>
        </ol>
      </nav>

      <div className="card mb-4">
        <div className="card-header bg-primary text-white">
          <h4 className="mb-0">Create schedule</h4>
        </div>
        <div className="card-body">
          <form onSubmit={(e) => void handleSubmit(e)} aria-label="Create Schedule Form">
            <div className="mb-3">
              <label className="form-label" htmlFor="schedule-name">
                Schedule name
              </label>
              <input
                id="schedule-name"
                className="form-control"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <h5>Sessions</h5>
            <table className="table" aria-label="Session Input">
              <thead>
                <tr>
                  {SESSION_FIELDS.map((f) => (
                    <th key={f.key}>{f.label}</th>
                  ))}
                  <th />
                </tr>
              </thead>
              <tbody>
                {sessions.map((session, index) => (
                  <tr key={index}>
                    {SESSION_FIELDS.map((f) => (
                      <td key={f.key}>
                        <input
                          className="form-control form-control-sm"
                          aria-label={`Session ${index + 1} ${f.label.toLowerCase()}`}
                          value={session[f.key]}
                          onChange={(e) => updateSession(index, f.key, e.target.value)}
                        />
                      </td>
                    ))}
                    <td>
                      <button
                        type="button"
                        className="btn btn-outline-danger btn-sm"
                        onClick={() => removeSession(index)}
                        aria-label={`Remove session ${index + 1}`}
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <button type="button" className="btn btn-outline-secondary btn-sm mb-3" onClick={addSession}>
              Add session
            </button>

            <div className="d-flex gap-2">
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? "Creating..." : "Create schedule"}
              </button>
              <Link className="btn btn-link" href="/schedules">
                Cancel
              </Link>
            </div>
          </form>

          <div aria-live="polite">
            {validationMessage && (
              <div className="notification error" role="alert">
                <div className="error-message">{validationMessage}</div>
              </div>
            )}
            {error && (
              <div className="notification error" role="alert">
                <div className="error-message">{error}</div>
                {fieldErrors.map((e) => (
                  <div className="field-error" key={e.field}>
                    {e.field}: {e.message}
                  </div>
                ))}
              </div>
            )}
            {created && (
              <div className="notification success" role="alert">
                <div className="error-message">Schedule created</div>
                <div>
                  <Link href={`/schedules/${created.id}`}>View schedule {created.id}</Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
