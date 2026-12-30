// Not shown on the site right now (section removed Dec 31). Kept for a possible case-study page.
import type { Layer } from './site';

// Entries are condensed from the public incident journal (SMB lab) and engineering notes (iLicense).
export interface Break {
  id: string;
  title: string;
  where: string;
  layer: Layer;
  practice?: boolean;
  symptom: string;
  cause: string;
  fix: string;
  code?: string;
  lesson: string;
  source: string;
}

const lab = 'SMB IT Infrastructure Lab';
const il = 'iLicense';
const labSrc = 'https://github.com/Eigengrau-esque/-smb-it-infrastructure-lab/blob/main/documentation/incident-journal/incidents.md';
const ilSrc = 'https://github.com/Eigengrau-esque/iLicense/blob/main/docs/ENGINEERING_NOTES.md';

export const breaks: Break[] = [
  {
    id: 'paste', title: 'Paste did nothing', where: lab, layer: 0,
    symptom: 'Text copied on the Windows 11 host would not paste into the Windows Server VM.',
    cause: 'VirtualBox Guest Additions were not installed, so the shared clipboard had nothing to connect to.',
    fix: 'Enabled Shared Clipboard, mounted the Guest Additions image, ran the installer as Administrator inside the VM, restarted, and set the clipboard to bidirectional.',
    lesson: 'Install Guest Additions right after creating a VM. Long scripts are impractical to type by hand.', source: labSrc,
  },
  {
    id: 'file', title: 'A script that was never a file', where: lab, layer: 0,
    symptom: 'Running C:\\Lab\\New-EmployeeOnboarding.ps1 returned \u201Cnot recognized as the name of a cmdlet, function, script file, or operable program.\u201D',
    cause: 'The script had been pasted into the PowerShell window. It ran once but was never saved, so the path in the error pointed at nothing.',
    fix: 'Listed the folder, confirmed the file was missing, then saved the script from Notepad.',
    code: 'Get-ChildItem C:\\Lab',
    lesson: 'Pasting code into a console is not the same as saving it. When PowerShell says a file is not recognized, check that the file exists first.', source: labSrc,
  },
  {
    id: 'date', title: 'A date one day behind', where: lab, layer: 0,
    symptom: 'The offboarding script stamped each account\u2019s description with the previous day\u2019s date.',
    cause: 'The server\u2019s clock was set to a US time zone, while the lab runs in the Philippines (UTC+8).',
    fix: 'Changed the VM\u2019s time zone to match local time.',
    code: 'Set-TimeZone -Id "Singapore Standard Time"',
    lesson: 'Check the time zone when building a server. Dates in audit records depend on it, even though Kerberos itself works on UTC.', source: labSrc,
  },
  {
    id: 'denied', title: 'Access Denied on Finance', where: lab, layer: 0, practice: true,
    symptom: 'A Finance user reports that the Finance share worked yesterday and now says Access Denied.',
    cause: 'The user had been removed from the GG_Dept_Finance group. The folder only allows that group. The removal was done on purpose, to practice the diagnosis.',
    fix: 'Checked group membership first, found the group missing, and added the user back.',
    code: 'Add-ADGroupMember -Identity "GG_Dept_Finance" -Members csantos',
    lesson: 'For Access Denied tickets, check group membership first, then the folder permissions. A real user would also need to sign out and back in. That was not tested, because the lab has no joined client yet.', source: labSrc,
  },
  {
    id: 'preview', title: 'Preview by default', where: lab, layer: 0, practice: true,
    symptom: 'Creating one account for a new hire would have meant editing the onboarding script, and the dry-run switch was a line in the file that was easy to flip by mistake.',
    cause: 'The script always read the full company CSV, and live mode was a hand-edited setting.',
    fix: 'Added a -CsvPath option to choose the file, and made real changes require an explicit -Live switch. Running it twice reports \u201Calready exists\u201D and creates nothing.',
    lesson: 'Safe defaults matter in scripts. A script that can run twice without harm is much easier to trust.', source: labSrc,
  },
  {
    id: 'taps', title: 'Taps that never arrived', where: il, layer: 1,
    symptom: 'Some buttons in the LTO scenes ignored taps. Other buttons on the same panel worked.',
    cause: 'A dialogue canvas faded out with alpha and Interactable off, but Blocks Raycasts was still on. An invisible object absorbed every click inside its bounds. Checking each button\u2019s parents found nothing; a temporary script that logged every object under each click found it.',
    fix: 'Turned off Blocks Raycasts on that CanvasGroup, and later Raycast Target on its background image. The probe script was removed after use.',
    lesson: 'A blocker does not have to be a parent. Ground-truth diagnostics beat further guessing.', source: ilSrc,
  },
  {
    id: 'hints', title: 'Hints that waited for Settings', where: il, layer: 1,
    symptom: 'Hints often did not appear until the player opened and closed Settings.',
    cause: 'A script execution-order race. The hint manager built its UI in Start(). Another script could call it first from its own Start(), get a correct result, and then have the manager\u2019s later Start() hide it again.',
    fix: 'Moved all setup into Awake(), which Unity completes for every object before any Start() runs.',
    lesson: 'Do UI and singleton setup in Awake(). Search for duplicate component instances whenever a singleton behaves oddly.', source: ilSrc,
  },
  {
    id: 'leak', title: 'Progress that leaked between accounts', where: il, layer: 1,
    symptom: 'After finishing the game, a new account showed the old account\u2019s progress.',
    cause: 'Loading a player\u2019s record only overwrote fields that had saved values, so everything else kept the previous account\u2019s in-memory data. Static variables and shared PlayerPrefs keys leaked the same way.',
    fix: 'Binding a record now resets all in-memory fields first, and the leaking static fields became real persisted profile fields.',
    lesson: 'When migrating a static field, search for every reference, not only the obvious one.', source: ilSrc,
  },
  {
    id: 'revert', title: 'An elegant idea, reverted', where: il, layer: 1,
    symptom: 'Overlapping panels needed to stack correctly, so the modal state became a counter instead of a boolean.',
    cause: 'Some older call sites opened a modal without a matching close. The counter drifted upward and left the game stuck in a locked state.',
    fix: 'Reverted to a simple boolean and fixed the one real race with a narrow change.',
    lesson: 'A more elegant design is not safe until every call site has been audited. Knowing when to revert is part of the job.', source: ilSrc,
  },
  {
    id: 'build', title: 'A build that never reached the phone', where: il, layer: 1,
    symptom: 'Several \u201Cregressions\u201D appeared in one session, including buttons that had already been fixed.',
    cause: 'The build\u2019s run device was not set, so builds succeeded but never installed on the test phone. It was not a code problem.',
    fix: 'Set the run device and rebuilt.',
    lesson: 'Before assuming new code broke something, confirm the build under test is the build you just made.', source: ilSrc,
  },
];
