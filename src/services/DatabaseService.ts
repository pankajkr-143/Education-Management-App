import AsyncStorage from '@react-native-async-storage/async-storage';

export interface User {
  id: number;
  username: string;
  password: string;
  fullName: string;
  department: string;
  year: string;
  semester: string; // Added semester field
  enrollmentNo: string;
  mobileNo: string;
  email: string;
  role: 'student' | 'admin';
  createdAt: string;
  lastLogin: string;
}

export interface Student {
  id: number;
  name: string;
  rollNo: string;
  branch: string;
  dateOfBirth: string;
  password: string;
  username: string;
  fullName: string;
  department: string;
  year: string;
  semester: string; // Added semester field
  role: 'student';
  enrollmentNo: string;
  mobileNo: string;
  email: string;
  createdAt: string;
  lastLogin: string;
}

export interface Notice {
  id: number;
  title: string;
  content: string;
  priority: 'low' | 'medium' | 'high';
  createdAt: string;
  isActive: boolean;
}

export interface Attendance {
  id: number;
  userId: number;
  date: string;
  status: 'present' | 'absent' | 'halfday' | 'holiday';
  createdAt: string;
}

export interface Task {
  id: number;
  title: string;
  description: string;
  dueDate: string;
  status: 'pending' | 'in-progress' | 'completed';
  priority: 'low' | 'medium' | 'high';
  assignedTo: string; // roll number
  week: number;
  createdAt: string;
}

export interface TimeTable {
  id: number;
  day: string;
  period: number;
  subject: string;
  teacher: string;
  room: string;
  timeSlot: string;
  branch: string;
  year: string;
}

export interface Fee {
  id: number;
  category: string;
  amount: number;
  dueAmount: number;
  studentRollNo: string; // Changed from studentId to studentRollNo
  status: 'paid' | 'pending' | 'overdue';
  dueDate: string;
  createdAt: string;
}

export interface SemesterPeriod {
  id: number;
  name: string;
  startDate: string;
  endDate: string;
  semester: string; // Which semester this period belongs to (1st, 2nd, 3rd, etc.)
  isActive: boolean;
  createdAt: string;
}

class DatabaseService {
  private isInitialized = false;

  async initDatabase(): Promise<void> {
    if (this.isInitialized) return;

    try {
      // Check if database has been initialized before
      const isFirstRun = await AsyncStorage.getItem('databaseInitialized');
      
      if (!isFirstRun) {
        // Only clear data on first run, no sample data
        console.log('First time initialization - setting up clean database');
        await this.clearAllData();
        await this.insertAdminUser(); // Only create admin user
        await AsyncStorage.setItem('databaseInitialized', 'true');
      } else {
        console.log('Database already initialized - preserving existing data');
      }

      this.isInitialized = true;
    } catch (error) {
      console.error('Database initialization error:', error);
      throw error;
    }
  }

  async clearAllData(): Promise<void> {
    try {
      await AsyncStorage.multiRemove([
        'users',
        'notices',
        'attendance',
        'tasks',
        'timeTable',
        'fees',
        'user', // Clear stored user session
        'databaseInitialized' // Clear initialization flag
      ]);
      this.isInitialized = false;
      console.log('All data cleared successfully');
    } catch (error) {
      console.error('Error clearing all data:', error);
      throw error;
    }
  }

  async resetDatabase(): Promise<void> {
    try {
      await this.clearAllData();
      await this.insertAdminUser(); // Only create admin user, no sample data
      await AsyncStorage.setItem('databaseInitialized', 'true');
      console.log('Database reset successfully with clean data');
    } catch (error) {
      console.error('Error resetting database:', error);
      throw error;
    }
  }

  private async insertAdminUser(): Promise<void> {
    try {
      // Only create admin user
      const users: User[] = [
        {
          id: 1,
          username: 'admin',
          password: 'admin123',
          fullName: 'Administrator',
          department: 'Administration',
          year: '2024',
          semester: 'N/A',
          enrollmentNo: 'ADMIN001',
          mobileNo: '9876543210',
          email: 'admin@tit.com',
          role: 'admin',
          createdAt: new Date().toISOString(),
          lastLogin: new Date().toISOString(),
        },
      ];

      // Save only admin user
      await AsyncStorage.setItem('users', JSON.stringify(users));

      console.log('Admin user created successfully');
    } catch (error) {
      console.error('Error creating admin user:', error);
      throw error;
    }
  }

  async authenticateUser(username: string, password: string): Promise<User | null> {
    try {
      const usersData = await AsyncStorage.getItem('users');
      if (!usersData) return null;

      const users: User[] = JSON.parse(usersData);
      const user = users.find(u => u.username === username && u.password === password);

      if (user) {
        // Update last login
        user.lastLogin = new Date().toISOString();
        await AsyncStorage.setItem('users', JSON.stringify(users));
        return user;
      }
      return null;
    } catch (error) {
      console.error('Authentication error:', error);
      throw error;
    }
  }

  async getUserById(id: number): Promise<User | null> {
    try {
      const usersData = await AsyncStorage.getItem('users');
      if (!usersData) return null;

      const users: User[] = JSON.parse(usersData);
      return users.find(u => u.id === id) || null;
    } catch (error) {
      console.error('Get user error:', error);
      throw error;
    }
  }

  async createUser(userData: Omit<User, 'id' | 'createdAt' | 'lastLogin'>): Promise<User> {
    try {
      const usersData = await AsyncStorage.getItem('users');
      const users: User[] = usersData ? JSON.parse(usersData) : [];

      const newUser: User = {
        ...userData,
        id: users.length + 1,
        createdAt: new Date().toISOString(),
        lastLogin: new Date().toISOString(),
      };

      users.push(newUser);
      await AsyncStorage.setItem('users', JSON.stringify(users));
      return newUser;
    } catch (error) {
      console.error('Create user error:', error);
      throw error;
    }
  }

  async getNotices(): Promise<Notice[]> {
    try {
      const noticesData = await AsyncStorage.getItem('notices');
      if (!noticesData) return [];

      const notices: Notice[] = JSON.parse(noticesData);
      return notices.filter(notice => notice.isActive);
    } catch (error) {
      console.error('Get notices error:', error);
      throw error;
    }
  }

  async createNotice(noticeData: Omit<Notice, 'id' | 'createdAt'>): Promise<Notice> {
    try {
      const noticesData = await AsyncStorage.getItem('notices');
      const notices: Notice[] = noticesData ? JSON.parse(noticesData) : [];

      const newNotice: Notice = {
        ...noticeData,
        id: notices.length + 1,
        createdAt: new Date().toISOString(),
      };

      notices.push(newNotice);
      await AsyncStorage.setItem('notices', JSON.stringify(notices));
      return newNotice;
    } catch (error) {
      console.error('Create notice error:', error);
      throw error;
    }
  }

  async deleteNotice(noticeId: number): Promise<void> {
    try {
      const noticesData = await AsyncStorage.getItem('notices');
      const notices: Notice[] = noticesData ? JSON.parse(noticesData) : [];
      
      const updatedNotices = notices.filter(notice => notice.id !== noticeId);
      await AsyncStorage.setItem('notices', JSON.stringify(updatedNotices));
    } catch (error) {
      console.error('Delete notice error:', error);
      throw error;
    }
  }

  async updateNotice(noticeId: number, updatedNoticeData: Partial<Notice>): Promise<Notice> {
    try {
      const noticesData = await AsyncStorage.getItem('notices');
      const notices: Notice[] = noticesData ? JSON.parse(noticesData) : [];
      
      const noticeIndex = notices.findIndex(notice => notice.id === noticeId);
      
      if (noticeIndex === -1) {
        throw new Error('Notice not found');
      }
      
      notices[noticeIndex] = {
        ...notices[noticeIndex],
        ...updatedNoticeData,
      };
      
      await AsyncStorage.setItem('notices', JSON.stringify(notices));
      return notices[noticeIndex];
    } catch (error) {
      console.error('Update notice error:', error);
      throw error;
    }
  }

  async getAttendanceByUserId(userId: number): Promise<Attendance[]> {
    try {
      const attendanceData = await AsyncStorage.getItem('attendance');
      if (!attendanceData) return [];

      const attendance: Attendance[] = JSON.parse(attendanceData);
      return attendance.filter(a => a.userId === userId);
    } catch (error) {
      console.error('Get attendance error:', error);
      throw error;
    }
  }

  async getAllAttendance(): Promise<Attendance[]> {
    try {
      const attendanceData = await AsyncStorage.getItem('attendance');
      if (!attendanceData) return [];

      const attendance: Attendance[] = JSON.parse(attendanceData);
      return attendance;
    } catch (error) {
      console.error('Get all attendance error:', error);
      throw error;
    }
  }

  async getTodayAttendance(): Promise<Attendance[]> {
    try {
      const attendanceData = await AsyncStorage.getItem('attendance');
      if (!attendanceData) return [];

      const attendance: Attendance[] = JSON.parse(attendanceData);
      const today = new Date().toISOString().split('T')[0];
      
      return attendance.filter(a => a.date === today);
    } catch (error) {
      console.error('Get today attendance error:', error);
      throw error;
    }
  }

  async markAttendance(attendanceData: Omit<Attendance, 'id' | 'createdAt'>): Promise<Attendance> {
    try {
      const existingAttendanceData = await AsyncStorage.getItem('attendance');
      const attendance: Attendance[] = existingAttendanceData ? JSON.parse(existingAttendanceData) : [];

      // Check if attendance already exists for this student on this date
      const existingAttendance = attendance.find(
        a => a.userId === attendanceData.userId && a.date === attendanceData.date
      );

      if (existingAttendance) {
        // Update existing attendance
        const updatedAttendance = {
          ...existingAttendance,
          status: attendanceData.status,
        };
        
        const updatedAttendanceList = attendance.map(a => 
          a.id === existingAttendance.id ? updatedAttendance : a
        );
        
        await AsyncStorage.setItem('attendance', JSON.stringify(updatedAttendanceList));
        console.log('Attendance updated successfully:', updatedAttendance);
        return updatedAttendance;
      } else {
        // Create new attendance
        const newAttendance: Attendance = {
          ...attendanceData,
          id: attendance.length > 0 ? Math.max(...attendance.map(a => a.id)) + 1 : 1,
          createdAt: new Date().toISOString(),
        };

        attendance.push(newAttendance);
        await AsyncStorage.setItem('attendance', JSON.stringify(attendance));
        console.log('Attendance saved successfully:', newAttendance);
        return newAttendance;
      }
    } catch (error) {
      console.error('Mark attendance error:', error);
      throw error;
    }
  }

  async updateAttendance(attendanceId: number, updates: Partial<Attendance>): Promise<Attendance> {
    try {
      const attendanceData = await AsyncStorage.getItem('attendance');
      const attendance: Attendance[] = attendanceData ? JSON.parse(attendanceData) : [];
      
      const attendanceIndex = attendance.findIndex(a => a.id === attendanceId);
      
      if (attendanceIndex === -1) {
        throw new Error('Attendance not found');
      }
      
      attendance[attendanceIndex] = {
        ...attendance[attendanceIndex],
        ...updates,
      };
      
      await AsyncStorage.setItem('attendance', JSON.stringify(attendance));
      console.log('Attendance updated successfully:', attendance[attendanceIndex]);
      return attendance[attendanceIndex];
    } catch (error) {
      console.error('Update attendance error:', error);
      throw error;
    }
  }

  async deleteAttendance(attendanceId: number): Promise<void> {
    try {
      const attendanceData = await AsyncStorage.getItem('attendance');
      const attendance: Attendance[] = attendanceData ? JSON.parse(attendanceData) : [];
      
      const updatedAttendance = attendance.filter(a => a.id !== attendanceId);
      await AsyncStorage.setItem('attendance', JSON.stringify(updatedAttendance));
      console.log('Attendance deleted successfully');
    } catch (error) {
      console.error('Delete attendance error:', error);
      throw error;
    }
  }

  async getTasks(): Promise<Task[]> {
    try {
      const tasksData = await AsyncStorage.getItem('tasks');
      if (!tasksData) return [];

      const tasks: Task[] = JSON.parse(tasksData);
      return tasks;
    } catch (error) {
      console.error('Get tasks error:', error);
      throw error;
    }
  }

  async createTask(taskData: Omit<Task, 'id' | 'createdAt'>): Promise<Task> {
    try {
      const tasksData = await AsyncStorage.getItem('tasks');
      const tasks: Task[] = tasksData ? JSON.parse(tasksData) : [];

      const newTask: Task = {
        ...taskData,
        id: tasks.length > 0 ? Math.max(...tasks.map(t => t.id)) + 1 : 1,
        createdAt: new Date().toISOString(),
      };

      tasks.push(newTask);
      await AsyncStorage.setItem('tasks', JSON.stringify(tasks));
      return newTask;
    } catch (error) {
      console.error('Create task error:', error);
      throw error;
    }
  }

  async updateTask(taskId: number, updates: Partial<Task>): Promise<Task> {
    try {
      const tasksData = await AsyncStorage.getItem('tasks');
      if (!tasksData) throw new Error('No tasks data found');

      const tasks: Task[] = JSON.parse(tasksData);
      const taskIndex = tasks.findIndex(task => task.id === taskId);
      
      if (taskIndex === -1) throw new Error('Task not found');

      tasks[taskIndex] = { ...tasks[taskIndex], ...updates };
      await AsyncStorage.setItem('tasks', JSON.stringify(tasks));
      return tasks[taskIndex];
    } catch (error) {
      console.error('Update task error:', error);
      throw error;
    }
  }

  async deleteTask(taskId: number): Promise<void> {
    try {
      const tasksData = await AsyncStorage.getItem('tasks');
      const tasks: Task[] = tasksData ? JSON.parse(tasksData) : [];
      
      const updatedTasks = tasks.filter(task => task.id !== taskId);
      await AsyncStorage.setItem('tasks', JSON.stringify(updatedTasks));
    } catch (error) {
      console.error('Delete task error:', error);
      throw error;
    }
  }

  async getTimeTable(branch?: string, year?: string): Promise<TimeTable[]> {
    try {
      const timeTableData = await AsyncStorage.getItem('timeTable');
      if (!timeTableData) return [];

      const timeTable: TimeTable[] = JSON.parse(timeTableData);
      if (branch && year) {
        return timeTable.filter(tt => tt.branch === branch && tt.year === year);
      }
      return timeTable;
    } catch (error) {
      console.error('Get time table error:', error);
      throw error;
    }
  }

  async createTimeTable(timeTableData: Omit<TimeTable, 'id'>): Promise<TimeTable> {
    try {
      const timeTableDataStorage = await AsyncStorage.getItem('timeTable');
      const timeTable: TimeTable[] = timeTableDataStorage ? JSON.parse(timeTableDataStorage) : [];

      const newTimeTable: TimeTable = {
        ...timeTableData,
        id: timeTable.length > 0 ? Math.max(...timeTable.map(tt => tt.id)) + 1 : 1,
      };

      timeTable.push(newTimeTable);
      await AsyncStorage.setItem('timeTable', JSON.stringify(timeTable));
      return newTimeTable;
    } catch (error) {
      console.error('Create time table error:', error);
      throw error;
    }
  }

  async updateTimeTable(timeTableId: number, updates: Partial<TimeTable>): Promise<TimeTable> {
    try {
      const timeTableData = await AsyncStorage.getItem('timeTable');
      if (!timeTableData) throw new Error('No time table data found');

      const timeTable: TimeTable[] = JSON.parse(timeTableData);
      const timeTableIndex = timeTable.findIndex(tt => tt.id === timeTableId);
      
      if (timeTableIndex === -1) throw new Error('Time table entry not found');

      timeTable[timeTableIndex] = { ...timeTable[timeTableIndex], ...updates };
      await AsyncStorage.setItem('timeTable', JSON.stringify(timeTable));
      return timeTable[timeTableIndex];
    } catch (error) {
      console.error('Update time table error:', error);
      throw error;
    }
  }

  async deleteTimeTable(timeTableId: number): Promise<void> {
    try {
      const timeTableData = await AsyncStorage.getItem('timeTable');
      const timeTable: TimeTable[] = timeTableData ? JSON.parse(timeTableData) : [];
      
      const updatedTimeTable = timeTable.filter(tt => tt.id !== timeTableId);
      await AsyncStorage.setItem('timeTable', JSON.stringify(updatedTimeTable));
    } catch (error) {
      console.error('Delete time table error:', error);
      throw error;
    }
  }

  async getFees(studentRollNo?: string): Promise<Fee[]> {
    try {
      const feesData = await AsyncStorage.getItem('fees');
      if (!feesData) return [];

      const fees: Fee[] = JSON.parse(feesData);
      if (studentRollNo) {
        return fees.filter(fee => fee.studentRollNo === studentRollNo);
      }
      return fees;
    } catch (error) {
      console.error('Get fees error:', error);
      throw error;
    }
  }

  async createFee(feeData: Omit<Fee, 'id' | 'createdAt'>): Promise<Fee> {
    try {
      const feesData = await AsyncStorage.getItem('fees');
      const fees: Fee[] = feesData ? JSON.parse(feesData) : [];

      const newFee: Fee = {
        ...feeData,
        id: fees.length > 0 ? Math.max(...fees.map(f => f.id)) + 1 : 1,
        createdAt: new Date().toISOString(),
      };

      fees.push(newFee);
      await AsyncStorage.setItem('fees', JSON.stringify(fees));
      return newFee;
    } catch (error) {
      console.error('Create fee error:', error);
      throw error;
    }
  }

  async updateFee(feeId: number, updates: Partial<Fee>): Promise<Fee> {
    try {
      const feesData = await AsyncStorage.getItem('fees');
      if (!feesData) throw new Error('No fees data found');

      const fees: Fee[] = JSON.parse(feesData);
      const feeIndex = fees.findIndex(fee => fee.id === feeId);
      
      if (feeIndex === -1) throw new Error('Fee not found');

      fees[feeIndex] = { ...fees[feeIndex], ...updates };
      await AsyncStorage.setItem('fees', JSON.stringify(fees));
      return fees[feeIndex];
    } catch (error) {
      console.error('Update fee error:', error);
      throw error;
    }
  }

  async deleteFee(feeId: number): Promise<void> {
    try {
      const feesData = await AsyncStorage.getItem('fees');
      const fees: Fee[] = feesData ? JSON.parse(feesData) : [];
      
      const updatedFees = fees.filter(fee => fee.id !== feeId);
      await AsyncStorage.setItem('fees', JSON.stringify(updatedFees));
    } catch (error) {
      console.error('Delete fee error:', error);
      throw error;
    }
  }

  async getAllUsers(): Promise<User[]> {
    try {
      const usersData = await AsyncStorage.getItem('users');
      if (!usersData) return [];

      const users: User[] = JSON.parse(usersData);
      return users;
    } catch (error) {
      console.error('Get all users error:', error);
      throw error;
    }
  }

  async updateUser(userId: number, updatedUserData: Partial<User>): Promise<User> {
    try {
      const users = await this.getAllUsers();
      const userIndex = users.findIndex(user => user.id === userId);
      
      if (userIndex === -1) {
        throw new Error('User not found');
      }
      
      const updatedUser = {
        ...users[userIndex],
        ...updatedUserData,
        id: userId, // Ensure ID doesn't change
      };
      
      users[userIndex] = updatedUser;
      await AsyncStorage.setItem('users', JSON.stringify(users));
      
      return updatedUser;
    } catch (error) {
      console.error('Error updating user:', error);
      throw error;
    }
  }

  async deleteUser(userId: number): Promise<void> {
    try {
      const usersData = await AsyncStorage.getItem('users');
      if (!usersData) return;

      const users: User[] = JSON.parse(usersData);
      const filteredUsers = users.filter(user => user.id !== userId);
      await AsyncStorage.setItem('users', JSON.stringify(filteredUsers));
    } catch (error) {
      console.error('Delete user error:', error);
      throw error;
    }
  }

  // Semester Period Management
  async getSemesterPeriods(): Promise<SemesterPeriod[]> {
    try {
      const data = await AsyncStorage.getItem('semesterPeriods');
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Get semester periods error:', error);
      return [];
    }
  }

  async createSemesterPeriod(periodData: Omit<SemesterPeriod, 'id' | 'createdAt'>): Promise<SemesterPeriod> {
    try {
      const periods = await this.getSemesterPeriods();
      const newId = periods.length > 0 ? Math.max(...periods.map(p => p.id)) + 1 : 1;
      const newPeriod: SemesterPeriod = {
        ...periodData,
        id: newId,
        createdAt: new Date().toISOString(),
      };
      
      periods.push(newPeriod);
      await AsyncStorage.setItem('semesterPeriods', JSON.stringify(periods));
      return newPeriod;
    } catch (error) {
      console.error('Create semester period error:', error);
      throw error;
    }
  }

  async updateSemesterPeriod(periodId: number, updates: Partial<SemesterPeriod>): Promise<SemesterPeriod> {
    try {
      const periods = await this.getSemesterPeriods();
      const periodIndex = periods.findIndex(p => p.id === periodId);
      if (periodIndex === -1) throw new Error('Semester period not found');
      
      periods[periodIndex] = { ...periods[periodIndex], ...updates };
      await AsyncStorage.setItem('semesterPeriods', JSON.stringify(periods));
      return periods[periodIndex];
    } catch (error) {
      console.error('Update semester period error:', error);
      throw error;
    }
  }

  async deleteSemesterPeriod(periodId: number): Promise<void> {
    try {
      const periods = await this.getSemesterPeriods();
      const updatedPeriods = periods.filter(p => p.id !== periodId);
      await AsyncStorage.setItem('semesterPeriods', JSON.stringify(updatedPeriods));
    } catch (error) {
      console.error('Delete semester period error:', error);
      throw error;
    }
  }

  async getActiveSemesterPeriod(): Promise<SemesterPeriod | null> {
    try {
      const periods = await this.getSemesterPeriods();
      return periods.find(p => p.isActive) || null;
    } catch (error) {
      console.error('Get active semester period error:', error);
      return null;
    }
  }

  async getSemesterPeriodBySemester(semester: string): Promise<SemesterPeriod | null> {
    try {
      const periods = await this.getSemesterPeriods();
      return periods.find(p => p.semester === semester && p.isActive) || null;
    } catch (error) {
      console.error('Get semester period by semester error:', error);
      return null;
    }
  }

  async getAttendanceByUserIdInSemester(userId: number, semesterPeriod: SemesterPeriod): Promise<Attendance[]> {
    try {
      const allAttendance = await this.getAttendanceByUserId(userId);
      const startDate = new Date(semesterPeriod.startDate);
      const endDate = new Date(semesterPeriod.endDate);
      
      return allAttendance.filter(attendance => {
        const attendanceDate = new Date(attendance.date);
        return attendanceDate >= startDate && attendanceDate <= endDate;
      });
    } catch (error) {
      console.error('Get attendance in semester error:', error);
      return [];
    }
  }

  async closeDatabase(): Promise<void> {
    // AsyncStorage doesn't need explicit closing
  }
}

export default new DatabaseService(); 