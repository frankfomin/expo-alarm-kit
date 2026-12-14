import ExpoAlarmKitModule, {
  AlarmCapacity,
  AuthorizationStatus,
  LaunchPayload,
} from './ExpoAlarmKitModule';

export { AlarmCapacity, AuthorizationStatus, LaunchPayload };

/**
 * Configure the module with an App Group identifier.
 * This MUST be called before any other methods to enable shared storage
 * between your app and the alarm dismiss intent.
 * 
 * @param appGroupIdentifier - The App Group identifier (e.g., "group.com.yourapp.alarms")
 * @returns True if configuration succeeded.
 * 
 * @example
 * ```typescript
 * import { configure } from 'expo-alarm-kit';
 * 
 * // Call this early in your app initialization
 * const success = configure('group.com.yourcompany.yourapp');
 * if (!success) {
 *   console.error('Failed to configure ExpoAlarmKit');
 * }
 * ```
 */
export function configure(appGroupIdentifier: string): boolean {
  return ExpoAlarmKitModule.configure(appGroupIdentifier);
}

/**
 * Read the current authorization status without prompting the user.
 * Use this to check whether alarms are allowed; use `requestAuthorization`
 * only where showing the system prompt is intended.
 * @returns The current authorization status.
 */
export function getAuthorizationStatus(): AuthorizationStatus {
  return ExpoAlarmKitModule.getAuthorizationStatus();
}

/**
 * Request authorization to schedule alarms.
 * On first call, this will prompt the user for permission.
 * @returns The current authorization status.
 */
export async function requestAuthorization(): Promise<AuthorizationStatus> {
  return ExpoAlarmKitModule.requestAuthorization();
}

/**
 * Generate a valid UUID string for use as an alarm ID.
 * Call this before scheduling an alarm to get a unique identifier.
 * @returns A new UUID string.
 */
export function generateUUID(): string {
  return ExpoAlarmKitModule.generateUUID();
}

export interface ScheduleAlarmOptions {
  /** Unique identifier for the alarm */
  id: string;
  /** Unix timestamp in seconds for when the alarm should fire. Provide either this or date. */
  epochSeconds?: number;
  /** JavaScript Date object for when the alarm should fire. Provide either this or epochSeconds. */
  date?: Date;
  /** Title displayed for the alarm */
  title: string;
  /** Optional custom sound name (must exist in app bundle) */
  soundName?: string;
  /** Whether to launch the app when the alarm stop button is pressed. Defaults to false. */
  launchAppOnDismiss?: boolean;
  /** Whether to run a custom snooze intent when the snooze button is pressed. Defaults to false. */
  doSnoozeIntent?: boolean;
  /** Whether to launch the app when the custom snooze intent runs. Defaults to false. */
  launchAppOnSnooze?: boolean;
  /** Optional payload string returned by getLaunchPayload when dismissed. Defaults to null. */
  dismissPayload?: string;
  /** Optional payload string returned by getLaunchPayload when snoozed. Defaults to null. */
  snoozePayload?: string;
  /** Custom label for the stop button (default: 'Stop') */
  stopButtonLabel?: string;
  /** Custom label for the snooze button (default: 'Snooze') */
  snoozeButtonLabel?: string;
  /** Hex color for the stop button text (default: '#FFFFFF') */
  stopButtonColor?: string;
  /** Hex color for the snooze button text (default: '#FFFFFF') */
  snoozeButtonColor?: string;
  /** Hex color for the overall alarm tint (default: '#0000FF') */
  tintColor?: string;
  /** Snooze duration in seconds (default: 540 = 9 minutes) */
  snoozeDuration?: number;
  /**
   * When set, dismissing the alarm without opening the app will automatically reschedule it
   * this many seconds later. The next alarm uses the same title, sound, and button config.
   * Dismissing the rescheduled alarm also reschedules — this repeats indefinitely until the
   * alarm is cancelled via cancelAlarm() or the user opens the app and stops it from JS.
   */
  rescheduleDelaySeconds?: number;
  /**
   * A ladder of one-time backstop alarms, armed alongside this one at each of
   * these offsets (seconds) past its fire time. The ladder is cancelled only
   * when a dismissal successfully arms the next alarm in the chain.
   *
   * This exists because the dismiss-time reschedule runs in a background App
   * Intent that AlarmKit can refuse — most reliably while the device sits on
   * the lock screen with the passcode prompt up — and because a volume button,
   * the side button or the Ring/Silent switch quiet an alarm without
   * dismissing it at all. Each rung survives one such silence, so the ladder's
   * length is how long the alarm holds out. Requires rescheduleDelaySeconds;
   * ignored without it.
   */
  backstopOffsetsSeconds?: number[];
}

/**
 * Schedule a one-time alarm.
 * @param options - Alarm configuration options. Provide either epochSeconds or date.
 * @returns True if the alarm was scheduled successfully.
 */
export async function scheduleAlarm(options: ScheduleAlarmOptions): Promise<boolean> {
  // Convert Date to epochSeconds if provided
  let epochSeconds: number;
  
  if (options.date !== undefined && options.epochSeconds !== undefined) {
    throw new Error('Provide either epochSeconds or date, not both');
  }
  
  if (options.date !== undefined) {
    epochSeconds = Math.floor(options.date.getTime() / 1000);
  } else if (options.epochSeconds !== undefined) {
    epochSeconds = options.epochSeconds;
  } else {
    throw new Error('Must provide either epochSeconds or date');
  }
  
  // Pass to native module with epochSeconds
  return ExpoAlarmKitModule.scheduleAlarm({
    ...options,
    epochSeconds,
  });
}

export interface ScheduleRepeatingAlarmOptions {
  /** Unique identifier for the alarm */
  id: string;
  /** Hour (0-23) for the alarm */
  hour: number;
  /** Minute (0-59) for the alarm */
  minute: number;
  /** Array of weekday numbers: 1=Sunday, 2=Monday, 3=Tuesday, 4=Wednesday, 5=Thursday, 6=Friday, 7=Saturday */
  weekdays: number[];
  /** Title displayed for the alarm */
  title: string;
  /** Optional custom sound name (must exist in app bundle) */
  soundName?: string;
  /** Whether to launch the app when the alarm stop button is pressed. Defaults to false. */
  launchAppOnDismiss?: boolean;
  /** Whether to run a custom snooze intent when the snooze button is pressed. Defaults to false. */
  doSnoozeIntent?: boolean;
  /** Whether to launch the app when the custom snooze intent runs. Defaults to false. */
  launchAppOnSnooze?: boolean;
  /** Optional payload string returned by getLaunchPayload when dismissed. Defaults to null. */
  dismissPayload?: string;
  /** Optional payload string returned by getLaunchPayload when snoozed. Defaults to null. */
  snoozePayload?: string;
  /** Custom label for the stop button (default: 'Stop') */
  stopButtonLabel?: string;
  /** Custom label for the snooze button (default: 'Snooze') */
  snoozeButtonLabel?: string;
  /** Hex color for the stop button text (default: '#FFFFFF') */
  stopButtonColor?: string;
  /** Hex color for the snooze button text (default: '#FFFFFF') */
  snoozeButtonColor?: string;
  /** Hex color for the overall alarm tint (default: '#0000FF') */
  tintColor?: string;
  /** Snooze duration in seconds (default: 540 = 9 minutes) */
  snoozeDuration?: number;
  /**
   * When set, dismissing the alarm without opening the app reschedules a one-time alarm
   * this many seconds later. Repeats indefinitely until the user opens the app and cancels.
   * This is the "keep bugging them until they complete the challenge" mechanism.
   */
  rescheduleDelaySeconds?: number;
  /**
   * A ladder of one-time backstop alarms, armed alongside this one at each of
   * these offsets (seconds) past its fire time. The ladder is cancelled only
   * when a dismissal successfully arms the next alarm in the chain.
   *
   * This exists because the dismiss-time reschedule runs in a background App
   * Intent that AlarmKit can refuse — most reliably while the device sits on
   * the lock screen with the passcode prompt up — and because a volume button,
   * the side button or the Ring/Silent switch quiet an alarm without
   * dismissing it at all. Each rung survives one such silence, so the ladder's
   * length is how long the alarm holds out. Requires rescheduleDelaySeconds;
   * ignored without it.
   */
  backstopOffsetsSeconds?: number[];
}

/**
 * Schedule a weekly repeating alarm.
 * @param options - Alarm configuration options.
 * @returns True if the alarm was scheduled successfully.
 */
export async function scheduleRepeatingAlarm(options: ScheduleRepeatingAlarmOptions): Promise<boolean> {
  return ExpoAlarmKitModule.scheduleRepeatingAlarm(options);
}

export interface ScheduleTimerOptions {
  /** Unique identifier for the timer alarm */
  id: string;
  /** Duration in seconds (minimum 60 seconds) */
  duration: number;
  /** Title displayed for the alarm when it fires */
  title: string;
  /** Optional custom sound name (must exist in app bundle) */
  soundName?: string;
  /** Hex color for the overall alarm tint (default: '#0000FF') */
  tintColor?: string;
  /** Custom label for the pause button (default: 'Pause') */
  pauseButtonLabel?: string;
  /** Hex color for the pause button text (default: '#0000FF') */
  pauseButtonColor?: string;
  /** Custom label for the resume button (default: 'Resume') */
  resumeButtonLabel?: string;
  /** Hex color for the resume button text (default: '#0000FF') */
  resumeButtonColor?: string;
  /** Whether to launch the app when the alarm stop button is pressed. Defaults to false. */
  launchAppOnDismiss?: boolean;
  /** Optional payload string returned by getLaunchPayload when dismissed. Defaults to null. */
  dismissPayload?: string;
}

/**
 * Schedule a timer-based alarm.
 * @param options - Timer alarm configuration options. Duration must be at least 60 seconds.
 * @returns True if the alarm was scheduled successfully.
 */
export async function scheduleTimerAlarm(options: ScheduleTimerOptions): Promise<boolean> {
  if (options.duration < 60) {
    throw new Error('Timer duration must be at least 60 seconds');
  }
  return ExpoAlarmKitModule.scheduleTimerAlarm(options);
}

/**
 * Cancel a scheduled alarm.
 * This removes the alarm from both AlarmKit and App Group storage.
 * @param id - The alarm ID to cancel.
 * @returns True if the alarm was cancelled successfully.
 */
export async function cancelAlarm(id: string): Promise<boolean> {
  return ExpoAlarmKitModule.cancelAlarm(id);
}

/**
 * Get all currently scheduled alarm IDs.
 * @returns Array of alarm IDs.
 */
export function getAllAlarms(): string[] {
  return ExpoAlarmKitModule.getAllAlarms();
}

/**
 * Every stored alarm paired with its scheduled fire time.
 *
 * `fireEpoch` is a Unix timestamp in seconds. A value in the past means the
 * alarm has already gone off — useful when the user never touched it, since no
 * dismiss intent runs in that case and no reschedule mapping is written.
 *
 * Sentinels: -2 is a timer, -1 a repeating alarm scheduled by a build that
 * predates real fire times being stored.
 */
export function getAlarmFireTimes(): AlarmFireTime[] {
  return ExpoAlarmKitModule.getAlarmFireTimes();
}

/**
 * Live alarm states, read from AlarmKit rather than our own App Group cache.
 *
 * `"alerting"` means the alarm is ringing right now — the only signal that
 * requires no inference about schedules or elapsed time.
 */
export async function getAlarmStates(): Promise<AlarmStateEntry[]> {
  return ExpoAlarmKitModule.getAlarmStates();
}

export function clearAllAlarms(): void {
  ExpoAlarmKitModule.clearAllAlarms();
}

/**
 * Remove an alarm from App Group storage.
 * Note: This does NOT cancel the native alarm. Use cancelAlarm() to fully cancel an alarm.
 * @param id - The alarm ID to remove from storage.
 */
export function removeAlarm(id: string): void {
  ExpoAlarmKitModule.removeAlarm(id);
}

/**
 * Get the launch payload if the app was opened from an alarm dismiss/snooze intent.
 * The payload contains the alarmId and payload string (or null if not provided).
 * Note: The payload is cleared after retrieval, so subsequent calls will return null.
 * @returns The launch payload or null if not launched from an alarm.
 */
export function getLaunchPayload(): LaunchPayload | null {
  return ExpoAlarmKitModule.getLaunchPayload();
}

export type AlarmState =
  | 'scheduled'
  | 'countdown'
  | 'paused'
  | 'alerting'
  | 'unknown';

export interface AlarmFireTime {
  id: string;
  /** Unix timestamp in seconds; -1 and -2 are sentinels (see getAlarmFireTimes). */
  fireEpoch: number;
}

export interface AlarmStateEntry {
  id: string;
  state: AlarmState;
}

export interface RescheduledAlarm {
  /** The alarm ID that was dismissed */
  originalAlarmId: string;
  /** The new alarm ID that was scheduled in the background */
  newAlarmId: string;
}

/**
 * Returns alarms that were rescheduled in the background while the app was closed.
 * Call this on app launch to update your local alarm state with the new IDs.
 * Always follow up with clearPendingRescheduledAlarms() after consuming the list.
 *
 * @example
 * ```typescript
 * const rescheduled = getPendingRescheduledAlarms();
 * for (const { originalAlarmId, newAlarmId } of rescheduled) {
 *   myAlarmStore.replaceId(originalAlarmId, newAlarmId);
 * }
 * clearPendingRescheduledAlarms();
 * ```
 */
export function getPendingRescheduledAlarms(): RescheduledAlarm[] {
  return ExpoAlarmKitModule.getPendingRescheduledAlarms();
}

/**
 * Clear pending rescheduled alarm mappings after consuming them.
 * Call this immediately after getPendingRescheduledAlarms().
 */
export function clearPendingRescheduledAlarms(): void {
  ExpoAlarmKitModule.clearPendingRescheduledAlarms();
}

/**
 * The backstop alarms currently armed (see `backstopOffsetsSeconds`).
 *
 * These are deliberately not alarms your app scheduled by id, so anything that
 * cancels alarms it does not recognise — an orphan sweep, a "stop everything"
 * button — must spare these or it will tear down the safety net.
 */
export function getBackstopAlarmIds(): string[] {
  return ExpoAlarmKitModule.getBackstopAlarmIds();
}

/**
 * Development aid: AlarmKit's per-app alarm cap is undocumented. Arms
 * throwaway one-time alarms a year out until AlarmKit refuses one or `limit`
 * is reached, cancels every one of them, and reports how many it got and
 * AlarmKit's refusal, if any.
 */
export async function measureAlarmCapacity(limit: number = 500): Promise<AlarmCapacity> {
  return ExpoAlarmKitModule.measureAlarmCapacity(limit);
}

// Default export object for namespace-style usage
const ExpoAlarmKit = {
  configure,
  getAuthorizationStatus,
  requestAuthorization,
  generateUUID,
  scheduleAlarm,
  scheduleRepeatingAlarm,
  scheduleTimerAlarm,
  cancelAlarm,
  getAllAlarms,
  clearAllAlarms,
  removeAlarm,
  getLaunchPayload,
  getAlarmFireTimes,
  getAlarmStates,
  getPendingRescheduledAlarms,
  clearPendingRescheduledAlarms,
  getBackstopAlarmIds,
  measureAlarmCapacity,
};

export default ExpoAlarmKit;
