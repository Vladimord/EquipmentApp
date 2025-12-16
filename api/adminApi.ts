import { api } from '../api/api';

export interface AdminUser {
  id: string;
  userName: string;
  email: string;
  fullName?: string;
  roles: string[];
}

export const adminApi = {
  getUsers: async (): Promise<AdminUser[]> => {
    const res = await api.get('/Administration/getusers');
    return res.data;
  },

  getRoles: async (): Promise<string[]> => {
    const res = await api.get('/Administration/roles');
    return res.data;
  },

  setRole: async (userId: string, roleName: string): Promise<void> => {
    await api.post('/Administration/setuserrole', {
      userId,
      roleName,
    });
  },
};