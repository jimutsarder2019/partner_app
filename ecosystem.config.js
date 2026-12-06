module.exports = {
  apps: [
    {
      name: "partner-app",
      // Run the copied standalone server from the deploy folder
      script: "server.js",
      // Always run relative to this file's folder
      cwd: __dirname,
      // Log configuration so you can inspect startup errors
      out_file: "partner-app-out.log",
      error_file: "partner-app-error.log",
      merge_logs: true,
      env: {
        NODE_ENV: "production",
        PORT: 8888,
      },
      autorestart: true,
      watch: false,
    },
  ],
};
