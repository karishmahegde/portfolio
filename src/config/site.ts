/**
 * Site-wide values shared by the navbar, footer and pages.
 */

export const SITE_NAME = 'Karishma Hegde';

export interface NavLink {
  label: string;
  /** The id of the section on the (single) page. */
  id: string;
}

/** Sections in navbar and page order (style guide: Components → Navbar). */
export const NAV_LINKS: NavLink[] = [
  { label: 'Home', id: 'home' },
  { label: 'About', id: 'about' },
  { label: 'Work', id: 'work' },
  { label: 'Skills', id: 'skills' },
  { label: 'Research & Open Source', id: 'research' },
  { label: 'Recognition', id: 'recognition' },
];

/**
 * Resume: a direct-download link to the PDF on Google Drive.
 * The PDF itself is never stored in this repo.
 */
export const RESUME_URL =
  'https://drive.google.com/uc?export=download&id=1306-8vu2e6YewoKmB2hTOuJtaCNfmCpO';
