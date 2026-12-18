function calcRisk(relatives) {
  const found = {};

  for (const rel of relatives) {
    for (const c of rel.conditions || []) {
      const key = c.toLowerCase().trim();
      if (!key) continue;
      if (!found[key]) found[key] = [];
      found[key].push(rel.relation);
    }
  }

  const risks = [];
  for (const condition in found) {
    if (found[condition].length >= 2) {
      risks.push({ condition, relatives: found[condition] });
    }
  }
  return risks;
}

module.exports = calcRisk;
