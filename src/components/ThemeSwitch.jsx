import { useTheme } from "../theme";

function SeasonIcon({ blossom }) {
  return (
    <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="currentColor">
      {blossom ? (
        <>
          {[0, 72, 144, 216, 288].map((angle) => (
            <path
              key={angle}
              transform={"rotate(" + angle + " 12 12)"}
              d="M12 10.7C7.6 8.1 7.4 3 10.4 1L12 2.7 13.6 1C16.6 3 16.4 8.1 12 10.7Z"
            />
          ))}
          <circle cx="12" cy="12" r="1.3" />
        </>
      ) : (
        <path
          d="M20.9 13.9A9.1 9.1 0 0 1 10.1 3.1a9 9 0 1 0 10.8 10.8Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
}

export default function ThemeSwitch({ compact = false }) {
  const { sakura, switchTheme } = useTheme();
  const label = "Switch to " + (sakura ? "Obsidian" : "Sakura");
  const toggle = (
    <button
      type="button"
      className="season-toggle"
      title={label}
      aria-label={label}
      onClick={switchTheme}
    >
      <SeasonIcon blossom={!sakura} />
    </button>
  );
  if (compact) return toggle;
  return (
    <>
      <div className="season-switch" role="group" aria-label="Color theme">
        {["Obsidian", "Sakura"].map((name) => {
          const blossom = name === "Sakura";
          const active = blossom === sakura;
          return (
            <button
              key={name}
              type="button"
              aria-pressed={active}
              onClick={active ? undefined : switchTheme}
            >
              <SeasonIcon blossom={blossom} />
              {name}
            </button>
          );
        })}
      </div>
      {toggle}
    </>
  );
}
