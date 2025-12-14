import React, { useState, useEffect, useMemo } from 'react';
import { createRoot } from 'react-dom/client';
import { 
  LayoutDashboard, 
  Users, 
  Briefcase, 
  Plus, 
  Search, 
  Trash2, 
  Edit2, 
  Save, 
  X, 
  GraduationCap, 
  Building2,
  TrendingUp,
  CheckCircle2,
  XCircle,
  LogOut,
  UserCircle,
  Lock,
  Mail,
  ChevronRight,
  Key,
  Filter,
  RotateCcw,
  Calendar,
  Phone,
  Check
} from 'lucide-react';

// --- Types & Interfaces ---

interface Student {
  id: string;
  name: string;
  rollNo: string;
  password?: string;
  branch: string;
  cgpa: number;
  email: string;
  phone: string;
  status: 'Placed' | 'Unplaced' | 'Opted Out';
  company?: string;
  appliedDrives?: string[]; // Added to track applications
}

interface Drive {
  id: string;
  companyName: string;
  role: string;
  ctc: string; // Cost to Company
  date: string;
  deadline: string;
  eligibilityCgpa: number;
  description: string;
}

type AdminViewState = 'dashboard' | 'students' | 'drives';
type StudentViewState = 'profile' | 'drives';
type UserRole = 'admin' | 'student' | null;

// --- Mock Database Engine ---

class LocalStorageDB {
  // Versioned keys to ensure schema updates work
  private readonly STUDENTS_KEY = 'pcms_students_v3'; // Bumped version for new schema
  private readonly DRIVES_KEY = 'pcms_drives_v2';

  constructor() {
    this.init();
  }

  private init() {
    if (!localStorage.getItem(this.STUDENTS_KEY)) {
      this.seedStudents();
    }
    if (!localStorage.getItem(this.DRIVES_KEY)) {
      this.seedDrives();
    }
  }

  private seedStudents() {
    const students: Student[] = [
      { id: '1', name: 'Arjun Mehta', rollNo: 'CS2024001', password: 'pass123', branch: 'CSE', cgpa: 9.2, email: 'arjun.m@college.edu', phone: '9876543210', status: 'Placed', company: 'TechCorp', appliedDrives: ['1'] },
      { id: '2', name: 'Zara Khan', rollNo: 'EC2024045', password: 'pass123', branch: 'ECE', cgpa: 8.8, email: 'zara.k@college.edu', phone: '9876543211', status: 'Unplaced', appliedDrives: [] },
      { id: '3', name: 'Rohan Gupta', rollNo: 'ME2024012', password: 'pass123', branch: 'MECH', cgpa: 7.5, email: 'rohan.g@college.edu', phone: '9876543212', status: 'Unplaced', appliedDrives: [] },
      { id: '4', name: 'Priya Sharma', rollNo: 'CS2024002', password: 'pass123', branch: 'CSE', cgpa: 9.5, email: 'priya.s@college.edu', phone: '9876543213', status: 'Placed', company: 'InnovateAI', appliedDrives: ['2'] },
      { id: '5', name: 'David Wilson', rollNo: 'CV2024089', password: 'pass123', branch: 'CIVIL', cgpa: 6.9, email: 'david.w@college.edu', phone: '9876543214', status: 'Opted Out', appliedDrives: [] },
    ];
    localStorage.setItem(this.STUDENTS_KEY, JSON.stringify(students));
  }

  private seedDrives() {
    const drives: Drive[] = [
      { id: '1', companyName: 'TechCorp', role: 'SDE I', ctc: '12 LPA', date: '2023-11-20', deadline: '2023-11-10', eligibilityCgpa: 8.0, description: 'Core software development role.' },
      { id: '2', companyName: 'InnovateAI', role: 'ML Engineer', ctc: '18 LPA', date: '2023-12-05', deadline: '2023-11-25', eligibilityCgpa: 8.5, description: 'Working on cutting edge LLMs.' },
      { id: '3', companyName: 'BuildIt Infra', role: 'Project Engineer', ctc: '6 LPA', date: '2024-01-15', deadline: '2024-01-01', eligibilityCgpa: 6.5, description: 'On-site civil engineering projects.' },
    ];
    localStorage.setItem(this.DRIVES_KEY, JSON.stringify(drives));
  }

  getStudents(): Student[] {
    return JSON.parse(localStorage.getItem(this.STUDENTS_KEY) || '[]');
  }

  saveStudents(students: Student[]) {
    localStorage.setItem(this.STUDENTS_KEY, JSON.stringify(students));
  }

  getDrives(): Drive[] {
    return JSON.parse(localStorage.getItem(this.DRIVES_KEY) || '[]');
  }

  saveDrives(drives: Drive[]) {
    localStorage.setItem(this.DRIVES_KEY, JSON.stringify(drives));
  }

  authenticateStudent(email: string, password: string): Student | null {
    const students = this.getStudents();
    return students.find(s => s.email === email && s.password === password) || null;
  }
}

const db = new LocalStorageDB();

// --- Components ---

const Button = ({ children, onClick, variant = 'primary', className = '', type = 'button', disabled = false }: any) => {
  const baseStyle = "px-4 py-2 rounded-lg font-medium transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed";
  const variants = {
    primary: "bg-blue-600 text-white hover:bg-blue-700 shadow-sm hover:shadow",
    secondary: "bg-white text-gray-700 border border-gray-300 hover:bg-gray-50",
    danger: "bg-red-50 text-red-600 hover:bg-red-100 border border-red-200",
    success: "bg-green-600 text-white hover:bg-green-700",
  };
  return (
    <button 
      type={type}
      onClick={onClick} 
      disabled={disabled}
      className={`${baseStyle} ${variants[variant as keyof typeof variants]} ${className}`}
    >
      {children}
    </button>
  );
};

const Input = ({ label, icon: Icon, ...props }: any) => (
  <div className="mb-4">
    <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
    <div className="relative">
      {Icon && (
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <Icon className="h-5 w-5 text-gray-400" />
        </div>
      )}
      <input 
        {...props} 
        className={`w-full ${Icon ? 'pl-10' : 'px-3'} px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all`}
      />
    </div>
  </div>
);

const Select = ({ label, options, ...props }: any) => (
  <div className="mb-4">
    <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
    <select 
      {...props} 
      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all bg-white"
    >
      {options.map((opt: string) => <option key={opt} value={opt}>{opt}</option>)}
    </select>
  </div>
);

const StatCard = ({ title, value, icon: Icon, color }: any) => (
  <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-all">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-sm font-medium text-gray-500">{title}</p>
        <h3 className="text-2xl font-bold text-gray-900 mt-2">{value}</h3>
      </div>
      <div className={`p-3 rounded-lg ${color}`}>
        <Icon className="w-6 h-6 text-white" />
      </div>
    </div>
  </div>
);

// --- Login View ---

const LoginView = ({ onLogin }: { onLogin: (role: UserRole, userData?: any) => void }) => {
  const [activeTab, setActiveTab] = useState<'student' | 'admin'>('student');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState(''); 
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (activeTab === 'admin') {
      if (email === 'admin@college.edu' && password === 'admin123') {
        onLogin('admin');
      } else {
        setError('Invalid admin credentials. (Try admin@college.edu / admin123)');
      }
    } else {
      const student = db.authenticateStudent(email, password);
      if (student) {
        onLogin('student', student);
      } else {
        setError('Invalid credentials. Please check your email and password.');
      }
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
        <div className="bg-blue-600 p-8 text-center">
          <div className="inline-flex p-3 bg-white/10 rounded-xl mb-4 backdrop-blur-sm">
            <Briefcase className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white">Placement Cell</h1>
          <p className="text-blue-100 mt-2">Management System Portal</p>
        </div>

        <div className="p-8">
          <div className="flex p-1 bg-gray-100 rounded-lg mb-6">
            <button
              onClick={() => { setActiveTab('student'); setError(''); setEmail(''); setPassword(''); }}
              className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${
                activeTab === 'student' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Student Login
            </button>
            <button
              onClick={() => { setActiveTab('admin'); setError(''); setEmail(''); setPassword(''); }}
              className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${
                activeTab === 'admin' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Admin Login
            </button>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <Input 
              label="Email Address" 
              type="email" 
              placeholder={activeTab === 'admin' ? "admin@college.edu" : "student@college.edu"}
              value={email}
              onChange={(e: any) => setEmail(e.target.value)}
              icon={Mail}
              required 
            />
            <Input 
              label="Password"
              type="password"
              placeholder={activeTab === 'admin' ? "admin123" : "Enter password"}
              value={password}
              onChange={(e: any) => setPassword(e.target.value)}
              icon={Lock}
              required 
            />

            {error && (
              <div className="p-3 rounded-lg bg-red-50 text-red-600 text-sm flex items-center gap-2">
                <XCircle size={16} />
                {error}
              </div>
            )}

            <Button type="submit" className="w-full justify-center mt-6">
              Sign In <ChevronRight size={16} />
            </Button>
          </form>

          {activeTab === 'student' && (
            <div className="mt-6 text-center text-xs text-gray-400">
              Demo Student: arjun.m@college.edu / pass123
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// --- Modals ---

const StudentModal = ({ isOpen, onClose, onSave, initialData }: any) => {
  const [formData, setFormData] = useState<Partial<Student>>(
    initialData || {
      name: '', rollNo: '', password: 'pass123', branch: 'CSE', cgpa: 0, email: '', phone: '', status: 'Unplaced', company: ''
    }
  );

  useEffect(() => {
    if (initialData) setFormData(initialData);
    else setFormData({ name: '', rollNo: '', password: 'pass123', branch: 'CSE', cgpa: 0, email: '', phone: '', status: 'Unplaced', company: '' });
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({ ...formData, id: initialData?.id || crypto.randomUUID(), appliedDrives: initialData?.appliedDrives || [] });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl overflow-hidden max-h-[90vh] overflow-y-auto">
        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50 sticky top-0">
          <h2 className="text-lg font-bold text-gray-800">{initialData ? 'Edit Student' : 'Add New Student'}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input label="Full Name" value={formData.name} onChange={(e: any) => setFormData({...formData, name: e.target.value})} required />
            <Input label="Roll Number" value={formData.rollNo} onChange={(e: any) => setFormData({...formData, rollNo: e.target.value})} required />
            <Input label="Login Password" value={formData.password} onChange={(e: any) => setFormData({...formData, password: e.target.value})} required icon={Key} />
            <Select label="Branch" value={formData.branch} onChange={(e: any) => setFormData({...formData, branch: e.target.value})} options={['CSE', 'ECE', 'MECH', 'CIVIL', 'EEE', 'IT']} />
            <Input label="CGPA" type="number" step="0.01" min="0" max="10" value={formData.cgpa} onChange={(e: any) => setFormData({...formData, cgpa: parseFloat(e.target.value)})} required />
            <Input label="Email" type="email" value={formData.email} onChange={(e: any) => setFormData({...formData, email: e.target.value})} required />
            <Input label="Phone" value={formData.phone} onChange={(e: any) => setFormData({...formData, phone: e.target.value})} required />
            <Select label="Placement Status" value={formData.status} onChange={(e: any) => setFormData({...formData, status: e.target.value})} options={['Unplaced', 'Placed', 'Opted Out']} />
            {formData.status === 'Placed' && (
              <Input label="Company Name" value={formData.company} onChange={(e: any) => setFormData({...formData, company: e.target.value})} />
            )}
          </div>
          <div className="mt-6 flex justify-end gap-3">
            <Button variant="secondary" onClick={onClose}>Cancel</Button>
            <Button variant="primary" type="submit"><Save size={16} /> Save Student</Button>
          </div>
        </form>
      </div>
    </div>
  );
};

const DriveModal = ({ isOpen, onClose, onSave, initialData }: any) => {
  const [formData, setFormData] = useState<Partial<Drive>>(
    initialData || {
      companyName: '', role: '', ctc: '', date: '', deadline: '', eligibilityCgpa: 6.0, description: ''
    }
  );

  useEffect(() => {
    if (initialData) setFormData(initialData);
    else setFormData({ companyName: '', role: '', ctc: '', date: '', deadline: '', eligibilityCgpa: 6.0, description: '' });
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({ ...formData, id: initialData?.id || crypto.randomUUID() });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl overflow-hidden max-h-[90vh] overflow-y-auto">
        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50 sticky top-0">
          <h2 className="text-lg font-bold text-gray-800">{initialData ? 'Edit Drive' : 'Add New Drive'}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input label="Company Name" value={formData.companyName} onChange={(e: any) => setFormData({...formData, companyName: e.target.value})} required />
            <Input label="Job Role" value={formData.role} onChange={(e: any) => setFormData({...formData, role: e.target.value})} required />
            <Input label="CTC (Package)" placeholder="e.g. 12 LPA" value={formData.ctc} onChange={(e: any) => setFormData({...formData, ctc: e.target.value})} required />
            <Input label="Min CGPA" type="number" step="0.1" value={formData.eligibilityCgpa} onChange={(e: any) => setFormData({...formData, eligibilityCgpa: parseFloat(e.target.value)})} required />
            <Input label="Drive Date" type="date" value={formData.date} onChange={(e: any) => setFormData({...formData, date: e.target.value})} required />
            <Input label="Application Deadline" type="date" value={formData.deadline} onChange={(e: any) => setFormData({...formData, deadline: e.target.value})} required />
          </div>
          <div className="mt-4">
             <label className="block text-sm font-medium text-gray-700 mb-1">Job Description</label>
             <textarea 
               className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
               rows={3}
               value={formData.description}
               onChange={(e) => setFormData({...formData, description: e.target.value})}
             />
          </div>
          <div className="mt-6 flex justify-end gap-3">
            <Button variant="secondary" onClick={onClose}>Cancel</Button>
            <Button variant="primary" type="submit"><Save size={16} /> Save Drive</Button>
          </div>
        </form>
      </div>
    </div>
  );
};

// --- Admin Views ---

const AdminDashboardView = ({ students, drives }: { students: Student[], drives: Drive[] }) => {
  const stats = useMemo(() => {
    const totalStudents = students.length;
    const placed = students.filter(s => s.status === 'Placed').length;
    const unplaced = students.filter(s => s.status === 'Unplaced').length;
    const placementRate = totalStudents > 0 ? Math.round((placed / totalStudents) * 100) : 0;
    
    return {
      totalStudents,
      placed,
      placementRate,
      activeDrives: drives.length
    };
  }, [students, drives]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">Dashboard Overview</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total Students" value={stats.totalStudents} icon={Users} color="bg-blue-500" />
        <StatCard title="Placed Students" value={stats.placed} icon={GraduationCap} color="bg-green-500" />
        <StatCard title="Placement Rate" value={`${stats.placementRate}%`} icon={TrendingUp} color="bg-purple-500" />
        <StatCard title="Active Drives" value={stats.activeDrives} icon={Building2} color="bg-orange-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h2 className="text-lg font-bold text-gray-800 mb-4">Recent Placements</h2>
          <div className="space-y-4">
            {students.filter(s => s.status === 'Placed').slice(0, 5).map(student => (
              <div key={student.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center text-green-600 font-bold">
                    {student.name.charAt(0)}
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{student.name}</p>
                    <p className="text-xs text-gray-500">{student.branch}</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="inline-block px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full font-medium">
                    {student.company}
                  </span>
                </div>
              </div>
            ))}
            {students.filter(s => s.status === 'Placed').length === 0 && (
              <p className="text-gray-400 text-center py-4">No placements yet.</p>
            )}
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h2 className="text-lg font-bold text-gray-800 mb-4">Upcoming Drives</h2>
           <div className="space-y-4">
            {drives.slice(0, 5).map(drive => (
              <div key={drive.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border-l-4 border-blue-500">
                <div>
                   <p className="font-medium text-gray-900">{drive.companyName}</p>
                   <p className="text-xs text-gray-500">{drive.role}</p>
                </div>
                <div className="text-right">
                   <p className="font-bold text-gray-700">{drive.ctc}</p>
                   <p className="text-xs text-gray-400">{drive.date}</p>
                </div>
              </div>
            ))}
             {drives.length === 0 && (
              <p className="text-gray-400 text-center py-4">No active drives.</p>
            )}
           </div>
        </div>
      </div>
    </div>
  );
};

const AdminStudentsView = ({ students, setStudents }: { students: Student[], setStudents: (s: Student[]) => void }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  
  // Filter States
  const [filterBranch, setFilterBranch] = useState('All');
  const [filterStatus, setFilterStatus] = useState('All');
  const [minCgpa, setMinCgpa] = useState('');
  const [maxCgpa, setMaxCgpa] = useState('');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);

  const filteredStudents = useMemo(() => {
    return students.filter(s => {
      const matchesSearch = s.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                            s.rollNo.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesBranch = filterBranch === 'All' || s.branch === filterBranch;
      const matchesStatus = filterStatus === 'All' || s.status === filterStatus;
      const matchesMinCgpa = minCgpa === '' || s.cgpa >= parseFloat(minCgpa);
      const matchesMaxCgpa = maxCgpa === '' || s.cgpa <= parseFloat(maxCgpa);
      
      return matchesSearch && matchesBranch && matchesStatus && matchesMinCgpa && matchesMaxCgpa;
    });
  }, [students, searchTerm, filterBranch, filterStatus, minCgpa, maxCgpa]);

  const resetFilters = () => {
    setFilterBranch('All');
    setFilterStatus('All');
    setMinCgpa('');
    setMaxCgpa('');
    setSearchTerm('');
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this student record?')) {
      const updated = students.filter(s => s.id !== id);
      setStudents(updated);
      db.saveStudents(updated);
    }
  };

  const handleSave = (student: Student) => {
    let updated;
    if (editingStudent) {
      updated = students.map(s => s.id === student.id ? student : s);
    } else {
      updated = [...students, student];
    }
    setStudents(updated);
    db.saveStudents(updated);
    setEditingStudent(null);
  };

  const openEdit = (student: Student) => {
    setEditingStudent(student);
    setIsModalOpen(true);
  };

  const openAdd = () => {
    setEditingStudent(null);
    setIsModalOpen(true);
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <h1 className="text-2xl font-bold text-gray-800">Student Directory</h1>
        <div className="flex gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="Search by Name or Roll No..." 
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Button variant="secondary" onClick={() => setShowFilters(!showFilters)} className={showFilters ? 'bg-gray-200' : ''}>
            <Filter size={18} />
          </Button>
          <Button onClick={openAdd}><Plus size={18} /> Add Student</Button>
        </div>
      </div>

      {showFilters && (
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm mb-6 animate-in slide-in-from-top-2">
          <div className="flex justify-between items-center mb-4">
             <h3 className="font-semibold text-gray-700 flex items-center gap-2"><Filter size={16}/> Advanced Filters</h3>
             <button onClick={resetFilters} className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1"><RotateCcw size={14}/> Reset All</button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            <div>
               <label className="block text-xs font-medium text-gray-500 mb-1">Branch</label>
               <select value={filterBranch} onChange={(e) => setFilterBranch(e.target.value)} className="w-full p-2 border border-gray-300 rounded-lg text-sm focus:border-blue-500 outline-none">
                 <option value="All">All Branches</option>
                 {['CSE', 'ECE', 'MECH', 'CIVIL', 'EEE', 'IT'].map(b => <option key={b} value={b}>{b}</option>)}
               </select>
            </div>
            <div>
               <label className="block text-xs font-medium text-gray-500 mb-1">Status</label>
               <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="w-full p-2 border border-gray-300 rounded-lg text-sm focus:border-blue-500 outline-none">
                 <option value="All">All Statuses</option>
                 <option value="Placed">Placed</option>
                 <option value="Unplaced">Unplaced</option>
                 <option value="Opted Out">Opted Out</option>
               </select>
            </div>
            <div>
               <label className="block text-xs font-medium text-gray-500 mb-1">Min CGPA</label>
               <input type="number" min="0" max="10" step="0.1" value={minCgpa} onChange={(e) => setMinCgpa(e.target.value)} className="w-full p-2 border border-gray-300 rounded-lg text-sm focus:border-blue-500 outline-none" placeholder="0.0" />
            </div>
            <div>
               <label className="block text-xs font-medium text-gray-500 mb-1">Max CGPA</label>
               <input type="number" min="0" max="10" step="0.1" value={maxCgpa} onChange={(e) => setMaxCgpa(e.target.value)} className="w-full p-2 border border-gray-300 rounded-lg text-sm focus:border-blue-500 outline-none" placeholder="10.0" />
            </div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Name / Roll No</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Branch</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">CGPA</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Status</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredStudents.map(student => (
                <tr key={student.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-medium text-gray-900">{student.name}</div>
                    <div className="text-xs text-gray-500">{student.rollNo}</div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">{student.branch}</td>
                  <td className="px-6 py-4 text-sm text-gray-600 font-medium">{student.cgpa}</td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
                      ${student.status === 'Placed' ? 'bg-green-100 text-green-800' : 
                        student.status === 'Unplaced' ? 'bg-yellow-100 text-yellow-800' : 'bg-gray-100 text-gray-800'}`}>
                      {student.status}
                    </span>
                    {student.company && <div className="text-xs text-gray-500 mt-1">{student.company}</div>}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <button onClick={() => openEdit(student)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"><Edit2 size={16} /></button>
                      <button onClick={() => handleDelete(student.id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors"><Trash2 size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredStudents.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-gray-400">
                    No students found matching your filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <StudentModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSave={handleSave} 
        initialData={editingStudent} 
      />
    </div>
  );
};

const AdminDrivesView = ({ drives, setDrives }: { drives: Drive[], setDrives: (d: Drive[]) => void }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  
  // Filter States
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [minCgpa, setMinCgpa] = useState('');
  const [maxCgpa, setMaxCgpa] = useState('');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDrive, setEditingDrive] = useState<Drive | null>(null);

  const filteredDrives = useMemo(() => {
    return drives.filter(d => {
      const matchesSearch = d.companyName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                            d.role.toLowerCase().includes(searchTerm.toLowerCase());
      
      const driveDate = new Date(d.date);
      const start = fromDate ? new Date(fromDate) : null;
      const end = toDate ? new Date(toDate) : null;
      
      const matchesDate = (!start || driveDate >= start) && (!end || driveDate <= end);
      const matchesMinCgpa = minCgpa === '' || d.eligibilityCgpa >= parseFloat(minCgpa);
      const matchesMaxCgpa = maxCgpa === '' || d.eligibilityCgpa <= parseFloat(maxCgpa);

      return matchesSearch && matchesDate && matchesMinCgpa && matchesMaxCgpa;
    });
  }, [drives, searchTerm, fromDate, toDate, minCgpa, maxCgpa]);

  const resetFilters = () => {
    setFromDate('');
    setToDate('');
    setMinCgpa('');
    setMaxCgpa('');
    setSearchTerm('');
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this drive?')) {
      const updated = drives.filter(d => d.id !== id);
      setDrives(updated);
      db.saveDrives(updated);
    }
  };

  const handleSave = (drive: Drive) => {
    let updated;
    if (editingDrive) {
      updated = drives.map(d => d.id === drive.id ? drive : d);
    } else {
      updated = [...drives, drive];
    }
    setDrives(updated);
    db.saveDrives(updated);
    setEditingDrive(null);
  };

  const openEdit = (drive: Drive) => {
    setEditingDrive(drive);
    setIsModalOpen(true);
  };

  const openAdd = () => {
    setEditingDrive(null);
    setIsModalOpen(true);
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <h1 className="text-2xl font-bold text-gray-800">Company Drives</h1>
        <div className="flex gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="Search companies..." 
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Button variant="secondary" onClick={() => setShowFilters(!showFilters)} className={showFilters ? 'bg-gray-200' : ''}>
            <Filter size={18} />
          </Button>
          <Button onClick={openAdd}><Plus size={18} /> Add Drive</Button>
        </div>
      </div>

      {showFilters && (
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm mb-6 animate-in slide-in-from-top-2">
           <div className="flex justify-between items-center mb-4">
             <h3 className="font-semibold text-gray-700 flex items-center gap-2"><Filter size={16}/> Advanced Filters</h3>
             <button onClick={resetFilters} className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1"><RotateCcw size={14}/> Reset All</button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
             <div>
               <label className="block text-xs font-medium text-gray-500 mb-1">From Date</label>
               <div className="relative">
                 <Calendar className="absolute left-2.5 top-2.5 text-gray-400 w-4 h-4"/>
                 <input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} className="w-full pl-9 p-2 border border-gray-300 rounded-lg text-sm focus:border-blue-500 outline-none" />
               </div>
             </div>
             <div>
               <label className="block text-xs font-medium text-gray-500 mb-1">To Date</label>
               <div className="relative">
                 <Calendar className="absolute left-2.5 top-2.5 text-gray-400 w-4 h-4"/>
                 <input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} className="w-full pl-9 p-2 border border-gray-300 rounded-lg text-sm focus:border-blue-500 outline-none" />
               </div>
             </div>
             <div>
               <label className="block text-xs font-medium text-gray-500 mb-1">Min Eligibility CGPA</label>
               <input type="number" min="0" max="10" step="0.1" value={minCgpa} onChange={(e) => setMinCgpa(e.target.value)} className="w-full p-2 border border-gray-300 rounded-lg text-sm focus:border-blue-500 outline-none" placeholder="0.0" />
            </div>
            <div>
               <label className="block text-xs font-medium text-gray-500 mb-1">Max Eligibility CGPA</label>
               <input type="number" min="0" max="10" step="0.1" value={maxCgpa} onChange={(e) => setMaxCgpa(e.target.value)} className="w-full p-2 border border-gray-300 rounded-lg text-sm focus:border-blue-500 outline-none" placeholder="10.0" />
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredDrives.map(drive => (
          <div key={drive.id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-lg font-bold text-gray-900">{drive.companyName}</h3>
                <p className="text-sm text-gray-500 font-medium">{drive.role}</p>
              </div>
              <div className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-xs font-bold">
                {drive.ctc}
              </div>
            </div>
            
            <div className="space-y-2 mb-6">
              <div className="flex items-center text-sm text-gray-600 gap-2">
                <CheckCircle2 size={16} className="text-green-500" />
                <span>Min CGPA: {drive.eligibilityCgpa}</span>
              </div>
              <div className="flex items-center text-sm text-gray-600 gap-2">
                <Briefcase size={16} className="text-gray-400" />
                <span>Date: {drive.date}</span>
              </div>
              <div className="flex items-center text-sm text-gray-600 gap-2">
                <XCircle size={16} className="text-red-400" />
                <span>Deadline: {drive.deadline}</span>
              </div>
            </div>

            <div className="flex gap-2 pt-4 border-t border-gray-100">
              <button 
                onClick={() => openEdit(drive)}
                className="flex-1 px-3 py-2 text-sm font-medium text-gray-700 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
              >
                Edit
              </button>
              <button 
                onClick={() => handleDelete(drive.id)}
                className="px-3 py-2 text-red-600 bg-red-50 rounded-lg hover:bg-red-100 transition-colors"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))}
        {filteredDrives.length === 0 && (
          <div className="col-span-full text-center py-10 bg-white rounded-xl border border-dashed border-gray-300">
             <p className="text-gray-400">No placement drives found matching your filters.</p>
          </div>
        )}
      </div>

      <DriveModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSave={handleSave} 
        initialData={editingDrive} 
      />
    </div>
  );
};

// --- Student Views ---

const StudentProfileView = ({ student, onUpdate }: { student: Student, onUpdate: (s: Student) => void }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    email: student.email,
    phone: student.phone
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdate({ ...student, ...formData });
    setIsEditing(false);
  };

  return (
    <div className="max-w-4xl mx-auto animate-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between mb-6">
         <h1 className="text-2xl font-bold text-gray-800">My Profile</h1>
      </div>
      
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 p-8 text-white">
          <div className="flex flex-col sm:flex-row items-center gap-6">
            <div className="w-24 h-24 rounded-full bg-white/20 flex items-center justify-center text-4xl font-bold backdrop-blur-sm border-4 border-white/30 shadow-lg">
              {student.name.charAt(0)}
            </div>
            <div className="text-center sm:text-left">
              <h2 className="text-3xl font-bold">{student.name}</h2>
              <div className="flex flex-wrap gap-3 mt-2 justify-center sm:justify-start text-blue-100">
                 <span className="flex items-center gap-1 bg-white/10 px-3 py-1 rounded-full text-sm"><UserCircle size={14}/> {student.rollNo}</span>
                 <span className="flex items-center gap-1 bg-white/10 px-3 py-1 rounded-full text-sm"><Briefcase size={14}/> {student.branch}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="p-8">
            {/* Status Section */}
             <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
                <div className="p-5 bg-gray-50 rounded-xl border border-gray-100 text-center hover:bg-gray-100 transition-colors">
                    <p className="text-sm font-medium text-gray-500 mb-1">Current CGPA</p>
                    <p className="text-3xl font-bold text-gray-900">{student.cgpa}</p>
                </div>
                 <div className="p-5 bg-gray-50 rounded-xl border border-gray-100 text-center hover:bg-gray-100 transition-colors">
                    <p className="text-sm font-medium text-gray-500 mb-1">Status</p>
                    <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-bold mt-1
                      ${student.status === 'Placed' ? 'bg-green-100 text-green-700' : 
                        student.status === 'Unplaced' ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-100 text-gray-700'}`}>
                      {student.status}
                    </div>
                </div>
                 <div className="p-5 bg-gray-50 rounded-xl border border-gray-100 text-center hover:bg-gray-100 transition-colors">
                    <p className="text-sm font-medium text-gray-500 mb-1">Company</p>
                    <p className="text-xl font-bold text-gray-900 text-ellipsis overflow-hidden">{student.company || '-'}</p>
                </div>
             </div>

            {/* Contact Details Form */}
            <div className="border-t border-gray-100 pt-8">
              <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2"><Mail size={20} className="text-blue-500"/> Contact Information</h3>
                  {!isEditing && (
                      <Button variant="secondary" onClick={() => setIsEditing(true)} className="text-sm">
                          <Edit2 size={16} /> Update Contact
                      </Button>
                  )}
              </div>

              {isEditing ? (
                  <form onSubmit={handleSave} className="bg-blue-50/50 p-6 rounded-xl border border-blue-100 animate-in fade-in">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <Input 
                            label="Email Address" 
                            type="email" 
                            value={formData.email} 
                            onChange={(e: any) => setFormData({...formData, email: e.target.value})} 
                            required 
                            icon={Mail}
                        />
                        <Input 
                            label="Phone Number" 
                            type="tel" 
                            value={formData.phone} 
                            onChange={(e: any) => setFormData({...formData, phone: e.target.value})} 
                            required 
                            icon={Phone}
                        />
                      </div>
                      <div className="flex justify-end gap-3 mt-6">
                          <Button variant="secondary" onClick={() => { setIsEditing(false); setFormData({ email: student.email, phone: student.phone }); }}>Cancel</Button>
                          <Button variant="primary" type="submit"><Save size={16} /> Save Changes</Button>
                      </div>
                  </form>
              ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="p-4 rounded-lg bg-gray-50 border border-gray-100">
                          <p className="text-xs font-semibold uppercase text-gray-400 mb-1">Email Address</p>
                          <p className="font-medium text-gray-900 flex items-center gap-2">
                              {student.email}
                          </p>
                      </div>
                      <div className="p-4 rounded-lg bg-gray-50 border border-gray-100">
                          <p className="text-xs font-semibold uppercase text-gray-400 mb-1">Phone Number</p>
                          <p className="font-medium text-gray-900 flex items-center gap-2">
                               {student.phone}
                          </p>
                      </div>
                  </div>
              )}
            </div>
        </div>
      </div>
    </div>
  );
};

const StudentDrivesView = ({ drives, student, onUpdate }: { drives: Drive[], student: Student, onUpdate: (s: Student) => void }) => {
  const drivesList = useMemo(() => {
      // Return all drives, but calculate eligibility and applied status
      return drives.map(d => ({
        ...d,
        isEligible: student.cgpa >= d.eligibilityCgpa,
        isApplied: (student.appliedDrives || []).includes(d.id)
      }));
  }, [drives, student]);

  const handleApply = (driveId: string) => {
    if (confirm('Are you sure you want to apply for this drive?')) {
       const currentApplied = student.appliedDrives || [];
       const updatedStudent = { 
         ...student, 
         appliedDrives: [...currentApplied, driveId] 
       };
       onUpdate(updatedStudent);
    }
  };

  return (
    <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
       <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">Placement Drives</h1>
       </div>
       
       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {drivesList.map(drive => (
            <div key={drive.id} className={`bg-white rounded-xl shadow-sm border p-6 transition-all ${drive.isApplied ? 'border-blue-200 ring-1 ring-blue-100' : drive.isEligible ? 'border-green-200 ring-1 ring-green-100' : 'border-gray-200 opacity-75'}`}>
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-bold text-gray-900">{drive.companyName}</h3>
                  <p className="text-sm text-gray-500 font-medium">{drive.role}</p>
                </div>
                <div className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-xs font-bold">
                  {drive.ctc}
                </div>
              </div>

               <div className="space-y-2 mb-6">
                 <div className="flex items-center text-sm gap-2">
                    <CheckCircle2 size={16} className={drive.isEligible ? "text-green-500" : "text-red-400"} />
                    <span className={drive.isEligible ? "text-gray-700 font-medium" : "text-gray-500"}>
                        Min CGPA: {drive.eligibilityCgpa} 
                        {!drive.isEligible && <span className="text-red-500 text-xs ml-1">(Not Eligible)</span>}
                    </span>
                 </div>
                 <div className="flex items-center text-sm text-gray-600 gap-2">
                    <Briefcase size={16} className="text-gray-400" />
                    <span>Date: {drive.date}</span>
                 </div>
                 <div className="flex items-center text-sm text-gray-600 gap-2">
                    <XCircle size={16} className="text-red-400" />
                    <span>Deadline: {drive.deadline}</span>
                 </div>
               </div>
               
               {drive.isApplied ? (
                  <button disabled className="w-full py-2 bg-blue-50 text-blue-600 border border-blue-200 rounded-lg font-medium cursor-not-allowed flex items-center justify-center gap-2">
                    <Check size={18} /> Applied
                  </button>
               ) : drive.isEligible ? (
                   <button 
                     onClick={() => handleApply(drive.id)}
                     className="w-full py-2 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition-colors shadow-sm shadow-green-200">
                     Apply Now
                   </button>
               ) : (
                   <button disabled className="w-full py-2 bg-gray-100 text-gray-400 rounded-lg font-medium cursor-not-allowed">
                     Not Eligible
                   </button>
               )}
            </div>
          ))}
          {drivesList.length === 0 && <p className="text-gray-500 col-span-full">No active drives at the moment.</p>}
       </div>
    </div>
  )
}

// --- Main App Component ---

const App = () => {
  const [userRole, setUserRole] = useState<UserRole>(null);
  const [currentUser, setCurrentUser] = useState<Student | null>(null);
  const [adminView, setAdminView] = useState<AdminViewState>('dashboard');
  const [studentView, setStudentView] = useState<StudentViewState>('profile');

  // Global State for Data
  const [students, setStudents] = useState<Student[]>([]);
  const [drives, setDrives] = useState<Drive[]>([]);

  // Load Initial Data
  useEffect(() => {
    setStudents(db.getStudents());
    setDrives(db.getDrives());
  }, []);

  const handleLogin = (role: UserRole, user?: any) => {
    setUserRole(role);
    if (role === 'student' && user) setCurrentUser(user);
  };

  const handleLogout = () => {
    setUserRole(null);
    setCurrentUser(null);
    setAdminView('dashboard');
    setStudentView('profile');
  };

  const handleStudentUpdate = (updatedStudent: Student) => {
     // Update current user state
     setCurrentUser(updatedStudent);
     // Update global students list
     const updatedList = students.map(s => s.id === updatedStudent.id ? updatedStudent : s);
     setStudents(updatedList);
     // Persist to DB
     db.saveStudents(updatedList);
  }

  // If not logged in, show Login View
  if (!userRole) {
    return <LoginView onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen flex flex-col font-sans text-gray-900 bg-gray-50">
      {/* Navigation Bar */}
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-30 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="bg-blue-600 p-2 rounded-lg">
                <Briefcase className="w-6 h-6 text-white" />
              </div>
              <div>
                <span className="text-lg font-bold text-gray-900 tracking-tight block leading-none">Placement Cell</span>
                <span className="text-xs text-gray-500 font-medium tracking-wide">MANAGEMENT SYSTEM</span>
              </div>
            </div>

            <div className="flex items-center gap-4">
              {/* Desktop Menu */}
              <div className="hidden md:flex items-center gap-1 bg-gray-100/50 p-1 rounded-lg">
                {userRole === 'admin' ? (
                  <>
                    <button 
                      onClick={() => setAdminView('dashboard')}
                      className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${adminView === 'dashboard' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-200/50'}`}
                    >
                      Dashboard
                    </button>
                    <button 
                      onClick={() => setAdminView('students')}
                      className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${adminView === 'students' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-200/50'}`}
                    >
                      Students
                    </button>
                    <button 
                      onClick={() => setAdminView('drives')}
                      className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${adminView === 'drives' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-200/50'}`}
                    >
                      Drives
                    </button>
                  </>
                ) : (
                  <>
                    <button 
                      onClick={() => setStudentView('profile')}
                      className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${studentView === 'profile' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-200/50'}`}
                    >
                      My Profile
                    </button>
                    <button 
                      onClick={() => setStudentView('drives')}
                      className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${studentView === 'drives' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-200/50'}`}
                    >
                      Drives
                    </button>
                  </>
                )}
              </div>

              <div className="w-px h-6 bg-gray-200 mx-2 hidden md:block"></div>

              <div className="flex items-center gap-3">
                 <div className="text-right hidden sm:block">
                    <p className="text-sm font-semibold text-gray-900">{userRole === 'admin' ? 'Administrator' : currentUser?.name}</p>
                    <p className="text-xs text-gray-500">{userRole === 'admin' ? 'Admin Access' : currentUser?.rollNo}</p>
                 </div>
                 <button 
                  onClick={handleLogout}
                  className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  title="Logout"
                >
                  <LogOut size={20} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {userRole === 'admin' ? (
          <div className="animate-in fade-in duration-300">
            {adminView === 'dashboard' && <AdminDashboardView students={students} drives={drives} />}
            {adminView === 'students' && <AdminStudentsView students={students} setStudents={(newStudents) => {
              setStudents(newStudents);
              db.saveStudents(newStudents);
            }} />}
            {adminView === 'drives' && <AdminDrivesView drives={drives} setDrives={(newDrives) => {
              setDrives(newDrives);
              db.saveDrives(newDrives);
            }} />}
          </div>
        ) : (
          <div className="animate-in fade-in duration-300">
            {studentView === 'profile' && currentUser && (
              <StudentProfileView student={currentUser} onUpdate={handleStudentUpdate} />
            )}
            {studentView === 'drives' && currentUser && (
              <StudentDrivesView drives={drives} student={currentUser} onUpdate={handleStudentUpdate} />
            )}
          </div>
        )}
      </main>
    </div>
  );
};

const root = createRoot(document.getElementById('root')!);
root.render(<App />);
