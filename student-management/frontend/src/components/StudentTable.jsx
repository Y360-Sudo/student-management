export default function StudentTable({ students, onEdit, onDelete }) {
  if (students.length === 0) {
    return <div className="empty-state">No students yet. Click "Add Student" to create one.</div>
  }

  return (
    <table>
      <thead>
        <tr>
          <th>Name</th>
          <th>Email</th>
          <th>Phone</th>
          <th>Course</th>
          <th>Enrolled</th>
          <th></th>
        </tr>
      </thead>
      <tbody>
        {students.map((student) => (
          <tr key={student.id}>
            <td>{student.firstName} {student.lastName}</td>
            <td>{student.email}</td>
            <td>{student.phone || '—'}</td>
            <td>{student.course ? <span className="badge">{student.course}</span> : '—'}</td>
            <td>{student.enrollmentDate || '—'}</td>
            <td className="actions-cell">
              <button className="btn-secondary btn-small" onClick={() => onEdit(student)}>
                Edit
              </button>
              <button className="btn-danger btn-small" onClick={() => onDelete(student)}>
                Delete
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
