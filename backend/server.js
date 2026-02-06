require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const connectDB = require('./config/db');
const authRoutes = require('./routes/auth');
const taskRoutes = require('./routes/tasks');
const { errorHandler } = require('./middleware/errorMiddleware');

const app = express();

// Connect Database
connectDB();

app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

app.get('/', (req, res) => res.json({ message: 'Task Manager API' }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);

// Error handler
app.use(errorHandler);

const PORT = parseInt(process.env.PORT, 10) || 5000;

// Start server with automatic port-fallback when EADDRINUSE occurs
let server;
const startServer = (port) => {
	try {
		const srv = app.listen(port, () => console.log(`Server running on port ${port}`));
		srv.on('error', (err) => {
			if (err && err.code === 'EADDRINUSE') {
				console.warn(`⚠️  Port ${port} in use — trying ${port + 1}...`);
				setTimeout(() => startServer(port + 1), 800);
			} else {
				console.error('Server encountered error:', err);
			}
		});
		server = srv;
	} catch (err) {
		if (err && err.code === 'EADDRINUSE') {
			console.warn(`⚠️  Port ${port} occupied — retrying with ${port + 1}`);
			setTimeout(() => startServer(port + 1), 800);
		} else {
			console.error('Failed to start server:', err);
			process.exit(1);
		}
	}
};

startServer(PORT);

// Graceful handlers to avoid nodemon "app crashed" from uncaught errors
process.on('uncaughtException', (err) => {
	console.error('❌ Uncaught Exception:', err && err.stack ? err.stack : err);
	// Exit process - nodemon will restart the app
	process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
	console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
	// During development we log unhandled rejections but avoid immediate exit
	// so nodemon doesn't continuously report "app crashed" for transient issues.
	// For production, consider exiting or integrating a monitoring system.
});

process.on('SIGTERM', () => {
	console.log('SIGTERM received, shutting down gracefully');
	if (server && server.close) server.close(() => process.exit(0));
});
