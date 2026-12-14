require('dotenv').config();
const app = require('./app');
const store = require('./data/store');

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`✓ Dummy in-memory store initialized (${store.users.length} users, ${store.items.length} items)`);
  console.log(`🚀 ShareSphere Dummy REST API running on port ${PORT} [${process.env.NODE_ENV || 'development'}]`);
  console.log(`📡 Health Check: http://localhost:${PORT}/health`);
});
