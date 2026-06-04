export const calculateGrades = (scores: { subject: string; score: number }[]) => {
  if (scores.length === 0) return { total: 0, average: 0, grade: 'N/A', status: 'N/A' };

  const total = scores.reduce((sum, s) => sum + s.score, 0);
  const average = total / scores.length;

  let grade = 'F';
  if (average >= 90) grade = 'A';
  else if (average >= 80) grade = 'B';
  else if (average >= 70) grade = 'C';
  else if (average >= 60) grade = 'D';

  const status = average >= 50 ? 'Pass' : 'Fail';

  return { total, average: Math.round(average * 100) / 100, grade, status };
};

export const SUBJECT_LIST = [
  'Mathematics',
  'English Language',
  'Science',
  'Social Studies',
  'Art',
  'Physical Education',
  'History',
  'Geography'
];
