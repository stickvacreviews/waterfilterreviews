export const REVIEW_CATEGORIES = [
  { id: 'all', label: 'All 7 Reviews' },
  { id: 'countertop', label: 'Countertop / No-Install' },
  { id: 'under-sink', label: 'Under-Sink Plumbed' },
  { id: 'tankless', label: 'Tankless Fast-Flow' },
  { id: 'pfas-certified', label: 'NSF Certified' },
  { id: 'value', label: 'Best Value' },
];

export function filterReviews(reviews, category = 'all') {
  if (!Array.isArray(reviews)) return [];
  const normalized = String(category || 'all').trim().toLowerCase();
  if (!normalized || normalized === 'all') {
    return [...reviews].sort((a, b) => a.rank - b.rank);
  }
  return reviews
    .filter((item) => Array.isArray(item.categories) && item.categories.includes(normalized))
    .sort((a, b) => a.rank - b.rank);
}

export function getFeaturedPicks(reviews) {
  if (!Array.isArray(reviews)) return [];
  return reviews
    .filter((item) => item.featuredPick === true)
    .sort((a, b) => a.rank - b.rank);
}

export function countByCategory(reviews) {
  const counts = { all: Array.isArray(reviews) ? reviews.length : 0 };
  for (const cat of REVIEW_CATEGORIES) {
    if (cat.id === 'all') continue;
    counts[cat.id] = filterReviews(reviews, cat.id).length;
  }
  return counts;
}
