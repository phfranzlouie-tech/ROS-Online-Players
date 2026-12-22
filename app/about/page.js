export const metadata = { title: "About" };

export default function Page() {
  return (
    <div className="mx-auto max-w-xl space-y-5">
      <h1 className="text-2xl font-semibold">About</h1>
      <section className="card space-y-4 p-5 leading-relaxed text-slate-300 sm:p-7">
        <p>ROS Player Tracker shows how many players are online without you opening the game.</p>
        <p>
          Counts come from available game-server data. Our server requests the number from each
          connected game, checks that the response is valid, and briefly caches it. Nothing is
          estimated or made up.
        </p>
        <p>
          The timestamp on each card is when the game server says it captured the count. If a
          request fails, the last successful count stays on screen and is marked as stale.
        </p>
        <p>ROS Origin will appear once a verified data source is connected.</p>
      </section>
    </div>
  );
}
