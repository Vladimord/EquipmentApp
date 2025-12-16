// src/pages/Admin/UserManagement.tsx
import { useState, useEffect } from 'react';
import { Box, Typography, CircularProgress, Alert, Paper } from '@mui/material';
import { adminApi } from '../../api/adminApi';

const API_URL = 'https://localhost:7195';

export default function UserManagement() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadUsers = async () => {
  try {
    console.log('Делаю запрос на:', `${API_URL}/Administration/getusers`);
    const data = await adminApi.getUsers();
    console.log('Получил данные:', data);
    setUsers(data);
  } catch (err: any) {
    console.error('Ошибка:', err);
    console.error('URL был:', err.config?.url);
    setError('Не удалось загрузить пользователей');
  } finally {
    setLoading(false);
  }
};

    loadUsers();
  }, []);

  if (loading) {
    return (
      <Box sx={{ p: 3, textAlign: 'center' }}>
        <CircularProgress />
        <Typography sx={{ mt: 2 }}>Загрузка пользователей...</Typography>
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error">{error}</Alert>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>
        Список пользователей (тест)
      </Typography>

      {users.length === 0 ? (
        <Paper sx={{ p: 3, bgcolor: 'warning.light', color: 'warning.contrastText' }}>
          <Typography>Пользователей не найдено (или пустой ответ от сервера)</Typography>
        </Paper>
      ) : (
        <Box>
          <Typography variant="body1" gutterBottom>
            Найдено пользователей: {users.length}
          </Typography>

          {users.map((user, index) => (
            <Paper key={user.id || index} sx={{ p: 2, mb: 2, bgcolor: 'background.paper' }}>
              <Typography><strong>ID:</strong> {user.id}</Typography>
              <Typography><strong>Логин:</strong> {user.userName || user.username || '—'}</Typography>
              <Typography><strong>Email:</strong> {user.email || '—'}</Typography>
              <Typography><strong>ФИО:</strong> {user.fullName || '—'}</Typography>
              <Typography>
                <strong>Роли:</strong>{' '}
                {user.roles && user.roles.length > 0
                  ? user.roles.join(', ')
                  : 'Нет ролей'}
              </Typography>
            </Paper>
          ))}
        </Box>
      )}
    </Box>
  );
}