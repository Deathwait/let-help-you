import React, { createContext, useContext, ReactNode, useEffect } from 'react';
import { Student, User, SchoolClass } from '../types';
import { useLocalStorage } from '../hooks/use-local-storage';

interface DataContextType {
  students: Student[];
  teachers: User[];
  classes: SchoolClass[];
  addStudent: (student: Omit<Student, 'id' | 'createdAt'>) => void;
  updateStudent: (id: string, updates: Partial<Student>) => void;
  deleteStudent: (id: string) => void;
  addTeacher: (teacher: Omit<User, 'id'>) => void;
  updateTeacher: (id: string, updates: Partial<User>) => void;
  deleteTeacher: (id: string) => void;
  addClass: (schoolClass: Omit<SchoolClass, 'id'>) => void;
  updateClass: (id: string, updates: Partial<SchoolClass>) => void;
  deleteClass: (id: string) => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider = ({ children }: { children: ReactNode }) => {
  const [students, setStudents] = useLocalStorage<Student[]>('edu_students', []);
  const [teachers, setTeachers] = useLocalStorage<User[]>('edu_teachers', []);
  const [classes, setClasses] = useLocalStorage<SchoolClass[]>('edu_classes', []);

  // Simple migration helper for older data if necessary
  useEffect(() => {
    // If students exist but classes don't, we might want to create a default class
    // but usually we can just let the user create them.
  }, []);

  const addStudent = (student: Omit<Student, 'id' | 'createdAt'>) => {
    const newStudent: Student = {
      ...student,
      id: Math.random().toString(36).substr(2, 9),
      createdAt: new Date().toISOString(),
    };
    setStudents([...students, newStudent]);
  };

  const updateStudent = (id: string, updates: Partial<Student>) => {
    setStudents(students.map(s => s.id === id ? { ...s, ...updates } : s));
  };

  const deleteStudent = (id: string) => {
    setStudents(students.filter(s => s.id !== id));
  };

  const addTeacher = (teacher: Omit<User, 'id'>) => {
    const newTeacher: User = {
      ...teacher,
      id: Math.random().toString(36).substr(2, 9),
    };
    setTeachers([...teachers, newTeacher]);
  };

  const updateTeacher = (id: string, updates: Partial<User>) => {
    setTeachers(teachers.map(t => t.id === id ? { ...t, ...updates } : t));
  };

  const deleteTeacher = (id: string) => {
    setTeachers(teachers.filter(t => t.id !== id));
  };

  const addClass = (schoolClass: Omit<SchoolClass, 'id'>) => {
    const newClass: SchoolClass = {
      ...schoolClass,
      id: Math.random().toString(36).substr(2, 9),
    };
    setClasses([...classes, newClass]);
  };

  const updateClass = (id: string, updates: Partial<SchoolClass>) => {
    setClasses(classes.map(c => c.id === id ? { ...c, ...updates } : c));
  };

  const deleteClass = (id: string) => {
    setClasses(classes.filter(c => c.id !== id));
    // Optionally: set students' classId to empty or handle orphaned students
  };

  return (
    <DataContext.Provider value={{
      students, teachers, classes,
      addStudent, updateStudent, deleteStudent,
      addTeacher, updateTeacher, deleteTeacher,
      addClass, updateClass, deleteClass
    }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) throw new Error('useData must be used within DataProvider');
  return context;
};
