import app from './index.js';

// Gagamit ng port 5000 para sa local environment testing natin
const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
    console.log(`=================================================`);
    console.log(`🚀 SMS CLOUD BACKEND RUNNING ON PORT: ${PORT}`);
    console.log(`🔗 LOCAL API ENTRY: http://localhost:${PORT}/api`);
    console.log(`=================================================`);
});

// Prevent premature keep-alive socket closes causing ECONNRESET behind Vite/proxies
server.keepAliveTimeout = 65000;
server.headersTimeout = 66000;