import DateTimePicker from './DateTimePicker';

export default function ReminderPicker({ reminderDate, reminderTime, onDateChange, onTimeChange, compact = false }) {
  return (
    <DateTimePicker
      date={reminderDate}
      time={reminderTime}
      onDateChange={onDateChange}
      onTimeChange={onTimeChange}
      label="Date & time"
      icon="fa-bell"
      compact={compact}
      clearTitle="Clear reminder"
    />
  );
}
