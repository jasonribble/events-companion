"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface EventSummary {
  id: number;
  name: string;
  startsOn: string;
  endsOn: string;
  place: string;
  schedulePublished: boolean;
}

interface BrowseEventsResponse {
  events?: EventSummary[];
}

export default function EventsPage() {
  const [events, setEvents] = useState<EventSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const response = await fetch("/api/events");
        const data = (await response.json()) as BrowseEventsResponse;
        if (cancelled) return;

        if (!response.ok) {
          setError("Failed to load events");
          return;
        }
        setEvents(data.events ?? []);
      } catch {
        if (!cancelled) setError("Failed to load events");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load().catch(() => {
      if (!cancelled) {
        setError("Failed to load events");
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
          <li className="breadcrumb-item active">Events</li>
        </ol>
      </nav>

      <div className="card mb-4">
        <div className="card-header bg-primary text-white">
          <h4 className="mb-0">Events</h4>
        </div>
        <div className="card-body">
          {loading && <p>Loading events...</p>}
          {!loading && error && (
            <div className="alert alert-danger" role="alert">
              {error}
            </div>
          )}
          {!loading && !error && events.length === 0 && (
            <p>No events have been created yet.</p>
          )}
          {!loading && !error && events.length > 0 && (
            <table className="table" aria-label="Event List">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Dates</th>
                  <th>Place</th>
                  <th>Schedule</th>
                </tr>
              </thead>
              <tbody>
                {events.map((event) => (
                  <tr key={event.id}>
                    <td>{event.name}</td>
                    <td>
                      {event.startsOn} to {event.endsOn}
                    </td>
                    <td>{event.place}</td>
                    <td>{event.schedulePublished ? "Published" : "Draft"}</td>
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
