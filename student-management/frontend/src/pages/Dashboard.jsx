import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { getAllStudents, createStudent, updateStudent, deleteStudent } from '../api/studentApi'
import StudentTable from '../components/StudentTable.jsx'
import StudentForm from '../components/StudentForm.jsx'

export default function Dashboard() {
  const [students, setStudents] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [modalMode, setModalMode] = useState(null) // 'add' | 'edit' | null
  const [selectedStudent, setSelectedStudent] = useState(null)
  const [studentToDelete, setStudentToDelete] = useState(null)

  const { username, logout } = useAuth()
  const navigate = useNavigate()

  const loadStudents = async () => {
    setLoading(true)
    setLoadError('')
    try {
      const response = await getAllStudents()
      setStudents(response.data)
    } catch (err) {
      setLoadError('Could not load students. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadStudents()
  }, [])

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const handleAdd = async (formValues) => {
    await createStudent(formValues)
    setModalMode(null)
    await loadStudents()
  }

  const handleEdit = async (formValues) => {
    await updateStudent(selectedStudent.id, formValues)
    setModalMode(null)
    setSelectedStudent(null)
    await loadStudents()
  }

  const confirmDelete = async () => {
    await deleteStudent(studentToDelete.id)
    setStudentToDelete(null)
    await loadStudents()
  }

  return (
    <div>
      <div className="topbar">
        <h2>Student Management</h2>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span style={{ fontSize: '14px', color: '#6b7280' }}>Signed in as {username}</span>
          <button className="btn-secondary btn-small" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </div>

      <div className="page-content">
        <div className="toolbar">
          <h3 style={{ margin: 0 }}>Students</h3>
          <button
            className="btn-primary"
            style={{ width: 'auto' }}
            onClick={() => setModalMode('add')}
          >
            + Add Student
          </button>
        </div>

        {loading && <p>Loading students...</p>}
        {loadError && <p className="error-text">{loadError}</p>}

        {!loading && !loadError && (
          <StudentTable
            students={students}
            onEdit={(student) => {
              setSelectedStudent(student)
              setModalMode('edit')
            }}
            onDelete={(student) => setStudentToDelete(student)}
          />
        )}
      </div>

      {modalMode === 'add' && (
        <div className="modal-overlay">
          <div className="modal-box">
            <h3>Add Student</h3>
            <StudentForm
              onSubmit={handleAdd}
              onCancel={() => setModalMode(null)}
              submitLabel="Add Student"
            />
          </div>
        </div>
      )}

      {modalMode === 'edit' && selectedStudent && (
        <div className="modal-overlay">
          <div className="modal-box">
            <h3>Edit Student</h3>
            <StudentForm
              initialValues={selectedStudent}
              onSubmit={handleEdit}
              onCancel={() => {
                setModalMode(null)
                setSelectedStudent(null)
              }}
              submitLabel="Save Changes"
            />
          </div>
        </div>
      )}

      {studentToDelete && (
        <div className="modal-overlay">
          <div className="modal-box">
            <h3>Delete Student</h3>
            <p>
              Are you sure you want to delete{' '}
              <strong>{studentToDelete.firstName} {studentToDelete.lastName}</strong>? This cannot
              be undone.
            </p>
            <div className="modal-actions">
              <button className="btn-secondary" onClick={() => setStudentToDelete(null)}>
                Cancel
              </button>
              <button className="btn-danger" onClick={confirmDelete}>
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
