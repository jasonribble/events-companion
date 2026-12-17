import Link from "next/link";

export default function Home() {
  return (
    <div className="jumbotron bg-light p-5 rounded">
      <h1 className="display-4">Welcome to Events Companion</h1>
      <p className="lead">Run an event and build a personal schedule you can follow in your calendar</p>
      <hr className="my-4" />
      <div className="row mt-4">
        <div className="col-md-6 mb-3">
          <div className="card h-100">
            <div className="card-body">
              <h5 className="card-title">I&apos;m running the event</h5>
              <p className="card-text">
                Create the event, fill its schedule with sessions and publish it to attendees.
              </p>
              <Link className="btn btn-primary" href="/events">
                Manage Event
              </Link>
            </div>
          </div>
        </div>
        <div className="col-md-6 mb-3">
          <div className="card h-100">
            <div className="card-body">
              <h5 className="card-title">I&apos;m attending</h5>
              <p className="card-text">
                Open a published schedule, pick the sessions you want and follow them in your calendar.
              </p>
              <Link className="btn btn-primary" href="/events">
                Browse Events
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
