import type { Layer } from './site';

export interface Credential {
  title: string;
  issuer: string;
  date?: string;
  note?: string;
  layer: Layer;
  skills: string[];
  verify?: string; // public verification URL decoded from the certificate's own QR code
  kind: 'Recognition' | 'Certification' | 'Course completion' | 'Participation';
}

export const credentials: Credential[] = [
  {
    title: 'First Place, Research Colloquium',
    issuer: 'Southern Luzon State University, Lucban',
    date: 'October 2026',
    note: 'iLicense, presented with the capstone team',
    layer: 1,
    kind: 'Recognition',
    skills: ['Presented the iLicense research and system to a panel', 'Team of three, led by Adrian as Lead Developer'],
  },
  {
    title: 'Best Capstone Project',
    issuer: 'Southern Luzon State University, Lucban',
    note: 'iLicense, team capstone project',
    layer: 1,
    kind: 'Recognition',
    skills: ['Capstone team of three; Adrian was Lead Developer'],
  },
  {
    title: 'Computer Systems Servicing NC II',
    issuer: 'TESDA',
    date: 'July 24, 2026',
    note: 'Valid until July 23, 2031',
    layer: 0,
    kind: 'Certification',
    skills: ['Install and configure computer systems', 'Set up computer networks', 'Set up computer servers', 'Maintain and repair computer systems and networks'],
  },
  {
    title: 'Computer Hardware Basics',
    issuer: 'Cisco Networking Academy',
    date: 'November 18, 2026',
    layer: 0,
    kind: 'Course completion',
    skills: ['Build, repair or upgrade personal computers', 'Preventive maintenance', 'Laptops and mobile devices', 'General and fire safety standards'],
    verify: 'https://www.credly.com/badges/0d165cf0-781b-4806-8fa5-be38bc1cc903',
  },
  {
    title: 'JavaScript Essentials 1',
    issuer: 'Cisco Networking Academy with OpenEDG JavaScript Institute',
    date: 'November 14, 2026',
    layer: 1,
    kind: 'Course completion',
    skills: ['Core JavaScript syntax', 'Data types and flow control', 'Handling basic exceptions', 'How a program runs in a real environment'],
    verify: 'https://www.credly.com/badges/89911f17-015e-4438-bab6-e92ed3728afb',
  },
  {
    title: 'CSS Essentials',
    issuer: 'Cisco Networking Academy with JS Institute',
    date: 'November 11, 2026',
    layer: 1,
    kind: 'Course completion',
    skills: ['Selectors and the box model', 'Flexbox, Grid and media queries', 'Transitions and animation', 'Accessible contrast and sizing'],
    verify: 'https://www.credly.com/badges/5960c90b-0488-4e95-8c04-1fc5a889f282',
  },
  {
    title: 'HTML Essentials',
    issuer: 'Cisco Networking Academy with JS Institute',
    date: 'November 10, 2026',
    layer: 1,
    kind: 'Course completion',
    skills: ['Semantic, well-formed HTML', 'Forms and validation', 'Accessible web pages', 'How HTML relates to CSS and JavaScript'],
    verify: 'https://www.credly.com/badges/2ba0f7d8-ae46-46f1-8b1f-85f1233604a0',
  },
  {
    title: 'AI Ready ASEAN',
    issuer: 'ASEAN Foundation, with support from Google.org',
    date: 'August 5, 2026',
    note: '12 hours of AI literacy modules',
    layer: 0.5,
    kind: 'Course completion',
    skills: ['Generative AI fundamentals', 'Responsible and ethical AI use', 'Data privacy and AI safety'],
  },
  {
    title: 'PRESS START: Game Development in Region 8',
    issuer: 'DICT Regional Office VIII, ICT Industry Development Bureau',
    date: 'August 17, 2026',
    note: 'Webinar on being a hobbyist game developer',
    layer: 1,
    kind: 'Participation',
    skills: ['Game development in the modern era'],
  },
];

export const experience = [
  {
    role: 'Lead Developer',
    org: 'iLicense capstone, Southern Luzon State University',
    when: '2026',
    detail: 'Led development of a three-person capstone team. Academic work.',
  },
  {
    role: 'Graphic Designer',
    org: 'Party Vault Eventures',
    when: 'January to July 2026',
    detail: 'Remote contract, completed. Social media and publication graphics for client events.',
  },
  {
    role: 'Volunteer Instructor',
    org: 'Microsoft Office skills training, community outreach',
    when: '2026',
    detail: 'Helped participants learn Word, PowerPoint and Excel.',
  },
  {
    role: 'Assistant Secretary',
    org: 'Integrated Students of Information Technology, SLSU',
    when: '2024 to 2025',
    detail: 'Kept meeting records and correspondence, and helped coordinate events.',
  },
  {
    role: 'Script Writer and Social Media Manager',
    org: 'Podcast Cola',
    when: '2022 to 2025',
    detail: 'Wrote scripts, then edited and published podcast clips and thumbnails.',
  },
];
