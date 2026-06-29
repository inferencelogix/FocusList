import { REMINDER_TIME_PRESETS } from '../constants/categories';

export default function DateTimePicker({
  date,
  time,
  onDateChange,
  onTimeChange,
  label = 'Date & time',
  icon = 'fa-calendar-alt',
  compact = false,
  showPresets = true,
  clearTitle = 'Clear'
}) {
  const combinedValue = date ? `${date}T${time || '09:00'}` : '';

  const handleCombinedChange = (value) => {
    if (!value) {
      onDateChange('');
      onTimeChange('');
      return;
    }
    const [d, t] = value.split('T');
    onDateChange(d || '');
    onTimeChange(t || '09:00');
  };

  return (
    <div className={`reminder-picker ${compact ? 'reminder-picker-compact' : ''}`}>
      <div className="reminder-picker-fields">
        <div className="reminder-picker-field reminder-picker-field-full">
          <label><i className={`fas ${icon}`} /> {label}</label>
          <input
            type="datetime-local"
            value={combinedValue}
            onChange={e => handleCombinedChange(e.target.value)}
          />
        </div>
        {(date || time) && (
          <button type="button" className="reminder-picker-clear" onClick={() => { onDateChange(''); onTimeChange(''); }} title={clearTitle}>
            <i className="fas fa-times" />
          </button>
        )}
      </div>
      {showPresets && (
        <div className="reminder-presets">
          <span className="reminder-presets-label">Quick time:</span>
          {REMINDER_TIME_PRESETS.map(p => (
            <button
              key={p.value}
              type="button"
              className={`reminder-preset-btn ${time === p.value ? 'active' : ''}`}
              onClick={() => onTimeChange(p.value)}
              disabled={!date}
            >
              {p.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
