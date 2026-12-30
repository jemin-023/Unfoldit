/** Which updates of a source reach a saved paper. Pure, so that every combination can be tested. */
import type { EventRecord, WatchRow } from '@unfoldit/store';

/** `take-quietly`: taken in without an alert. `wait`: not now, because the user paused. `leave`: not recorded, so a later choice still brings it. */
export type Reach = 'take' | 'take-quietly' | 'wait' | 'leave';
export function reach(e: Pick<EventRecord, 'event'>, watch: WatchRow | null): Reach {
  const edition = e.event.type === 'new-edition';
  if (!watch || watch.stoppedAt) return edition ? 'leave' : 'take-quietly';
  if (watch.pausedAt) return 'wait';
  if (edition) return watch.releases ? 'take' : 'leave';
  // A saved result must not stay wrong because a tick is off. Only the alert is left out.
  return watch.corrections ? 'take' : 'take-quietly';
}
