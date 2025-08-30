import { User } from './DatabaseService';

export interface StudentImportData {
  rollNumber: string;
  fullName: string;
  branch: string;
  dateOfBirth: string;
  mobileNumber: string;
  emailAddress: string;
  password: string;
}

export class FileService {
  static async downloadTemplate(): Promise<void> {
    try {
      // For now, just show a success message
      // In a real implementation, this would create and download a file
      console.log('Template download requested');
      
      // Return success without actual file operations for now
      return Promise.resolve();
    } catch (error) {
      console.error('Error downloading template:', error);
      throw new Error('Failed to download template');
    }
  }

  static async importStudentsFromExcel(): Promise<StudentImportData[]> {
    try {
      // Return sample data for demonstration
      const sampleStudents: StudentImportData[] = [
        {
          rollNumber: 'CS003',
          fullName: 'Test Student 1',
          branch: 'Computer Science Engineering',
          dateOfBirth: '01/01/2000',
          mobileNumber: '9876543215',
          emailAddress: 'test1@student.tit.com',
          password: 'student123',
        },
        {
          rollNumber: 'IT003',
          fullName: 'Test Student 2',
          branch: 'Information Technology',
          dateOfBirth: '02/02/2001',
          mobileNumber: '9876543216',
          emailAddress: 'test2@student.tit.com',
          password: 'student123',
        },
        {
          rollNumber: 'CS004',
          fullName: 'Test Student 3',
          branch: 'Computer Science Engineering',
          dateOfBirth: '03/03/2002',
          mobileNumber: '9876543217',
          emailAddress: 'test3@student.tit.com',
          password: 'student123',
        },
      ];

      console.log('Import students requested');
      return sampleStudents;
    } catch (error) {
      console.error('Error importing students:', error);
      throw new Error('Failed to import students from Excel file');
    }
  }

  static validateStudentData(student: StudentImportData): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    // Required fields
    if (!student.rollNumber) errors.push('Roll number is required');
    if (!student.fullName) errors.push('Full name is required');
    if (!student.branch) errors.push('Branch is required');
    if (!student.mobileNumber) errors.push('Mobile number is required');
    if (!student.emailAddress) errors.push('Email address is required');
    if (!student.password) errors.push('Password is required');

    // Validation rules
    if (student.mobileNumber && !/^\d{10}$/.test(student.mobileNumber)) {
      errors.push('Mobile number must be 10 digits');
    }

    if (student.emailAddress && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(student.emailAddress)) {
      errors.push('Invalid email address format');
    }

    if (student.password && student.password.length < 6) {
      errors.push('Password must be at least 6 characters');
    }

    if (student.dateOfBirth && !/^\d{2}\/\d{2}\/\d{4}$/.test(student.dateOfBirth)) {
      errors.push('Date of birth must be in DD/MM/YYYY format');
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  static convertToUser(student: StudentImportData): Omit<User, 'id' | 'createdAt' | 'lastLogin'> {
    return {
      username: student.rollNumber.toLowerCase(),
      password: student.password,
      fullName: student.fullName,
      department: student.branch,
      year: '2024',
      semester: '1st Semester', // Default semester for imported students
      enrollmentNo: student.rollNumber,
      mobileNo: student.mobileNumber,
      email: student.emailAddress,
      role: 'student',
    };
  }
} 