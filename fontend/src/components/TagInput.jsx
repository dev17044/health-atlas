import { useState } from 'react';

export default function TagInput({ label, tags, onChange }) {
  const [text, setText] = useState('');
  const inputId = 'tag-' + label.toLowerCase().replace(/[^a-z0-9]+/g, '-');

  function addTag() {
    const value = text.trim();
    if (value && !tags.includes(value)) {
      onChange([...tags, value]);
    }
    setText('');
  }

  function handleKey(e) {
    if (e.key === 'Enter') {
      e.preventDefault();
      addTag();
    }
  }

  function removeTag(tag) {
    onChange(tags.filter(t => t !== tag));
  }

  return (
    <div className="field">
      <label htmlFor={inputId}>{label}</label>
      <div className="row">
        <input
          id={inputId}
          value={text}
          onChange={e => setText(e.target.value)}
          onKeyDown={handleKey}
          placeholder="Type and press Enter"
          style={{ flex: 1 }}
        />
        <button type="button" className="btn btn-secondary btn-sm" onClick={addTag}>Add</button>
      </div>
      <div className="tags">
        {tags.map(tag => (
          <span key={tag} className="tag">
            {tag}
            <button type="button" onClick={() => removeTag(tag)} aria-label={`Remove ${tag}`}>×</button>
          </span>
        ))}
      </div>
    </div>
  );
}
