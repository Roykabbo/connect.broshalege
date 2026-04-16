module.exports = {
  apps: [
    {
      name: 'broshalege-backend',
      cwd: '/opt/broshalege/backend',
      script: 'node',
      args: 'dist/server.js',
      instances: 1,
      exec_mode: 'fork',
      watch: false,
      restart_delay: 3000,
      max_memory_restart: '500M',
      env: {
        NODE_ENV: 'production',
      },
    },
    {
      name: 'broshalege-frontend',
      cwd: '/opt/broshalege/frontend-web',
      script: 'node_modules/next/dist/bin/next',
      args: 'start -p 3002',
      instances: 1,
      exec_mode: 'fork',
      watch: false,
      restart_delay: 3000,
      max_memory_restart: '500M',
      env: {
        NODE_ENV: 'production',
        PORT: '3002',
      },
    },
  ],
};
