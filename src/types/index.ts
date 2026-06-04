export type UserRole = 'admin' | 'teacher';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  canRegisterLearners: boolean; // For teachers, delegated by admin
}

export interface SchoolClass {
  id: string;
  name: string;
  teacherId: string; // The assigned teacher
}

export interface Subject {
  id: string;
  name: string;
}

export interface SubjectScore {
  subject: string;
  score: number;
}

export interface Student {
  id: string;
  name: string;
  rollNumber: string;
  classId: string; // Linked to SchoolClass
  teacherId: string;
  scores: SubjectScore[];
  createdAt: string;
}

export interface GradeResult {
  total: number;
  average: number;
  grade: string;
  status: 'Pass' | 'Fail';
}
