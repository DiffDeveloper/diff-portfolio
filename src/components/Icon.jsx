const symbols = {
  layout: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M3 9h18M10 9v11" />
    </>
  ),
  mobile: (
    <>
      <rect x="6" y="2" width="12" height="20" rx="3" />
      <path d="M11 18h2" />
    </>
  ),
  code: <path d="m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16" />,
  branch: (
    <>
      <circle cx="6" cy="18" r="3" />
      <circle cx="18" cy="6" r="3" />
      <path d="M6 3v12m12-6c0 6-6 4-10 7" />
    </>
  ),
  present: <path d="M2 4h20M4 4v12h16V4m-8 12v3m-4 3 4-3 4 3M8 12l3-3 2 2 3-3" />,
  pin: (
    <>
      <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
      <circle cx="12" cy="10" r="2.5" />
    </>
  ),
  pulse: <path d="M2 12h5l3-9 4 18 3-9h5" />,
  chart: <path d="M4 20V4m0 16h17M9 16v-4m5 4V6m5 10V9" />,
  grid: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="3" />
      <path d="M9 3v18m6-18v18M3 9h18M3 15h18" />
    </>
  ),
  box: <path d="m3 7 9-5 9 5v10l-9 5-9-5ZM3 7l9 5 9-5m-9 5v10M8 4.5l9 5" />,
  payment: (
    <>
      <rect x="2" y="5" width="20" height="14" rx="3" />
      <path d="M2 10h20M6 15h4" />
    </>
  ),
  lock: (
    <>
      <rect x="4" y="10" width="16" height="11" rx="2" />
      <path d="M7 10V7a5 5 0 0 1 10 0v3m-5 4v3" />
    </>
  ),
  spark: <path d="M10 4c1 6 3 8 9 9-6 1-8 3-9 9-1-6-3-8-9-9 6-1 8-3 9-9ZM19 2v6m-3-3h6" />,
  shield: <path d="M12 2 3.5 5.5V11c0 5 3.5 9 8.5 11 5-2 8.5-6 8.5-11V5.5ZM8 12l3 3 5-6" />,
  rise: <path d="m2 18 7-7 4 4 9-10m-7 0h7v7" />,
  search: (
    <>
      <circle cx="10.5" cy="10.5" r="7.5" />
      <path d="m16 16 5 5" />
    </>
  ),
  doc: <path d="M5 2h9l5 5v15H5ZM14 2v6h5M9 13h6m-6 4h5" />,
  layers: <path d="m2 7 10-5 10 5-10 5ZM2 12l10 5 10-5M2 17l10 5 10-5" />,
  server: (
    <>
      <rect x="3" y="3" width="18" height="7" rx="2" />
      <rect x="3" y="14" width="18" height="7" rx="2" />
      <path d="M7 6.5h1m-1 11h1" />
    </>
  ),
  cap: <path d="m1 9 11-6 11 6-11 6Zm5 3v5q6 6 12 0v-5m4-2v7" />,
  trophy: (
    <path d="M7 3h10v5c0 8-10 8-10 0ZM7 5H3c0 4 1 6 5 6m9-6h4c0 4-1 6-5 6m-4 3v5m-5 2h10m-8 0 3-3 3 3" />
  ),
  upRight: <path d="M5 19 19 5M5 5h14v14" />,
  download: <path d="M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4" />,
  down: <path d="M12 3v18m-7-7 7 7 7-7" />,
  plus: <path d="M4 12h16M12 4v16" />,
  close: <path d="m5 5 14 14M19 5 5 19" />,
  menu: <path d="M3 8h18M3 16h18" />,
  play: (
    <>
      <path d="M8 5h8c3 0 4 2 5 6l1 6a2.4 2.4 0 0 1-4 2l-3-3H9l-3 3a2.4 2.4 0 0 1-4-2l1-6c1-4 2-6 5-6Z" />
      <path d="M6 10.5h4M8 8.5v4M15 11.5h.2M17.5 9.5h.2" />
    </>
  ),
  next: <path d="M3 12h18m-7-7 7 7-7 7" />,
  copy: (
    <>
      <rect x="8" y="8" width="12" height="13" rx="2" />
      <path d="M15 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3" />
    </>
  ),
  check: <path d="m4 12 5 5 11-11" />,
  github: (
    <path
      fill="currentColor"
      stroke="none"
      d="M12 .8a11.5 11.5 0 0 0-3.64 22.4c.58.11.79-.25.79-.55v-2.16c-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.76 1.19 1.76 1.19 1.03 1.76 2.7 1.25 3.35.95.1-.75.4-1.25.73-1.54-2.55-.29-5.23-1.28-5.23-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.51-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.16-1.18 3.16-1.18.63 1.59.24 2.76.12 3.05.74.81 1.18 1.83 1.18 3.09 0 4.42-2.69 5.39-5.25 5.68.42.36.78 1.06.78 2.14v3.17c0 .3.21.67.8.55A11.5 11.5 0 0 0 12 .8Z"
    />
  ),
  linkedin: (
    <path
      fill="currentColor"
      fillRule="evenodd"
      stroke="none"
      d="M3.5 1.5h17a2 2 0 0 1 2 2v17a2 2 0 0 1-2 2h-17a2 2 0 0 1-2-2v-17a2 2 0 0 1 2-2ZM5 9h3v10H5zm1.5-4.8a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 0 0 0-3.6ZM10 9h3v1.4c.5-.9 1.5-1.7 3.1-1.7 3.2 0 3.7 2 3.7 4.8V19h-3.1v-4.9c0-1.3 0-2.8-1.7-2.8s-1.9 1.3-1.9 2.7v5H10z"
    />
  ),
};

export default function Icon({ name, size = 18 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {symbols[name]}
    </svg>
  );
}
