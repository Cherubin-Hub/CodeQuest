export type NewsClaim = { show: boolean; error?: string };
export const NEWS_SEEN_EVENT = "cq:news-seen";

/** Dedupe Strict Mode mounts and navigation without mixing accounts or releases. */
export function createNewsSession() {
  const requests = new Map<string, Promise<NewsClaim>>();
  const displayed = new Set<string>();
  const seen = new Set<string>();
  const keyFor = (userId: string, releaseId: string) => JSON.stringify([userId, releaseId]);

  return {
    acknowledge(userId: string, releaseId: string) { seen.add(keyFor(userId, releaseId)); },
    isSeen(userId: string, releaseId: string) { return seen.has(keyFor(userId, releaseId)); },
    claim(userId: string, releaseId: string, claim: () => Promise<NewsClaim>) {
      const key = keyFor(userId, releaseId);
      const existing = requests.get(key);
      if (existing) return existing;
      const pending = Promise.resolve().then(claim).then(result => {
        if (result.error) requests.delete(key);
        return result;
      }, () => {
        requests.delete(key);
        return { show: false, error: "Could not check the latest update." };
      });
      requests.set(key, pending);
      return pending;
    },
    consume(userId: string, releaseId: string) {
      const key = keyFor(userId, releaseId);
      if (displayed.has(key)) return false;
      displayed.add(key);
      return true;
    },
  };
}

export const newsClientSession = createNewsSession();
