import Link from "next/link";
import { initials } from "../lib/ui";

type Props = {
  href: string;
  name: string;
  meta: string;
  tag: string;
  tagClass: string;
  score: number;
};

/** One candidate in a list: avatar, name, job and region, stage tag, and a score ring (0 to 5). */
export function PersonRow({ href, name, meta, tag, tagClass, score }: Props) {
  const pct = Math.min(5, Math.max(0, score)) * 20;
  return (
    <Link className="person" href={href}>
      <span className="av">{initials(name)}</span>
      <span className="grow">
        <strong>{name}</strong>
        <br />
        <span className="m">{meta}</span>
        <br />
        <span className={`tag ${tagClass}`}>{tag}</span>
      </span>
      <span className="ring" style={{ ["--p" as string]: pct }} aria-label={`${score}/5`}>
        <b>{score > 0 ? score : "–"}</b>
      </span>
    </Link>
  );
}
