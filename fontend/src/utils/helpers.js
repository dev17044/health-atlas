export function homeFor(role) {
  return '/' + role;
}

export function formatDate(date) {
  return new Date(date).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric',
  });
}

export function mergeTimeline(visits, reports) {
  const v = visits.map(item => ({ ...item, type: 'visit' }));
  const r = reports.map(item => ({ ...item, type: 'report' }));
  return [...v, ...r].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}
