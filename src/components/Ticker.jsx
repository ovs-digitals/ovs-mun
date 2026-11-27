import { TICKER } from "../data/site";

// The gold running banner under the navbar
export default function Ticker() {
  const items = [...TICKER, ...TICKER, ...TICKER];
  return (
    <div className="ticker" aria-label="Announcements">
      <div className="ticker-track">
        {[...items, ...items].map((t, i) => (
          <span key={i}>{t}</span>
        ))}
      </div>
    </div>
  );
}
