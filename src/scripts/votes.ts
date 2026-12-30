// A launch's live vote count, from construct.computer (`count` on a timeline entry's `launch`), asked for at most once
// a minute however many places show it.
const COUNTS = 'https://construct.computer/_site/launch/';
const FRESH_MS = 60_000;

const asked = new Map<string, { at: number; votes: Promise<number | null> }>();

/** The votes now, or null when there are none to show. */
export function votesFor(id: string): Promise<number | null> {
  const last = asked.get(id);
  if (last && Date.now() - last.at < FRESH_MS) return last.votes;
  const votes = (async () => {
    try {
      const response = await fetch(COUNTS + encodeURIComponent(id));
      if (!response.ok) return null;
      const count: unknown = Reflect.get(Object(await response.json()), 'votes');
      return typeof count === 'number' && count > 0 ? count : null;
    } catch {
      return null;
    }
  })();
  asked.set(id, { at: Date.now(), votes });
  return votes;
}
