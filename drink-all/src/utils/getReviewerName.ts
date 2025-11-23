export default function getReviewerName(rv: any): string {
  if (!rv) return '';

  // If the review was posted anonymously, return the anonymous label
  if (rv.anonymous) return 'Anonymous User';

  // First, if the review object itself contains a display name or reviewerName, prefer it
  const topLevelNameCandidates = [
    rv.reviewerName,
    rv.reviewer_name,
    rv.reviewerFullName,
    rv.reviewerDisplayName,
    rv.name,
    rv.displayName,
    rv.authorName,
    rv.author,
  ];
  for (const cand of topLevelNameCandidates) {
    if (typeof cand === 'string' && cand.trim()) return cand.trim();
  }

  // Check any likely nested user object: userId, user, reviewer, author
  let uid: any = rv.userId ?? rv.user ?? rv.reviewer ?? rv.author ?? null;

  // If uid is a string (an ID), try other top-level name fields again and bail out
  if (typeof uid === 'string') {
    // sometimes the name is in rv.userName or rv.userDisplayName
    const fallbacks = [rv.userName, rv.userDisplayName, rv.reviewerName, rv.name, rv.displayName];
    for (const f of fallbacks) if (typeof f === 'string' && f.trim()) return f.trim();
    return '';
  }

  if (!uid || typeof uid !== 'object') return '';

  // Preferred explicit first/last name fields
  const first = uid.firstname || uid.firstName || uid.givenName || uid.fname || uid.first;
  const last = uid.lastname || uid.lastName || uid.familyName || uid.lname || uid.last;
  if (first || last) return [first, last].filter(Boolean).join(' ');

  // Common display name fields
  const nameFields = ['name', 'displayName', 'fullName', 'username', 'email', 'display_name', 'full_name'];
  for (const f of nameFields) {
    if (typeof uid[f] === 'string' && uid[f].trim()) return uid[f].trim();
  }

  // As a last resort, pick the longest string property on the user object
  try {
    let best = '';
    for (const k of Object.keys(uid)) {
      const v = uid[k];
      if (typeof v === 'string' && v.length > best.length) best = v;
    }
    if (best) return best;
  } catch {}

  return '';
}
