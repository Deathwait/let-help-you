import React, { useState } from 'react';
import { useData } from '../context/DataContext';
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
import { Switch } from '../components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { 
  Users, 
  UserPlus, 
  Trash2, 
  ShieldCheck, 
  Plus, 
  School,
  Briefcase
} from 'lucide-react';
import { toast } from 'sonner';

export default function AdminDashboard() {
  const { teachers, classes, addTeacher, updateTeacher, deleteTeacher, addClass, updateClass, deleteClass } = useData();
  const [isAddTeacherOpen, setIsAddTeacherOpen] = useState(false);
  const [isAddClassOpen, setIsAddClassOpen] = useState(false);
  
  const [newTeacher, setNewTeacher] = useState({ name: '', email: '', canRegisterLearners: false });
  const [newClass, setNewClass] = useState({ name: '', teacherId: '' });

  const handleAddTeacher = () => {
    if (!newTeacher.name || !newTeacher.email) {
      toast.error('Please fill in all fields');
      return;
    }
    addTeacher({
      name: newTeacher.name,
      email: newTeacher.email,
      role: 'teacher',
      canRegisterLearners: newTeacher.canRegisterLearners
    });
    setNewTeacher({ name: '', email: '', canRegisterLearners: false });
    setIsAddTeacherOpen(false);
    toast.success('Teacher added successfully');
  };

  const handleAddClass = () => {
    if (!newClass.name || !newClass.teacherId) {
      toast.error('Please fill in all fields');
      return;
    }
    addClass({
      name: newClass.name,
      teacherId: newClass.teacherId
    });
    setNewClass({ name: '', teacherId: '' });
    setIsAddClassOpen(false);
    toast.success('Class created successfully');
  };

  const togglePermission = (id: string, current: boolean) => {
    updateTeacher(id, { canRegisterLearners: !current });
    toast.success('Permissions updated');
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Admin Dashboard</h1>
          <p className="text-slate-500">Manage institution resources and personnel</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium">Total Teachers</CardTitle>
            <Users className="w-4 h-4 text-slate-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{teachers.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium">Total Classes</CardTitle>
            <School className="w-4 h-4 text-slate-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{classes.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium">Privileged Staff</CardTitle>
            <ShieldCheck className="w-4 h-4 text-slate-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {teachers.filter(t => t.canRegisterLearners).length}
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="teachers" className="space-y-4">
        <TabsList>
          <TabsTrigger value="teachers" className="flex items-center gap-2">
            <Briefcase className="w-4 h-4" />
            Teachers
          </TabsTrigger>
          <TabsTrigger value="classes" className="flex items-center gap-2">
            <School className="w-4 h-4" />
            Classes
          </TabsTrigger>
        </TabsList>

        <TabsContent value="teachers" className="space-y-4">
          <div className="flex justify-end">
            <Dialog open={isAddTeacherOpen} onOpenChange={setIsAddTeacherOpen}>
              <DialogTrigger asChild>
                <Button className="flex items-center gap-2">
                  <UserPlus className="w-4 h-4" />
                  Add Teacher
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add New Teacher</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Full Name</Label>
                    <Input 
                      id="name" 
                      value={newTeacher.name} 
                      onChange={e => setNewTeacher({...newTeacher, name: e.target.value})}
                      placeholder="John Doe"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email Address</Label>
                    <Input 
                      id="email" 
                      type="email"
                      value={newTeacher.email} 
                      onChange={e => setNewTeacher({...newTeacher, email: e.target.value})}
                      placeholder="john@school.edu"
                    />
                  </div>
                  <div className="flex items-center justify-between border rounded-lg p-3 bg-slate-50">
                    <div className="space-y-0.5">
                      <Label>Can Register Learners</Label>
                      <p className="text-xs text-slate-500">Allow this teacher to add new students</p>
                    </div>
                    <Switch 
                      checked={newTeacher.canRegisterLearners}
                      onCheckedChange={checked => setNewTeacher({...newTeacher, canRegisterLearners: checked})}
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsAddTeacherOpen(false)}>Cancel</Button>
                  <Button onClick={handleAddTeacher}>Create Account</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Staff Management</CardTitle>
              <CardDescription>A list of all teachers and their access rights.</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Registration Access</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {teachers.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center py-8 text-slate-500">
                        No teachers found.
                      </TableCell>
                    </TableRow>
                  ) : (
                    teachers.map((teacher) => (
                      <TableRow key={teacher.id}>
                        <TableCell className="font-medium">{teacher.name}</TableCell>
                        <TableCell>{teacher.email}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Switch 
                              checked={teacher.canRegisterLearners}
                              onCheckedChange={() => togglePermission(teacher.id, teacher.canRegisterLearners)}
                            />
                            <span className="text-xs text-slate-500">
                              {teacher.canRegisterLearners ? 'Enabled' : 'Disabled'}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="text-red-500 hover:text-red-600 hover:bg-red-50"
                            onClick={() => deleteTeacher(teacher.id)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="classes" className="space-y-4">
          <div className="flex justify-end">
            <Dialog open={isAddClassOpen} onOpenChange={setIsAddClassOpen}>
              <DialogTrigger asChild>
                <Button className="flex items-center gap-2">
                  <Plus className="w-4 h-4" />
                  Create Class
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create New Class</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="className">Class Name</Label>
                    <Input 
                      id="className" 
                      value={newClass.name} 
                      onChange={e => setNewClass({...newClass, name: e.target.value})}
                      placeholder="Grade 10-A"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="assignedTeacher">Assigned Teacher</Label>
                    <select
                      id="assignedTeacher"
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                      value={newClass.teacherId}
                      onChange={e => setNewClass({...newClass, teacherId: e.target.value})}
                    >
                      <option value="">Select a teacher</option>
                      {teachers.map(t => (
                        <option key={t.id} value={t.id}>{t.name}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsAddClassOpen(false)}>Cancel</Button>
                  <Button onClick={handleAddClass}>Create Class</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Class List</CardTitle>
              <CardDescription>Manage classes and their assigned teachers.</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Class Name</TableHead>
                    <TableHead>Assigned Teacher</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {classes.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={3} className="text-center py-8 text-slate-500">
                        No classes found.
                      </TableCell>
                    </TableRow>
                  ) : (
                    classes.map((cls) => {
                      const teacher = teachers.find(t => t.id === cls.teacherId);
                      return (
                        <TableRow key={cls.id}>
                          <TableCell className="font-medium">{cls.name}</TableCell>
                          <TableCell>{teacher ? teacher.name : 'Unassigned'}</TableCell>
                          <TableCell className="text-right">
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="text-red-500 hover:text-red-600 hover:bg-red-50"
                              onClick={() => deleteClass(cls.id)}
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
        </TabsContent>
      </Tabs>
    </div>
  );
}
