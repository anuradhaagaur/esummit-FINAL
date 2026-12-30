import { PAST_SPEAKERS } from "@/lib/taksh-data";

export function PastSpeakers() {
  return (
    <ul className="roll">
      {PAST_SPEAKERS.map(({ name, role, org, linkedin }) => (
        <li key={name}>
          <a href={linkedin} target="_blank" rel="noopener">
            <h3>{name}</h3>
            <span>{role}</span>
            <b>{org}</b>
          </a>
        </li>
      ))}
    </ul>
  );
}
