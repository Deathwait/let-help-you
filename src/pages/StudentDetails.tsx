import React, { useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { calculateGrades, SUBJECT_LIST } from '../lib/grading';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Badge } from '../components/ui/badge';
import { 
  ArrowLeft, 
  Download, 
  Save, 
  Trash2, 
  Plus, 
  UserCircle,
  Award,
  BookOpen,
  PieChart,
  GraduationCap
} from 'lucide-react';
import { toast } from 'sonner';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';

export default function StudentDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { students, classes, updateStudent, deleteStudent } = useData();
  const student = students.find(s => s.id === id);
  const reportCardRef = useRef<HTMLDivElement>(null);

  const [scores, setScores] = useState(student?.scores || []);
  const [newSubject, setNewSubject] = useState('');
  const [newScore, setNewScore] = useState('');

  if (!student) return <div>Student not found</div>;

  const grades = calculateGrades(scores);
  const studentClass = classes.find(c => c.id === student.classId);

  const handleAddScore = () => {
    if (!newSubject || !newScore) {
      toast.error('Enter both subject and score');
      return;
    }
    const val = parseInt(newScore);
    if (val < 0 || val > 100) {
      toast.error('Score must be between 0 and 100');
      return;
    }
    const updated = [...scores, { subject: newSubject, score: val }];
    setScores(updated);
    setNewSubject('');
    setNewScore('');
  };

  const removeScore = (subject: string) => {
    setScores(scores.filter(s => s.subject !== subject));
  };

  const handleSave = () => {
    updateStudent(student.id, { scores });
    toast.success('Scores updated successfully');
  };

  const handleDelete = () => {
    if (confirm('Are you sure you want to delete this student record?')) {
      deleteStudent(student.id);
      navigate('/dashboard');
      toast.success('Student record deleted');
    }
  };

  const handleDownloadPDF = async () => {
    if (!reportCardRef.current) return;
    
    const loadingToast = toast.loading('Generating report card...');
    
    try {
      const canvas = await html2canvas(reportCardRef.current, {
        scale: 2,
        useCORS: true,
        logging: false,
      });
      
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });
      
      const imgWidth = 210;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      
      pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
      pdf.save(`${student.name}_Report_Card.pdf`);
      
      toast.dismiss(loadingToast);
      toast.success('Report card downloaded');
    } catch (error) {
      toast.dismiss(loadingToast);
      toast.error('Failed to generate PDF');
    }
  };

  return (
    <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold">{student.name}</h1>
          <p className="text-slate-500">{student.rollNumber} \u2022 {studentClass ? studentClass.name : 'Unknown Class'}</p>
        </div>
        <div className="ml-auto flex gap-2">
          <Button variant="outline" className="text-red-600 hover:text-red-700 hover:bg-red-50" onClick={handleDelete}>
            <Trash2 className="w-4 h-4 mr-2" />
            Delete
          </Button>
          <Button onClick={handleSave}>
            <Save className="w-4 h-4 mr-2" />
            Save Changes
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Score Entry Area */}
        <div className="lg:col-span-1 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Add Subject Score</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Subject</Label>
                <select 
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  value={newSubject}
                  onChange={e => setNewSubject(e.target.value)}
                >
                  <option value="">Select Subject</option>
                  {SUBJECT_LIST.map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label>Score (0-100)</Label>
                <Input 
                  type="number" 
                  min="0" 
                  max="100" 
                  value={newScore} 
                  onChange={e => setNewScore(e.target.value)}
                  placeholder="85"
                />
              </div>
              <Button className="w-full" onClick={handleAddScore} variant="outline">
                <Plus className="w-4 h-4 mr-2" />
                Add to List
              </Button>
            </CardContent>
          </Card>

          <Card className="bg-primary/5 border-primary/20">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <PieChart className="w-5 h-5 text-primary" />
                Performance Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center py-2 border-b border-primary/10">
                <span className="text-slate-600">Total Score</span>
                <span className="font-bold">{grades.total}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-primary/10">
                <span className="text-slate-600">Average Percentage</span>
                <span className="font-bold">{grades.average}%</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-primary/10">
                <span className="text-slate-600">Letter Grade</span>
                <Badge className="bg-primary text-primary-foreground font-bold px-3">
                  {grades.grade}
                </Badge>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="text-slate-600">Result Status</span>
                <Badge variant={grades.status === 'Pass' ? 'secondary' : 'destructive'}>
                  {grades.status}
                </Badge>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Preview & Edit Area */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Academic Records</CardTitle>
                <CardDescription>Current scores recorded for this term</CardDescription>
              </div>
              <Button size="sm" variant="outline" onClick={handleDownloadPDF}>
                <Download className="w-4 h-4 mr-2" />
                Export PDF
              </Button>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Subject</TableHead>
                    <TableHead>Score</TableHead>
                    <TableHead>Grade</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {scores.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center py-8 text-slate-400">
                        No scores recorded yet
                      </TableCell>
                    </TableRow>
                  ) : (
                    scores.map((s, idx) => {
                      const subjectGrade = calculateGrades([s]).grade;
                      return (
                        <TableRow key={idx}>
                          <TableCell className="font-medium">{s.subject}</TableCell>
                          <TableCell>{s.score} / 100</TableCell>
                          <TableCell>
                            <Badge variant="outline">{subjectGrade}</Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="text-slate-400 hover:text-red-500"
                              onClick={() => removeScore(s.subject)}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Hidden Report Card for PDF Generation */}
          <div className="hidden">
            <div 
              ref={reportCardRef} 
              className="w-[210mm] min-h-[297mm] bg-white p-12 text-slate-900 font-sans"
              style={{ width: '210mm' }}
            >
              {/* Header */}
              <div className="flex justify-between items-start border-b-4 border-slate-900 pb-8 mb-12">
                <div className="flex gap-4 items-center">
                  <div className="w-16 h-16 bg-slate-900 flex items-center justify-center rounded">
                    <GraduationCap className="w-10 h-10 text-white" />
                  </div>
                  <div>
                    <h2 className="text-4xl font-black uppercase tracking-tighter">Academic Institution</h2>
                    <p className="text-slate-500 font-medium">Progress Report Card \u2022 Academic Year 2024-2025</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold">Date Issued</p>
                  <p>{new Date().toLocaleDateString()}</p>
                </div>
              </div>

              {/* Student Info */}
              <div className="grid grid-cols-3 gap-8 mb-12 bg-slate-50 p-6 rounded-lg">
                <div>
                  <p className="text-xs uppercase font-bold text-slate-400 mb-1">Student Name</p>
                  <p className="text-xl font-bold">{student.name}</p>
                </div>
                <div>
                  <p className="text-xs uppercase font-bold text-slate-400 mb-1">Roll Number</p>
                  <p className="text-xl font-bold">{student.rollNumber}</p>
                </div>
                <div>
                  <p className="text-xs uppercase font-bold text-slate-400 mb-1">Grade / Class</p>
                  <p className="text-xl font-bold">{studentClass ? studentClass.name : 'Unknown'}</p>
                </div>
              </div>

              {/* Scores Table */}
              <div className="mb-12">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-slate-900 text-white">
                      <th className="text-left py-4 px-6 uppercase text-sm tracking-widest">Subject</th>
                      <th className="text-center py-4 px-6 uppercase text-sm tracking-widest">Score</th>
                      <th className="text-center py-4 px-6 uppercase text-sm tracking-widest">Max</th>
                      <th className="text-center py-4 px-6 uppercase text-sm tracking-widest">Grade</th>
                    </tr>
                  </thead>
                  <tbody>
                    {scores.map((s, i) => {
                      const subjectGrade = calculateGrades([s]).grade;
                      return (
                        <tr key={i} className="border-b border-slate-200">
                          <td className="py-4 px-6 font-bold">{s.subject}</td>
                          <td className="py-4 px-6 text-center">{s.score}</td>
                          <td className="py-4 px-6 text-center">100</td>
                          <td className="py-4 px-6 text-center font-bold text-lg">{subjectGrade}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Summary */}
              <div className="grid grid-cols-2 gap-12">
                <div className="space-y-6">
                  <div className="border-2 border-slate-900 p-6 rounded-xl">
                    <h3 className="text-sm font-black uppercase mb-4 tracking-widest border-b border-slate-200 pb-2">Final Performance</h3>
                    <div className="space-y-3">
                      <div className="flex justify-between items-end">
                        <span className="text-slate-500">Total Aggregate</span>
                        <span className="text-2xl font-black">{grades.total} / {scores.length * 100}</span>
                      </div>
                      <div className="flex justify-between items-end">
                        <span className="text-slate-500">Average Percentage</span>
                        <span className="text-2xl font-black text-primary">{grades.average}%</span>
                      </div>
                    </div>
                  </div>
                  <div className="p-6 bg-slate-900 text-white rounded-xl">
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="text-xs font-bold uppercase opacity-60">Result Status</p>
                        <p className="text-2xl font-black tracking-widest">{grades.status.toUpperCase()}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs font-bold uppercase opacity-60">Final Grade</p>
                        <p className="text-4xl font-black">{grades.grade}</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col justify-between">
                  <div className="space-y-4">
                    <h3 className="text-sm font-black uppercase tracking-widest border-b border-slate-200 pb-2">Grading Scale</h3>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="flex justify-between"><span>A: 90-100</span><span className="font-bold text-slate-400">Excellent</span></div>
                      <div className="flex justify-between"><span>B: 80-89</span><span className="font-bold text-slate-400">Good</span></div>
                      <div className="flex justify-between"><span>C: 70-79</span><span className="font-bold text-slate-400">Average</span></div>
                      <div className="flex justify-between"><span>D: 60-69</span><span className="font-bold text-slate-400">Poor</span></div>
                      <div className="flex justify-between col-span-2"><span>F: Below 60</span><span className="font-bold text-slate-400">Fail</span></div>
                    </div>
                  </div>
                  <div className="flex justify-between items-end pt-8">
                    <div className="border-t-2 border-slate-900 pt-2 w-32 text-center">
                      <p className="text-[10px] uppercase font-bold">Principal Signature</p>
                    </div>
                    <div className="border-t-2 border-slate-900 pt-2 w-32 text-center">
                      <p className="text-[10px] uppercase font-bold">Teacher Signature</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}