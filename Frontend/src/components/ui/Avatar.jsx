const initials = (name) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

const Avatar = ({ name, className = "size-9" }) => (
  <span
    aria-hidden="true"
    className={`grid shrink-0 place-items-center rounded-lg bg-ink/7 text-xs font-bold text-ink/70 ${className}`}
  >
    {initials(name)}
  </span>
);

export default Avatar;
