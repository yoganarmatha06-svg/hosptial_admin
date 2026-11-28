import { Eye, Inbox, Pencil, Trash2 } from 'lucide-react';

export default function DataTable({
  columns,
  data,
  rowKey = 'id',
  onView,
  onEdit,
  onDelete,
  emptyTitle = 'No records found',
  emptyMessage = 'Try adjusting your search or filter criteria.',
  minWidth = '760px',
  viewIcon: ViewIcon = Eye,
  viewTitle = 'View Details',
}) {
  const hasActions = Boolean(onView || onEdit || onDelete);

  if (!data || data.length === 0) {
    return (
      <div className="data-table-card">
        <div className="table-empty-state">
          <div className="table-empty-icon">
            <Inbox size={22} />
          </div>
          <div>
            <div style={{ fontWeight: 600, color: 'var(--text)', marginBottom: 4 }}>
              {emptyTitle}
            </div>
            <div style={{ fontSize: 13 }}>{emptyMessage}</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="data-table-card">
      <div className="data-table-scroll">
        <table className="data-table" style={{ minWidth }}>
          <thead>
            <tr>
              {columns.map((col) => (
                <th key={col.key} className={col.className || ''}>
                  {col.label}
                </th>
              ))}
              {hasActions && <th style={{ textAlign: 'right' }}>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {data.map((row) => (
              <tr key={row[rowKey]}>
                {columns.map((col) => (
                  <td key={col.key} className={col.className || ''}>
                    {col.render ? col.render(row) : row[col.key]}
                  </td>
                ))}
                {hasActions && (
                  <td style={{ textAlign: 'right' }}>
                    <div className="table-actions">
                      {onView && (
                        <button
                          type="button"
                          className="btn-icon view"
                          onClick={() => onView(row)}
                          title={viewTitle}
                          aria-label={viewTitle}
                        >
                          <ViewIcon size={15} />
                        </button>
                      )}
                      {onEdit && (
                        <button
                          type="button"
                          className="btn-icon edit"
                          onClick={() => onEdit(row)}
                          title="Edit Record"
                          aria-label="Edit Record"
                        >
                          <Pencil size={15} />
                        </button>
                      )}
                      {onDelete && (
                        <button
                          type="button"
                          className="btn-icon delete"
                          onClick={() => onDelete(row)}
                          title="Delete Record"
                          aria-label="Delete Record"
                        >
                          <Trash2 size={15} />
                        </button>
                      )}
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
