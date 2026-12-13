# Voice Tasks 2.1.2 — development snapshot

**Not a release APK.** Android Studio build and real-device acceptance are required before merging into main.

- Stable reference: `stable-2.0-before-2.1` (original source commit 42e80d34ef3e4b90bb3194d72f60a7fd55778a7c).
- Development branch: `development/2.1`.
- Android applicationId: `com.voicetasks.two` (unchanged); versionName `2.1.2`, versionCode 4.
- Keep existing debug signing key to update the installed app; export JSON before upgrading. Do not uninstall the existing app merely to bypass a signature mismatch.
- Open the downloaded project's `android/` directory directly in Android Studio (not a new template project).

## Implementation

- Initial microphone permission and explicit recording use distinct request codes; notifications are requested sequentially.
- Local permissions panel checks microphone, notifications, exact alarms, full-screen permission, alarm notification channel, battery optimization. Vendor-specific autostart settings still require manual verification.
- Alarm journal and its UI removed; obsolete journal preferences deleted on launch, without touching scheduled alarms or tasks.
- Unconfirmed overdue alarms use a yellow indicator. Actual sound playback is checked using MediaPlayer; this does not prove the user heard it.
- Web UI and native app messages localized RU/UK/EN; English recognition locale en-IE. OS-provided dialogs use the OS language.
- Standalone parser supports relative dates, years, spoken time, one-word alarm commands, Irish expressions and public-holiday Mondays. Ambiguous spoken English half-day choices open the editor. Vague day parts remain in the task text without inventing time. Plain weekdays mean the nearest future occurrence; next weekday means the following calendar week; weekday week means one week after the nearest future occurrence.
- Offline storage keys, app ID, native alarm preferences, and JSON export/import format retained.

## Automated tests

From repository root, run `node tests/parser.test.cjs` (90 fixed-date cases). No npm dependencies needed.

## Android acceptance (required)

1. Clean install: request permissions one at a time; granting microphone must not start recording; microphone button must start recording.
2. Upgrade over 2.0 with same signing key: tasks and existing alarm state remain, export/import works offline.
3. Switch RU/UA/EN and inspect all menus, edit dialogs, alarm screen, notification and permission panel.
4. Verify exact alarms, full-screen notification and sound on unlocked/locked device, after screen off, and after reboot; inspect the task alarm status.
5. Complete/restore an armed task; it must not ring or re-arm automatically. Check race with service start and concurrent alarms.
6. Deny/revoke permissions and verify visible warnings and usable text entry; test vendor background restrictions.
7. Test a future alarm, a missed alarm, rescheduling, and several simultaneous/close alarms.
8. Test local interface, parser, JSON migration, and alarms in airplane mode.

Android SDK/Gradle/device verification was not performed in the development environment. The main branch is not changed. No other repository was modified.

Irish holiday rules: https://www.workplacerelations.ie/en/what_you_should_know/public-holidays/
Android permission documentation: https://developer.android.com/about/versions/14/changes/schedule-exact-alarms

## 2.1.2 changes

Voice recognition restored from tested 2.1 source commit `fe2e86a77d50f279331213c53c2aca9ebde2f1ec`; no 2.1.1 speech policy. English recognition locale remains en-IE. Explicit numeric hours are literal unless an AM/PM or day-part qualifier says otherwise. Colon, dot, hyphen and preposition + spaced minutes are supported. Russian/Ukrainian time preposition 'на' is consumed. Alarm-only commands get localized Alarm titles. No Android device build executed here.
