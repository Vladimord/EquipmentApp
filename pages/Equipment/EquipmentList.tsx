import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Button,
  IconButton,
  Tooltip,
  Chip,
  CircularProgress,
  Alert,
} from '@mui/material';
import {
  DataGrid,
  type GridColDef,
  type GridRenderCellParams,
  GridToolbarContainer,
  GridToolbarFilterButton,
  GridToolbarQuickFilter,
} from '@mui/x-data-grid';
import {
  Delete as DeleteIcon,
  Edit as EditIcon,
  Visibility as ViewIcon,
  Add as AddIcon,
} from '@mui/icons-material';
import { equipmentApi, type EquipmentItem } from '../../api/equipmentApi';
import { useAuth } from '../../context/AuthContext';

export default function EquipmentList() {
  const [equipment, setEquipment] = useState<EquipmentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { isAdmin } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    loadEquipment();
  }, []);

  const loadEquipment = async () => {
    try {
      const data = await equipmentApi.getAll();
      setEquipment(data);
    } catch (err: any) {
      setError('Не удалось загрузить оборудование');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Удалить оборудование?')) return;
    try {
      await equipmentApi.delete(id);
      setEquipment(prev => prev.filter(item => item.id !== id));
    } catch (err) {
      alert('Ошибка при удалении');
    }
  };

  const columns: GridColDef[] = [
    {
      field: 'name',
      headerName: 'Наименование',
      flex: 1,
      minWidth: 250,
    },
    {
      field: 'inventoryNumber',
      headerName: 'Инв. №',
      width: 130,
    },
    {
      field: 'serialNumber',
      headerName: 'Серийный №',
      width: 150,
    },
    {
      field: 'category',
      headerName: 'Категория',
      width: 140,
    },
    {
      field: 'location',
      headerName: 'Местоположение',
      width: 160,
    },
    {
      field: 'status',
      headerName: 'Статус',
      width: 140,
      renderCell: (params: GridRenderCellParams) => (
        <Chip
          label={params.value}
          size="small"
          sx={{
            backgroundColor: params.row.statusColor || '#666',
            color: 'white',
            fontWeight: 'bold',
          }}
        />
      ),
    },
    {
      field: 'actions',
      headerName: 'Действия',
      width: 150,
      sortable: false,
      filterable: false,
      renderCell: (params: GridRenderCellParams) => (
        <Box>
          <Tooltip title="Просмотр">
            <IconButton onClick={() => navigate(`/equipment/edit/${params.row.id}`)} size="small">
              <ViewIcon />
            </IconButton>
          </Tooltip>
          {isAdmin && (
            <>
              <Tooltip title="Редактировать">
                <IconButton onClick={() => navigate(`/equipment/edit/${params.row.id}`)} size="small">
                  <EditIcon />
                </IconButton>
              </Tooltip>
              <Tooltip title="Удалить">
                <IconButton
                  onClick={() => handleDelete(params.row.id)}
                  size="small"
                  color="error"
                >
                  <DeleteIcon />
                </IconButton>
              </Tooltip>
            </>
          )}
        </Box>
      ),
    },
  ];

  const CustomToolbar = () => (
    <GridToolbarContainer sx={{ justifyContent: 'space-between', p: 1 }}>
      <Box>
        <GridToolbarFilterButton />
      </Box>
      <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
        <GridToolbarQuickFilter />
        {isAdmin && (
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => navigate('/equipment/new')}
          >
            Добавить
          </Button>
        )}
      </Box>
    </GridToolbarContainer>
  );

  if (loading) return <CircularProgress />;
  if (error) return <Alert severity="error">{error}</Alert>;

  return (
    <Box sx={{ height: 'calc(100vh - 64px)', width: '100%', p: 3 }}>
      <Typography variant="h4" gutterBottom>
        Оборудование и инструменты
      </Typography>

      <Box sx={{ height: '80vh', width: '100%' }}>
        <DataGrid
          rows={equipment}
          columns={columns}
          pageSizeOptions={[10, 25, 50]}
          disableRowSelectionOnClick
          slots={{ toolbar: CustomToolbar }}
          sx={{
            '& .MuiDataGrid-columnHeaderTitle': { fontWeight: 'bold' },
          }}
        />
      </Box>
    </Box>
  );
}