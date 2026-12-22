import Icon from "./Icon";

// The copy uses **short phrases** to mark emphasis. Everything else stays plain text.
export function Emphasis({ children = "" }) {
  return children.split(/\*\*([^*]+)\*\*/g).map((part, index) =>
    index % 2 ? (
      <strong className="key-phrase" key={index}>
        {part}
      </strong>
    ) : (
      part
    ),
  );
}

export function Highlights({ items }) {
  return (
    <ul className="work-points" role="list">
      {items.map(([icon, text], index) => (
        <li key={text} style={{ "--row": index }}>
          <span className="point-symbol">
            <Icon name={icon} size={16} />
          </span>
          <span>
            <Emphasis>{text}</Emphasis>
          </span>
        </li>
      ))}
    </ul>
  );
}
