// vite.config.js
import { resolve } from 'path'
import { defineConfig } from 'vite'

export default defineConfig({
    server: {
        open: true,
    },
    build: {
        rollupOptions: {
            input: {
                main: resolve(__dirname, 'index.html'),
                student: resolve(__dirname, 'student.html'),
                chat: resolve(__dirname, 'chat.html'),
                teacherMonitor: resolve(__dirname, 'teacherMonitor.html'),
            },
        },
    },
});
