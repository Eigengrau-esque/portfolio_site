import type { Layer } from './site';

export interface Tool {
  name: string;
  layer: Layer;
  evidence: string;
}

// Every entry names where it was actually used.
export const toolkit: Tool[] = [
  { name: 'Windows Server 2022', layer: 0, evidence: 'Domain controller SRV-DC01 in the SMB IT Infrastructure Lab.' },
  { name: 'Active Directory', layer: 0, evidence: 'OU design, department security groups and a Disabled Users OU in the lab.' },
  { name: 'DNS', layer: 0, evidence: 'Runs on the lab domain controller for the corp.test domain.' },
  { name: 'Group Policy', layer: 0, evidence: 'One user policy for Finance and one computer policy for workstations.' },
  { name: 'PowerShell', layer: 0, evidence: 'CSV-driven onboarding and offboarding scripts with a preview mode.' },
  { name: 'File shares and NTFS permissions', layer: 0, evidence: 'Department shares controlled by security groups, verified with an Access Denied case.' },
  { name: 'VirtualBox', layer: 0, evidence: 'Hosts the lab on a laptop with 8 GB of RAM, one virtual machine at a time.' },
  { name: 'PC hardware and servicing', layer: 0, evidence: 'TESDA Computer Systems Servicing NC II and Cisco Computer Hardware Basics.' },
  { name: 'Technical documentation', layer: 0.5, evidence: 'Architecture docs, an incident journal and engineering notes in both public repositories.' },
  { name: 'Troubleshooting', layer: 0.5, evidence: 'Seven lab incidents, and a swallowed-tap bug in iLicense traced on a real phone.' },
  { name: 'Git and GitHub', layer: 0.5, evidence: 'Both featured projects are documented in public repositories.' },
  { name: 'Figma, Canva and Photoshop', layer: 0.5, evidence: 'Graphic design work for Party Vault Eventures in 2026.' },
  { name: 'Unity 6 and C#', layer: 1, evidence: 'The whole iLicense game: quest state machine, hints, input handling.' },
  { name: 'Android', layer: 1, evidence: 'iLicense targets Android 8.0 and up; debugged with adb logcat on a device.' },
  { name: 'SQLite', layer: 1, evidence: 'On-device progress storage that lets iLicense work fully offline.' },
  { name: 'Firebase', layer: 1, evidence: 'Authentication, Realtime Database sync and Hosting for the instructor dashboard.' },
  { name: 'HTML, CSS and JavaScript', layer: 1, evidence: 'Cisco Networking Academy Essentials courses, all completed in November 2026.' },
  { name: 'Blender', layer: 1, evidence: 'Used for 3D assets in iLicense.' },
];
