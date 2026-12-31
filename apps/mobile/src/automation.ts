/** Lightweight local automation preferences (stored on-device via SecureStore). */
import * as SecureStore from 'expo-secure-store';

export type DeadlineApp = 'reminders' | 'calendar' | 'ask';

const ASKED = 'auto.asked';
const REMIND = 'auto.reminders';
const DEFAULT_APP = 'auto.deadlineApp';

const get = (k: string) => {
  try { return SecureStore.getItem(k); } catch { return null; }
};
const put = (k: string, v: string) => {
  try { SecureStore.setItem(k, v); } catch { /* stays for session */ }
};

export const autoPrefs = {
  asked: () => get(ASKED) === 'yes',
  setAsked: () => put(ASKED, 'yes'),
  remindersOn: () => get(REMIND) === 'yes',
  setReminders: (on: boolean) => { put(ASKED, 'yes'); put(REMIND, on ? 'yes' : 'no'); },
  deadlineApp: (): DeadlineApp => {
    const v = get(DEFAULT_APP);
    return v === 'reminders' || v === 'calendar' ? v : 'ask';
  },
  setDeadlineApp: (app: DeadlineApp) => { put(ASKED, 'yes'); put(DEFAULT_APP, app); },
};
