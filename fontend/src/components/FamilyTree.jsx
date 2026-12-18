const GRANDPARENTS = [
  { relation: 'paternal grandfather', label: "Father's father" },
  { relation: 'paternal grandmother', label: "Father's mother" },
  { relation: 'maternal grandfather', label: "Mother's father" },
  { relation: 'maternal grandmother', label: "Mother's mother" },
];

function Slot({ label, person, action }) {
  if (!person) {
    return (
      <div className="tree-card empty-slot">
        <span className="tree-label">{label}</span>
        <span className="small">Not linked</span>
        {action}
      </div>
    );
  }

  return (
    <div className="tree-card">
      <span className="tree-label">{label}</span>
      <strong>{person.name}</strong>
      <span className="muted small">{person.patientId}</span>
      <div className="tags" style={{ justifyContent: 'center' }}>
        {person.conditions.length === 0 && <span className="muted small">No conditions listed</span>}
        {person.conditions.map(c => <span key={c} className="tag tag-risk">{c}</span>)}
      </div>
      {action}
    </div>
  );
}

export default function FamilyTree({ linked, selfName, renderAction }) {
  const find = relation => linked.find(p => p.relation === relation);

  return (
    <div className="tree">
      <div className="tree-row four">
        {GRANDPARENTS.map(g => (
          <Slot key={g.relation} label={g.label} person={find(g.relation)} />
        ))}
      </div>

      <div className="tree-row two">
        {['father', 'mother'].map(rel => (
          <Slot
            key={rel}
            label={rel === 'father' ? 'Father' : 'Mother'}
            person={find(rel)}
            action={renderAction && renderAction(rel, find(rel))}
          />
        ))}
      </div>

      <div className="tree-row one">
        <div className="tree-card you">
          <span className="tree-label">You</span>
          <strong>{selfName}</strong>
        </div>
      </div>
    </div>
  );
}
