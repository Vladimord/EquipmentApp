import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box, Paper, Typography, Button, Chip, Divider,
  CircularProgress, Alert, Avatar, Stack
} from '@mui/material';
import { ArrowBack, CalendarToday, AttachMoney, LocationOn } from '@mui/icons-material';
import { equipmentApi } from '../../api/equipmentApi';
import Grid from '@mui/material/GridLegacy';

export default function EquipmentDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [item, setItem] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const data = await equipmentApi.getById(Number(id));
        setItem(data);
      } catch (err) {
        setError('Не удалось загрузить оборудование');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 10 }}>
        <CircularProgress size={60} />
      </Box>
    );
  }

  if (error || !item) {
    return <Alert severity="error">{error || 'Оборудование не найдено'}</Alert>;
  }

  return (
    <Box sx={{ p: 3, maxWidth: 1200, mx: 'auto' }}>
      <Button startIcon={<ArrowBack />} onClick={() => navigate(-1)} sx={{ mb: 3 }}>
        Назад к списку
      </Button>

      <Paper sx={{ p: 4, borderRadius: 3, boxShadow: 3 }}>
        <Grid container spacing={4}>
          {/* Заголовок */}
          <Grid item xs={12}>
            <Typography variant="h3" fontWeight="bold" gutterBottom>
              {item.name}
            </Typography>
            <Stack direction="row" spacing={2} alignItems="center">
              <Chip
                label={item.status}
                sx={{
                  bgcolor: item.statusColor || '#666',
                  color: 'white',
                  fontWeight: 'bold',
                  fontSize: '1rem',
                  py: 2,
                }}
              />
              <Typography color="text.secondary">
                ID: {item.id}
              </Typography>
            </Stack>
          </Grid>

          <Divider sx={{ my: 2 }} />

          {/* Основная информация */}
          <Grid item xs={12} md={6}>
            <Typography variant="h6" gutterBottom color="primary">
              Основные характеристики
            </Typography>
            <Stack spacing={2}>
              <Box display="flex" alignItems="center" gap={2}>
                <LocationOn color="action" />
                <Typography><strong>Местоположение:</strong> {item.location}</Typography>
              </Box>
              <Box display="flex" alignItems="center" gap={2}>
                <Avatar sx={{ bgcolor: 'primary.main' }}>{item.category[0]}</Avatar>
                <Typography><strong>Категория:</strong> {item.category}</Typography>
              </Box>
              {item.inventoryNumber && (
                <Typography><strong>Инвентарный №:</strong> {item.inventoryNumber}</Typography>
              )}
              {item.serialNumber && (
                <Typography><strong>Серийный №:</strong> {item.serialNumber}</Typography>
              )}
            </Stack>
          </Grid>

          {/* Финансы и гарантия */}
          <Grid item xs={12} md={6}>
            <Typography variant="h6" gutterBottom color="primary">
              Финансовая информация
            </Typography>
            <Stack spacing={2}>
              {item.purchaseDate && (
                <Box display="flex" alignItems="center" gap={2}>
                  <CalendarToday color="action" />
                  <Typography><strong>Дата покупки:</strong> {new Date(item.purchaseDate).toLocaleDateString()}</Typography>
                </Box>
              )}
              {item.purchasePrice && (
                <Box display="flex" alignItems="center" gap={2}>
                  <AttachMoney color="success" />
                  <Typography><strong>Цена покупки:</strong> {item.purchasePrice.toLocaleString()} ₽</Typography>
                </Box>
              )}
              {item.warrantyUntil && (
                <Typography>
                  <strong>Гарантия до:</strong>{' '}
                  <Chip
                    label={new Date(item.warrantyUntil).toLocaleDateString()}
                    color={new Date(item.warrantyUntil) < new Date() ? 'error' : 'success'}
                    size="small"
                  />
                </Typography>
              )}
            </Stack>
          </Grid>

          {/* Примечания */}
          {item.notes && (
            <Grid item xs={12}>
              <Divider sx={{ my: 3 }} />
              <Typography variant="h6" gutterBottom color="primary">
                Примечания
              </Typography>
              <Paper variant="outlined" sx={{ p: 2, bgcolor: 'grey.50' }}>
                <Typography>{item.notes}</Typography>
              </Paper>
            </Grid>
          )}

          {/* Фото (заглушка) */}
          {item.files?.length > 0 && (
            <Grid item xs={12}>
              <Divider sx={{ my: 3 }} />
              <Typography variant="h6" gutterBottom color="primary">
                Фото и документы
              </Typography>
              <Grid container spacing={2}>
                {item.files.map((file: any) => (
                  <Grid item key={file.id}>
                    <Paper
                      sx={{
                        width: 150,
                        height: 150,
                        bgcolor: 'grey.200',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                      }}
                      onClick={() => window.open(`${import.meta.env.VITE_API_URL}/Files/download?systemName=${file.systemName}&displayName=${file.displayName}`, '_blank')}
                    >
                      <Typography variant="caption" align="center" px={1}>
                        {file.displayName}
                      </Typography>
                    </Paper>
                  </Grid>
                ))}
              </Grid>
            </Grid>
          )}
        </Grid>
      </Paper>
    </Box>
  );
}