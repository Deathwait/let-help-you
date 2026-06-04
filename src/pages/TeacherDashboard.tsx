import React, { useState, useMemo } from 'react';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { calculateGrades } from '../lib/grading';
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle, 
  CardDescription 
} from '../components/ui/card';
import { Button } from '../components/ui/button';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '../components/ui/table';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogFooter
} from '../components/ui/dialog';
import { Badge } from '../components/ui/badge';
import { 
  GraduationCap, 
  UserPlus, 
  Search, 
  TrendingUp, 
  ChevronRight,
  UserCircle,
  School
} from 'lucide-react';
import { toast } from 'sonner';
import { Link } from 'react-router-dom';

export default function TeacherDashboard() {
  const { students, classes, addStudent } = useData();
  const { user } = useAuth();
  const [search, setSearch] = useState('');
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [newStudent, setNewStudent] = useState({ name: '', rollNumber: '', classId: '' });

  // Filter students for this teacher or all if admin
  const myStudents = useMemo(() => {
    return students.filter(s => user?.role === 'admin' || s.teacherId === user?.id);
  }, [students, user]);

  const filteredStudents = useMemo(() => {
    return myStudents.filter(s => 
      s.name.toLowerCase().includes(search.toLowerCase()) || 
      s.rollNumber.toLowerCase().includes(search.toLowerCase())
    );
  }, [myStudents, search]);

  const stats = useMemo(() => {
    if (myStudents.length === 0) return { avg: 0, passRate: 0, high: 0 };
    
    const grades = myStudents.map(s => calculateGrades(s.scores));
    const avg = grades.reduce((sum, g) => sum + g.average, 0) / myStudents.length;
    const passCount = grades.filter(g => g.status === 'Pass').length;
    const high = Math.max(...grades.map(g => g.average));

    return { 
      avg: Math.round(avg), 
      passRate: Math.round((passCount / myStudents.length) * 100),
      high: high === -Infinity ? 0 : high
    };
  }, [myStudents]);

  const handleAddStudent = () => {
    if (!newStudent.name || !newStudent.rollNumber || !newStudent.classId) {
      toast.error('Please fill in all fields');
      return;
    }
    addStudent({
      name: newStudent.name,
      rollNumber: newStudent.rollNumber,
      classId: newStudent.classId,
      teacherId: user?.id || '',
      scores: []
    });
    setNewStudent({ name: '', rollNumber: '', classId: '' });
    setIsAddOpen(false);
    toast.success('Student registered successfully');
  };

  const canRegister = user?.role === 'admin' || user?.canRegisterLearners;

  // Get only classes assigned to this teacher (or all if admin)
  const myClasses = useMemo(() => {
    return classes.filter(c => user?.role === 'admin' || c.teacherId === user?.id);
  }, [classes, user]);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Class Performance</h1>
          <p className="text-slate-500">Monitoring {myStudents.length} students in your classes</p>
        </div>

        {canRegister && (
          <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
            <DialogTrigger asChild>
              <Button className="flex items-center gap-2 shadow-lg shadow-primary/20">
                <UserPlus className="w-4 h-4" />
                Register Student
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Register New Learner</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="sname">Student Name</Label>
                  <Input 
                    id="sname" 
                    value={newStudent.name} 
                    onChange={e => setNewStudent({...newStudent, name: e.target.value})}
                    placeholder="Alice Smith"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="roll">Roll Number</Label>
                    <Input 
                      id="roll" 
                      value={newStudent.rollNumber} 
                      onChange={e => setNewStudent({...newStudent, rollNumber: e.target.value})}
                      placeholder="2024001"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="classSelect">Select Class</Label>
                    <select
                      id="classSelect"
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                      value={newStudent.classId}
                      onChange={e => setNewStudent({...newStudent, classId: e.target.value})}
                    >
                      <option value="">Select a class</option>
                      {myClasses.map(c => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsAddOpen(false)}>Cancel</Button>
                <Button onClick={handleAddStudent}>Register</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="border-l-4 border-l-blue-500">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium">Overall Average</CardTitle>
            <TrendingUp className="w-4 h-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.avg}%</div>
            <p className="text-xs text-slate-500 mt-1">Weighted average across your classes</p>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-green-500">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium">Pass Rate</CardTitle>
            <GraduationCap className="w-4 h-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.passRate}%</div>
            <p className="text-xs text-slate-500 mt-1">Students scoring above 50% average</p>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-purple-500">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium">Active Classes</CardTitle>
            <School className="w-4 h-4 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{myClasses.length}</div>
            <p className="text-xs text-slate-500 mt-1">Number of classes assigned to you</p>
          </CardContent>
        </Card>
      </div>

      <Card className="shadow-sm">
        <CardHeader className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <CardTitle>Students List</CardTitle>
            <CardDescription>Manage scores and generate reports</CardDescription>
          </div>
          <div className="relative w-full md:w-64">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
            <Input 
              placeholder="Search by name or roll..." 
              className="pl-9"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Student</TableHead>
                <TableHead>Roll Number</TableHead>
                <TableHead>Class</TableHead>
                <TableHead>Avg Score</TableHead>
                <TableHead>Grade</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredStudents.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-12">
                    <div className="flex flex-col items-center gap-2 text-slate-400">
                      <UserCircle className="w-12 h-12 opacity-20" />
                      <p>No students found</p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                filteredStudents.map((student) => {
                  const grades = calculateGrades(student.scores);
                  const studentClass = classes.find(c => c.id === student.classId);
                  return (
                    <TableRow key={student.id} className="group cursor-pointer hover:bg-slate-50/50">
                      <TableCell className="font-semibold">{student.name}</TableCell>
                      <TableCell>{student.rollNumber}</TableCell>
                      <TableCell>{studentClass ? studentClass.name : 'Unknown'}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className="w-12 bg-slate-100 rounded-full h-1.5 overflow-hidden">
                            <div 
                              className={`h-full ${grades.average >= 50 ? 'bg-green-500' : 'bg-red-500'}`} 
                              style={{ width: `${grades.average}%` }} 
                            />
                          </div>
                          <span className="text-sm font-medium">{grades.average}%</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge 
                          variant={grades.status === 'Pass' ? 'secondary' : 'destructive'}
                          className={grades.status === 'Pass' ? 'bg-green-100 text-green-700 hover:bg-green-100 border-none' : ''}
                        >
                          {grades.grade}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button asChild variant="ghost" size="sm" className="group-hover:translate-x-1 transition-transform">
                          <Link to={`/student/${student.id}`}>
                            View Details
                            <ChevronRight className="w-4 h-4 ml-1" />
                          </Link>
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
    </div>
  );
}
