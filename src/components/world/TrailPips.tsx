import { Icon } from "@/components/ui/Icon";
import { CHEST_EVERY, nextFind, nextFindWords } from "@/lib/journey";

/** Steps to the next chest or land, as pictures: no reading needed. */
export function TrailPips({ steps }: { steps: number }) {
  const { left, find } = nextFind(steps);
  return <span className="trail-pips" role="img" aria-label={nextFindWords(steps)}>
    {Array.from({ length: CHEST_EVERY }, (_, i) => <i key={i} data-on={i < CHEST_EVERY - left} />)}
    <Icon name={find.kind === "land" ? "world" : "gift"} size={24} />
  </span>;
}
