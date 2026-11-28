const STATUS_TONE_MAP = {
  Available: 'success',
  Active: 'success',
  Confirmed: 'info',
  Completed: 'success',
  Pending: 'orange',
  Busy: 'warning',
  'On Leave': 'warning',
  Cancelled: 'danger',
  Inactive: 'neutral',
  Present: 'success',
  Absent: 'danger',
  'Half Day': 'orange',
  Leave: 'warning',
  Late: 'orange',
};

export default function StatusBadge({ status }) {
  const tone = STATUS_TONE_MAP[status] || 'neutral';
  return (
    <span className={`status-badge ${tone}`}>
      <span className="status-dot" />
      <span>{status}</span>
    </span>
  );
}
