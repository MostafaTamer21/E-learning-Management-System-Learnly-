export type Role = 'student' | 'instructor' | 'admin';
export type Status = 'pending' | 'active' | 'deactivated';

export interface User {
  id?: string;
  name: string;
  email: string;
  password: string;
  role: Role;
  status: Status;
}

export interface Course {
  id?: string;
  title: string;
  description: string;
  instructorId: string;
  instructorName: string;
  status: 'active' | 'archived';
}

export interface Material {
  id?: string;
  courseId: string;
  title: string;
  url: string;
}

export interface Enrollment {
  id?: string;
  courseId: string;
  studentId: string;
  completed?: string[]; // ids of the materials the student finished
}

export interface Assignment {
  id?: string;
  courseId: string;
  title: string;
  description: string;
  dueDate: string;
  maxPoints: number;
}

export interface Submission {
  id?: string;
  assignmentId: string;
  courseId: string;
  studentId: string;
  studentName: string;
  answer: string;
  score?: number;
  feedback?: string;
}
