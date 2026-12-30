// Single source of truth for contact details and site-wide copy.
export const site = {
  name: 'Adrian Almacen',
  role: 'IT infrastructure and software',
  location: 'Lucban, Quezon, Philippines',
  email: 'adrianalmacen1@gmail.com',
  github: 'https://github.com/Eigengrau-esque',
  linkedin: 'https://www.linkedin.com/in/adrian-almacen/',
  resume: 'docs/Adrian_Almacen_Resume.pdf',
  title: 'Adrian Almacen | IT infrastructure and software',
  description:
    'Adrian Almacen builds and documents small-business IT infrastructure and offline-first software. Windows Server, Active Directory, PowerShell, Unity and Firebase projects with real evidence.',
  intro:
    'A small-business server lab driven by PowerShell. An offline-first Android learning game with an instructor dashboard. Different tools, same habit: write down what broke, why, and how it was fixed.',
};

// Where this person works on the infrastructure <-> software axis.
// 0 = infrastructure, 0.5 = both, 1 = software.
export type Layer = 0 | 0.5 | 1;
