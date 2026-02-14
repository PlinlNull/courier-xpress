import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // --- BẮT ĐẦU ĐOẠN CẦN THÊM ---
  build: {
    chunkSizeWarningLimit: 2000, // Tăng giới hạn cảnh báo lên 2MB (để đỡ báo vàng)
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            // Tách các thư viện nặng ra file riêng
            if (id.includes('antd')) {
              return 'antd';
            }
            if (id.includes('recharts')) {
              return 'recharts';
            }
            // Các thư viện còn lại gom vào vendor
            return 'vendor';
          }
        },
      },
    },
  },
  // --- KẾT THÚC ĐOẠN CẦN THÊM ---
});