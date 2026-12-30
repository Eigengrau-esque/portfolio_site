import type { Layer } from './site';

export interface Tool {
  name: string;
  layer: Layer;
  evidence: string;
  /** Short typographic mark shown faintly on the tile. */
  glyph: string;
}

// Every entry names where it was actually used.
export const toolkit: Tool[] = [
  { name: 'Windows Server 2022', glyph: 'SRV', layer: 0, evidence: 'Domain controller SRV-DC01 in the SMB IT Infrastructure Lab.' },
  { name: 'Active Directory', glyph: 'AD', layer: 0, evidence: 'OU design, department security groups and a Disabled Users OU in the lab.' },
  { name: 'DNS', glyph: 'DNS', layer: 0, evidence: 'Runs on the lab domain controller for the corp.test domain.' },
  { name: 'Group Policy', glyph: 'GPO', layer: 0, evidence: 'One user policy for Finance and one computer policy for workstations.' },
  { name: 'PowerShell', glyph: '>_', layer: 0, evidence: 'CSV-driven onboarding and offboarding scripts with a preview mode.' },
  { name: 'File shares and NTFS permissions', glyph: 'NTFS', layer: 0, evidence: 'Department shares controlled by security groups, verified with an Access Denied case.' },
  { name: 'VirtualBox', glyph: 'VM', layer: 0, evidence: 'Hosts the lab on a laptop with 8 GB of RAM, one virtual machine at a time.' },
  { name: 'PC hardware and servicing', glyph: 'HW', layer: 0, evidence: 'TESDA Computer Systems Servicing NC II and Cisco Computer Hardware Basics.' },
  { name: 'Technical documentation', glyph: '.md', layer: 0.5, evidence: 'Architecture docs, an incident journal and engineering notes in both public repositories.' },
  { name: 'Troubleshooting', glyph: '?!', layer: 0.5, evidence: 'Seven lab incidents, and a swallowed-tap bug in iLicense traced on a real phone.' },
  { name: 'Git and GitHub', glyph: 'git', layer: 0.5, evidence: 'Both featured projects are documented in public repositories.' },
  { name: 'Figma, Canva and Photoshop', glyph: 'Aa', layer: 0.5, evidence: 'Graphic design work for Party Vault Eventures in 2026.' },
  { name: 'Unity 6 and C#', glyph: 'C#', layer: 1, evidence: 'The whole iLicense game: quest state machine, hints, input handling.' },
  { name: 'Android', glyph: 'APK', layer: 1, evidence: 'iLicense targets Android 8.0 and up; debugged with adb logcat on a device.' },
  { name: 'SQLite', glyph: 'SQL', layer: 1, evidence: 'On-device progress storage that lets iLicense work fully offline.' },
  { name: 'Firebase', glyph: '{ }', layer: 1, evidence: 'Authentication, Realtime Database sync and Hosting for the instructor dashboard.' },
  { name: 'HTML, CSS and JavaScript', glyph: '</>', layer: 1, evidence: 'Cisco Networking Academy Essentials courses, all completed in November 2026.' },
  { name: 'Blender', glyph: '3D', layer: 1, evidence: 'Used for 3D assets in iLicense.' },
];
