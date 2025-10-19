// Dynamically load Google Fonts for the provided families
// Example families: ['Inter', 'Montserrat', 'Playfair Display']
// We request common weights (400,600,700) and use display=swap

function encodeFamily(name: string): string {
  // Replace spaces with + for Google Fonts
  return (name || '').trim().replace(/\s+/g, '+');
}

export default function loadGoogleFonts(families: string[]): void {
  if (!Array.isArray(families) || families.length === 0) return;
  const unique = Array.from(new Set(families.filter(Boolean)));
  if (unique.length === 0) return;

  const query = unique
    .map((f) => `family=${encodeFamily(f)}:wght@400;600;700`)
    .join('&');
  const href = `https://fonts.googleapis.com/css2?${query}&display=swap`;

  const LINK_ID = 'gf-link-featured';
  let link = document.getElementById(LINK_ID) as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement('link');
    link.id = LINK_ID;
    link.rel = 'stylesheet';
    document.head.appendChild(link);
  }
  if (link.href !== href) {
    link.href = href;
  }
}
