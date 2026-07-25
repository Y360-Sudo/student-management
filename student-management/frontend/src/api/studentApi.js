import axiosInstance from './axiosInstance'

export const getAllStudents = () => axiosInstance.get('/students')

export const getStudentById = (id) => axiosInstance.get(`/students/${id}`)

export const createStudent = (payload) => axiosInstance.post('/students', payload)

export const updateStudent = (id, payload) => axiosInstance.put(`/students/${id}`, payload)

export const deleteStudent = (id) => axiosInstance.delete(`/students/${id}`)
