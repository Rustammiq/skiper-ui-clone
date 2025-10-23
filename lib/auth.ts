// lib/auth.ts
export interface User {
  id: string;
  name: string;
  email: string;
  password: string; // In een echte app zou je dit hashen
  createdAt: string;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
}

class AuthService {
  private readonly STORAGE_KEY = 'skiper_users';
  private readonly CURRENT_USER_KEY = 'skiper_current_user';

  // Get all users from localStorage
  private getUsers(): User[] {
    if (typeof window === 'undefined') return [];
    const users = localStorage.getItem(this.STORAGE_KEY);
    return users ? JSON.parse(users) : [];
  }

  // Save users to localStorage
  private saveUsers(users: User[]): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(users));
  }

  // Generate unique ID
  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  // Register a new user
  async register(name: string, email: string, password: string): Promise<{ success: boolean; message: string; user?: User }> {
    try {
      const users = this.getUsers();
      
      // Check if user already exists
      const existingUser = users.find(user => user.email === email);
      if (existingUser) {
        return { success: false, message: 'Een gebruiker met dit e-mailadres bestaat al.' };
      }

      // Create new user
      const newUser: User = {
        id: this.generateId(),
        name,
        email,
        password, // In een echte app zou je dit hashen
        createdAt: new Date().toISOString(),
      };

      // Save user
      users.push(newUser);
      this.saveUsers(users);

      // Auto-login after registration
      this.setCurrentUser(newUser);

      return { 
        success: true, 
        message: 'Account succesvol aangemaakt! Je bent nu ingelogd.',
        user: newUser 
      };
    } catch (error) {
      return { success: false, message: 'Er is een fout opgetreden bij het aanmaken van je account.' };
    }
  }

  // Login user
  async login(email: string, password: string): Promise<{ success: boolean; message: string; user?: User }> {
    try {
      const users = this.getUsers();
      const user = users.find(u => u.email === email && u.password === password);

      if (!user) {
        return { success: false, message: 'Ongeldig e-mailadres of wachtwoord.' };
      }

      this.setCurrentUser(user);
      return { 
        success: true, 
        message: 'Succesvol ingelogd!',
        user 
      };
    } catch (error) {
      return { success: false, message: 'Er is een fout opgetreden bij het inloggen.' };
    }
  }

  // Logout user
  logout(): void {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(this.CURRENT_USER_KEY);
  }

  // Get current user
  getCurrentUser(): User | null {
    if (typeof window === 'undefined') return null;
    const user = localStorage.getItem(this.CURRENT_USER_KEY);
    return user ? JSON.parse(user) : null;
  }

  // Set current user
  private setCurrentUser(user: User): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(this.CURRENT_USER_KEY, JSON.stringify(user));
  }

  // Check if user is authenticated
  isAuthenticated(): boolean {
    return this.getCurrentUser() !== null;
  }

  // Get auth state
  getAuthState(): AuthState {
    const user = this.getCurrentUser();
    return {
      user,
      isAuthenticated: user !== null,
    };
  }
}

export const authService = new AuthService();
