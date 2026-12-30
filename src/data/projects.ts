import type { Layer } from './site';

export interface Project {
  slug: string;
  title: string;
  layer: Layer;
  kind: string;
  when: string;
  summary: string; // understandable in ten seconds
  role: string;
  status: string;
  facts: { label: string; value: string }[];
  stack: string[];
  links: { label: string; href: string }[];
}

export const projects: Project[] = [
  {
    slug: 'smb-it-lab',
    title: 'SMB IT Infrastructure Lab',
    layer: 0,
    kind: 'Personal project',
    when: 'October to November 2026',
    summary:
      'A fictional 20-person company, rebuilt on one Windows Server. Accounts are created and retired from a spreadsheet by PowerShell, and every problem along the way is written up.',
    role: 'Built, scripted and documented the whole lab.',
    status: 'All eight planned phases complete. Everything runs in a virtual machine with fictional data.',
    facts: [
      { label: 'Employees', value: '20 simulated' },
      { label: 'Departments', value: '4' },
      { label: 'Group Policies', value: '2' },
      { label: 'Incident write-ups', value: '7' },
    ],
    stack: ['Windows Server 2022', 'Active Directory', 'DNS', 'Group Policy', 'PowerShell', 'VirtualBox'],
    links: [{ label: 'Source on GitHub', href: 'https://github.com/Eigengrau-esque/-smb-it-infrastructure-lab' }],
  },
  {
    slug: 'ilicense',
    title: 'iLicense',
    layer: 1,
    kind: 'University capstone, team project',
    when: '2026',
    summary:
      'An Android game that walks players through the Philippine driver\u2019s license process, from student permit to license. It keeps working with no internet and syncs to an instructor dashboard when it can.',
    role: 'Lead Developer on a three-person team.',
    status:
      'Built and piloted at SLSU Lucban. Being turned over to the university, so the game is not publicly distributed.',
    facts: [
      { label: 'Platform', value: 'Android 8.0+' },
      { label: 'Engine', value: 'Unity 6' },
      { label: 'Data', value: 'SQLite, synced to Firebase' },
      { label: 'Practical driving', value: 'Car and motorcycle' },
    ],
    stack: ['Unity 6', 'C#', 'SQLite', 'Firebase Authentication', 'Firebase Realtime Database', 'Firebase Hosting'],
    links: [
      { label: 'Showcase repository', href: 'https://github.com/Eigengrau-esque/iLicense' },
      { label: 'Trailer on YouTube', href: 'https://youtu.be/6nkJ9uId-vk' },
    ],
  },
];
