'use client';

// MapsLinks — "Open in Google Maps / Apple Maps" deep links for the venue.
// Pure presentational; no state or effects.

interface MapsLinksProps {
  venueName: string;
  address: string;
  lat?: number;
  lng?: number;
  mapUrl?: string;
  className?: string;
}

export function MapsLinks({
  venueName,
  address,
  lat,
  lng,
  mapUrl,
  className = '',
}: MapsLinksProps) {
  const query =
    lat && lng ? `${lat},${lng}` : encodeURIComponent(`${venueName} ${address}`);

  const googleUrl = mapUrl ?? `https://www.google.com/maps/search/?api=1&query=${query}`;

  // Apple Maps (iOS/macOS); falls back gracefully on other platforms.
  const appleUrl =
    lat && lng
      ? `https://maps.apple.com/?ll=${lat},${lng}&q=${encodeURIComponent(venueName)}`
      : `https://maps.apple.com/?q=${encodeURIComponent(`${venueName} ${address}`)}`;

  const btnClass = `inline-flex items-center gap-1.5 rounded-full border border-current px-4 py-2 text-sm font-medium hover:opacity-80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current transition-opacity ${className}`;

  return (
    <div className="flex flex-wrap gap-2">
      <a href={googleUrl} target="_blank" rel="noopener noreferrer" className={btnClass}>
        <MapPinIcon />
        Google Maps
      </a>
      <a href={appleUrl} target="_blank" rel="noopener noreferrer" className={btnClass}>
        <MapPinIcon />
        Apple Maps
      </a>
    </div>
  );
}

function MapPinIcon() {
  return (
    <svg
      aria-hidden="true"
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}
