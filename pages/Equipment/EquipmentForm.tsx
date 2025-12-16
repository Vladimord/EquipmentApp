import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box, Paper, TextField, Button, Typography, MenuItem,
  FormControl, InputLabel, Select, Chip, CircularProgress,
  IconButton, Alert, LinearProgress
} from '@mui/material';
import Grid from '@mui/material/GridLegacy';
import { PhotoCamera, Delete as DeleteIcon } from '@mui/icons-material';
import { equipmentApi } from '../../api/equipmentApi';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';

const API_URL = 'https://localhost:7195';

interface FormData {
  name: string;
  inventoryNumber: string;
  serialNumber: string;
  categoryId: number;
  locationId: number;
  statusId: number;
  purchaseDate: string;
  purchasePrice: string;
  warrantyUntil: string;
  notes: string;
}

const categories = [
  { id: 1, name: 'Ноутбуки' },
  { id: 2, name: 'Мониторы' },
  { id: 3, name: 'Принтеры' },
  { id: 4, name: 'Инструменты' },
];

const locations = [
  { id: 1, name: 'Офис центр' },
  { id: 2, name: 'Склад' },
  { id: 3, name: 'Кабинет 305' },
];

const statuses = [
  { id: 1, name: 'В наличии', color: '#28A745' },
  { id: 2, name: 'В использовании', color: '#007BFF' },
  { id: 3, name: 'На ремонте', color: '#FFC107' },
  { id: 4, name: 'Списано', color: '#DC3545' },
];

export default function EquipmentForm() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  const isEdit = !!id;

  const [form, setForm] = useState<FormData>({
    name: '',
    inventoryNumber: '',
    serialNumber: '',
    categoryId: 1,
    locationId: 1,
    statusId: 1,
    purchaseDate: '',
    purchasePrice: '',
    warrantyUntil: '',
    notes: '',
  });

  const [files, setFiles] = useState<File[]>([]);
  const [existingFiles, setExistingFiles] = useState<{ id: number; displayName: string; systemName: string }[]>([]);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isEdit) loadEquipment();
  }, [id]);

  const loadEquipment = async () => {
    try {
      const data = await equipmentApi.getById(Number(id));
      setForm({
        name: data.name,
        inventoryNumber: data.inventoryNumber || '',
        serialNumber: data.serialNumber || '',
        categoryId: categories.find(c => c.name === data.category)?.id || 1,
        locationId: locations.find(l => l.name === data.location)?.id || 1,
        statusId: statuses.find(s => s.name === data.status)?.id || 1,
        purchaseDate: data.purchaseDate || '',
        purchasePrice: data.purchasePrice?.toString() || '',
        warrantyUntil: data.warrantyUntil || '',
        notes: data.notes || '',
      });
      setExistingFiles(data.files || []);
    } catch (err) {
      setError('Не удалось загрузить оборудование');
    }
  };

  // Загрузка файлов на бэкенд
  const uploadFilesToBackend = async (equipmentId: number) => {
    if (files.length === 0) return;

    setUploading(true);
    try {
      const uploadPromises = files.map(async (file) => {
        const reader = new FileReader();
        return new Promise<string>((resolve, reject) => {
          reader.onload = () => {
            const base64 = (reader.result as string).split(',')[1];
            resolve(base64);
          };
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });
      });

      const base64Files = await Promise.all(uploadPromises);

      const formData = new FormData();
      base64Files.forEach((base64, index) => {
        const fileDto = {
          entityId: equipmentId,
          fileName: files[index].name,
          fileString: base64,
        };
        formData.append('files', JSON.stringify(fileDto));
      });

      await axios.post(`${API_URL}/Files/upload`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
    } catch (err) {
      console.error('Ошибка загрузки файлов', err);
      setError('Не удалось загрузить файлы');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) return;

    setLoading(true);
    setError('');

    try {
      let equipmentId: number;

      const formData = new FormData();
      Object.entries(form).forEach(([key, value]) => formData.append(key, value.toString()));

      if (isEdit) {
        await equipmentApi.update(Number(id), formData);
        equipmentId = Number(id);
      } else {
        // При создании — бэкенд должен возвращать ID
        const response = await axios.post(`${API_URL}/equipment`, formData);
        equipmentId = response.data.id || Number(id); // если бэкенд возвращает ID
        // Если не возвращает — можно сделать отдельный запрос после создания
      }

      // Загружаем новые файлы
      if (files.length > 0) {
        await uploadFilesToBackend(equipmentId);
      }

      navigate('/equipment');
    } catch (err: any) {
      setError(err.response?.data || 'Ошибка сохранения');
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFiles(prev => [...prev, ...Array.from(e.target.files!)]);
    }
  };

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  return (
    <Box sx={{ maxWidth: 1000, mx: 'auto', p: 3 }}>
      <Typography variant="h4" gutterBottom>
        {isEdit ? 'Редактирование' : 'Добавление'} оборудования
      </Typography>

      {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

      <Paper sx={{ p: 4 }}>
        <form onSubmit={handleSubmit}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={8}>
              <TextField
                label="Наименование *"
                fullWidth
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </Grid>

            <Grid item xs={12} md={4}>
              <TextField
                label="Инвентарный номер"
                fullWidth
                value={form.inventoryNumber}
                onChange={(e) => setForm({ ...form, inventoryNumber: e.target.value })}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Категория</InputLabel>
                <Select
                  value={form.categoryId}
                  label="Категория"
                  onChange={(e) => setForm({ ...form, categoryId: Number(e.target.value) })}
                >
                  {categories.map(cat => (
                    <MenuItem key={cat.id} value={cat.id}>{cat.name}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Статус</InputLabel>
                <Select
                  value={form.statusId}
                  label="Статус"
                  onChange={(e) => setForm({ ...form, statusId: Number(e.target.value) })}
                >
                  {statuses.map(s => (
                    <MenuItem key={s.id} value={s.id}>
                      <Chip label={s.name} sx={{ bgcolor: s.color, color: 'white' }} />
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>Фото и документы</Typography>

              {/* Существующие файлы */}
              {existingFiles.length > 0 && (
                <Box sx={{ mb: 2 }}>
                  <Typography variant="body2" color="text.secondary">Существующие:</Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 1 }}>
                    {existingFiles.map(file => (
                      <Chip key={file.id} label={file.displayName} />
                    ))}
                  </Box>
                </Box>
              )}

              {/* Новые файлы */}
              {files.length > 0 && (
                <Box sx={{ mb: 2 }}>
                  <Typography variant="body2" color="text.secondary">Новые:</Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 1 }}>
                    {files.map((file, i) => (
                      <Chip
                        key={i}
                        label={file.name}
                        onDelete={() => removeFile(i)}
                        deleteIcon={<DeleteIcon />}
                        color="primary"
                        variant="outlined"
                      />
                    ))}
                  </Box>
                </Box>
              )}

              {/* Кнопка добавления */}
              <Button
                variant="outlined"
                component="label"
                startIcon={<PhotoCamera />}
                disabled={uploading}
              >
                {uploading ? 'Загрузка...' : 'Добавить файлы'}
                <input
                  type="file"
                  hidden
                  multiple
                  accept="image/*,.pdf,.doc,.docx"
                  onChange={handleFileChange}
                />
              </Button>

              {uploading && <LinearProgress sx={{ mt: 2 }} />}
            </Grid>

            <Grid item xs={12}>
              <Button
                type="submit"
                variant="contained"
                size="large"
                disabled={loading || uploading || !isAdmin}
                sx={{ mr: 2 }}
              >
                {loading ? <CircularProgress size={24} /> : 'Сохранить'}
              </Button>
              <Button onClick={() => navigate('/equipment')} variant="outlined">
                Отмена
              </Button>
            </Grid>
          </Grid>
        </form>
      </Paper>
    </Box>
  );
}