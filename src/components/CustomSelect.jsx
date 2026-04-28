import { useState, useRef, useEffect } from 'react';
import { ChevronDown, Search } from 'lucide-react';

const CustomSelect = ({ value, onChange, options, placeholder = "Select...", className = "", style = {}, searchable = false }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const ref = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (!isOpen) setQuery('');
  }, [isOpen]);

  const selectedOption = options.find(o => String(o.value) === String(value));
  const filteredOptions = searchable 
    ? options.filter(o => o.label.toLowerCase().includes(query.toLowerCase()))
    : options;

  return (
    <div ref={ref} className={className} style={{ position: 'relative', width: '100%', ...style }}>
      <div 
        className="form-input dropdown-trigger"
        style={{ 
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', 
          cursor: 'pointer', userSelect: 'none',
          padding: style.padding || '10px 14px',
          borderColor: isOpen ? 'var(--accent)' : 'var(--border)',
          boxShadow: isOpen ? '0 0 0 3px var(--accent-glow)' : 'none',
        }}
        onClick={() => setIsOpen(!isOpen)}
      >
        <span style={{ 
          color: selectedOption ? 'var(--text-primary)' : 'var(--text-muted)',
          fontSize: style.fontSize || 14
        }}>
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown 
          size={16} 
          color="var(--text-muted)" 
          style={{ transition: 'transform 0.2s', transform: isOpen ? 'rotate(180deg)' : 'none' }} 
        />
      </div>
      
      {isOpen && (
        <div style={{
          position: 'absolute', top: '100%', left: 0, right: 0, marginTop: 4,
          background: 'var(--bg-card)', border: '1px solid var(--border-hover)',
          borderRadius: 'var(--radius-md)', padding: 4, zIndex: 100,
          boxShadow: '0 12px 32px rgba(0,0,0,0.6)', 
        }}>
          {searchable && (
            <div style={{ padding: '4px', borderBottom: '1px solid var(--border)', marginBottom: '4px' }}>
              <div style={{ position: 'relative' }}>
                <Search size={14} style={{ position: 'absolute', left: 8, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  autoFocus
                  type="text"
                  placeholder="Search..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  style={{
                    width: '100%', background: 'var(--bg-primary)', border: '1px solid var(--border)',
                    borderRadius: 'var(--radius-sm)', padding: '6px 8px 6px 28px',
                    color: 'var(--text-primary)', fontSize: 13, outline: 'none'
                  }}
                  onFocus={(e) => e.target.style.borderColor = 'var(--accent)'}
                  onBlur={(e) => e.target.style.borderColor = 'var(--border)'}
                />
              </div>
            </div>
          )}
          
          <div style={{ maxHeight: 220, overflowY: 'auto' }}>
            {filteredOptions.length === 0 ? (
              <div style={{ padding: '8px 12px', fontSize: 13, color: 'var(--text-muted)', textAlign: 'center' }}>
                No results found
              </div>
            ) : (
              filteredOptions.map((opt) => {
                const isSelected = String(value) === String(opt.value);
                return (
                  <div
                    key={opt.value}
                    onClick={() => { onChange(opt.value); setIsOpen(false); }}
                    style={{
                      padding: '8px 12px', margin: '1px 0', borderRadius: 'var(--radius-sm)', 
                      cursor: 'pointer', userSelect: 'none',
                      background: isSelected ? 'rgba(108,99,255,0.15)' : 'transparent',
                      color: isSelected ? 'var(--accent-light)' : 'var(--text-secondary)',
                      fontSize: style.fontSize || 14, fontWeight: isSelected ? 600 : 400,
                      transition: 'all 0.15s ease'
                    }}
                    onMouseEnter={(e) => { 
                      if (!isSelected) {
                        e.target.style.background = 'var(--bg-card-hover)'; 
                        e.target.style.color = 'var(--text-primary)';
                      }
                    }}
                    onMouseLeave={(e) => { 
                      if (!isSelected) {
                        e.target.style.background = 'transparent'; 
                        e.target.style.color = 'var(--text-secondary)';
                      }
                    }}
                  >
                    {opt.label}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomSelect;
