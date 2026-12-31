// Single source of truth for contact details and site-wide copy.
export const site = {
  name: 'Adrian Almacen',
  role: 'Full-stack developer, mobile and web',
  location: 'Lucban, Quezon, Philippines',
  email: 'adrianalmacen1@gmail.com',
  github: 'https://github.com/Eigengrau-esque',
  linkedin: 'https://www.linkedin.com/in/adrian-almacen/',
  resume: 'docs/Adrian_Almacen_Resume.pdf',
  title: 'Adrian Almacen | Full-stack developer, mobile and web',
  description:
    'Adrian Almacen builds and documents small-business IT infrastructure and offline-first software. Windows Server, Active Directory, PowerShell, Unity and Firebase projects with real evidence.',
  intro:
    'I build mobile and web applications, with networking and server skills underneath. Explore the network to see what connects to what.',
};

// Where this person works on the infrastructure <-> software axis.
// 0 = infrastructure, 0.5 = both, 1 = software.
export type Layer = 0 | 0.5 | 1;
