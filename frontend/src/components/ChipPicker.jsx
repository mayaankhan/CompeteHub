export default function ChipPicker({ options, selected, onToggle }) {
  return (
    <div className="ch-chip-picker">
      {options.map((item) => (
        <button
          type="button"
          key={item}
          className={`ch-pick ${selected.includes(item) ? "selected" : ""}`}
          onClick={() => onToggle(item)}
          aria-pressed={selected.includes(item)}
        >
          {item}
        </button>
      ))}
    </div>
  );
}
