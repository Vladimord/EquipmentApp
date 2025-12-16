import { useState, useEffect } from 'react';
import {
  Paper, Typography, Box, Chip, LinearProgress,
  Card, CardContent, Avatar, Alert
} from '@mui/material';
import Grid from '@mui/material/GridLegacy';
import {
  Build, Laptop, Monitor, Print, Warning, TrendingUp,
  Inventory, LocationOn, Schedule,
  Delete
} from '@mui/icons-material';
import {
  PieChart, Pie, Cell, ResponsiveContainer,
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend
} from 'recharts';
import { equipmentApi } from '../api/equipmentApi';
import { GridDeleteIcon } from '@mui/x-data-grid';

const COLORS = ['#28A745', '#007BFF', '#FFC107', '#DC3545'];

export default function Dashboard() {
  const [stats, setStats] = useState({
    total: 0,
    inUse: 0,
    inRepair: 0,
    available: 0,
    writtenOff: 0,
    warrantySoon: 0,
  });
  const [recent, setRecent] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const all = await equipmentApi.getAll();
      const now = new Date();

      const inUse = all.filter(e => e.status === 'В использовании').length;
      const inRepair = all.filter(e => e.status === 'На ремонте').length;
      const available = all.filter(e => e.status === 'В наличии').length;
      const writtenOff = all.filter(e => e.status === 'Списано').length;

      // Скоро истекает гарантия (за 30 дней)
      const warrantySoon = all.filter(e => {
        if (!e.warrantyUntil) return false;
        const warrantyDate = new Date(e.warrantyUntil);
        const diff = warrantyDate.getTime() - now.getTime();
        return diff > 0 && diff < 30 * 24 * 60 * 60 * 1000;
      }).length;

      // Последние 5 добавленных
      const sorted = [...all].sort((a, b) => b.id - a.id).slice(0, 5);

      setStats({
        total: all.length,
        inUse,
        inRepair,
        available,
        writtenOff,
        warrantySoon,
      });
      setRecent(sorted);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const pieData = [
    { name: 'В наличии', value: stats.available },
    { name: 'В использовании', value: stats.inUse },
    { name: 'На ремонте', value: stats.inRepair },
    { name: 'Списано', value: stats.writtenOff },
  ].filter(d => d.value > 0);

  const StatCard = ({ title, value, icon, color, chip }: any) => (
    <Card sx={{ height: '100%', bgcolor: color + '11', border: `1px solid ${color}33` }}>
      <CardContent>
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Box>
            <Typography color="textSecondary" gutterBottom>{title}</Typography>
            <Typography variant="h4" fontWeight="bold">{value}</Typography>
            {chip && <Chip label={chip} size="small" color="primary" sx={{ mt: 1 }} />}
          </Box>
          <Avatar sx={{ bgcolor: color, width: 56, height: 56 }}>{icon}</Avatar>
        </Box>
      </CardContent>
    </Card>
  );

  if (loading) return <LinearProgress />;

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h3" gutterBottom fontWeight="bold">
        Добро пожаловать в систему учета!
      </Typography>

      {/* Статистика карточками */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={4} lg={2.4}>
          <StatCard title="Всего единиц" value={stats.total} icon={<Inventory />} color="#1976d2" />
        </Grid>
        <Grid item xs={12} sm={6} md={4} lg={2.4}>
          <StatCard title="В наличии" value={stats.available} icon={<Laptop />} color="#28A745" />
        </Grid>
        <Grid item xs={12} sm={6} md={4} lg={2.4}>
          <StatCard title="В использовании" value={stats.inUse} icon={<Build />} color="#007BFF" />
        </Grid>
        <Grid item xs={12} sm={6} md={4} lg={2.4}>
          <StatCard title="На ремонте" value={stats.inRepair} icon={<Warning />} color="#FFC107" chip="Требует внимания" />
        </Grid>
        <Grid item xs={12} sm={6} md={4} lg={2.4}>
          <StatCard title="Списано" value={stats.writtenOff} icon={<GridDeleteIcon />} color="#DC3545" />
        </Grid>
      </Grid>

      {/* Диаграмма + Последние + Уведомления */}
      <Grid container spacing={3}>
        {/* Круговая диаграмма */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, height: 400 }}>
            <Typography variant="h6" gutterBottom>Распределение по статусам</Typography>
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name}: ${value}`}
                    outerRadius={120}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <Box sx={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Typography color="text.secondary">Нет данных для отображения</Typography>
              </Box>
            )}
          </Paper>
        </Grid>

        {/* Последние добавленные */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>Недавно добавлено</Typography>
            {recent.length === 0 ? (
              <Alert severity="info">Пока ничего не добавлено</Alert>
            ) : (
              recent.map(item => (
                <Box key={item.id} sx={{ mb: 2, p: 2, bgcolor: 'grey.50', borderRadius: 2 }}>
                  <Typography fontWeight="bold">{item.name}</Typography>
                  <Box sx={{ display: 'flex', gap: 1, mt: 1, flexWrap: 'wrap' }}>
                    <Chip label={item.category} size="small" />
                    <Chip label={item.location} size="small" color="primary" />
                    <Chip label={item.status} size="small" sx={{ bgcolor: item.statusColor, color: 'white' }} />
                  </Box>
                </Box>
              ))
            )}
          </Paper>
        </Grid>

        {/* Уведомления */}
        {stats.warrantySoon > 0 && (
          <Grid item xs={12}>
            <Alert severity="warning" icon={<Schedule />}>
              <strong>{stats.warrantySoon}</strong> единиц(ы) оборудования с гарантийным сроком, истекающим в течение 30 дней
            </Alert>
          </Grid>
        )}
      </Grid>
    </Box>
  );
}