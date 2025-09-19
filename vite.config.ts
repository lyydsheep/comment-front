import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import { resolve } from 'path';

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src')
    }
  },
  server: {
    port: 3000
  },
  // 为浏览器环境定义全局变量
  define: {
    'process.env': {}
  },
  // 优化依赖处理
  optimizeDeps: {
    include: ['@grpc/grpc-js']
  },
  build: {
    outDir: 'dist',
    // 配置构建选项以处理Node.js特定的依赖
    commonjsOptions: {
      include: /node_modules/
    },
    rollupOptions: {
      // 外部化Node.js特定的依赖
      external: ['@grpc/grpc-js'],
      output: {
        globals: {
          // 为外部依赖定义全局变量
        }
      }
    }
  }
});