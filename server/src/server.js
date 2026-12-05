const { createApp } = require('./app');
const { getDatabase } = require('./patterns/database');

const port = process.env.PORT || 4000;
createApp(getDatabase()).listen(port, (error) => {
  if (error) {
    console.error(`Could not start on port ${port}: ${error.message}`);
    process.exit(1);
  }
  console.log(`App:      http://localhost:${port}`);
  console.log(`API docs: http://localhost:${port}/api-docs`);
});
