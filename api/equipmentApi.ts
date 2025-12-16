import axios from 'axios';

const API_URL = 'https://localhost:7195';

export interface EquipmentItem {
  id: number;
  name: string;
  inventoryNumber?: string;
  serialNumber?: string;
  category: string;
  location: string;
  status: string;
  statusColor: string;
  purchaseDate?: string;
  purchasePrice?: number;
  warrantyUntil?: string;
  notes?: string;
}

export const equipmentApi = {
  getAll: async (): Promise<EquipmentItem[]> => {
    const res = await axios.get(`${API_URL}/equipment`);
    return res.data;
  },

  delete: async (id: number): Promise<void> => {
    await axios.delete(`${API_URL}/equipment/${id}`);
  },

  getById: async (id: number): Promise<EquipmentItem & { files: { id: number; displayName: string; systemName: string }[] }> => {
    const res = await axios.get(`${API_URL}/equipment/${id}`);
    return res.data;
  },

  create: async (data: FormData): Promise<void> => {
    await axios.post(`${API_URL}/equipment`, data);
  },

  update: async (id: number, data: FormData): Promise<void> => {
    await axios.put(`${API_URL}/equipment/${id}`, data);
  },

  uploadFiles: async (equipmentId: number, files: File[]): Promise<void> => {
    const formData = new FormData();
    files.forEach(file => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const base64 = reader.result?.toString().split(',')[1];
        formData.append('files', JSON.stringify({
          entityId: equipmentId,
          fileName: file.name,
          fileString: base64
        }));
      };
    });
    // Лучше отдельный эндпоинт, но пока используем Files/upload
    await axios.post(`${API_URL}/Files/upload`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },
};