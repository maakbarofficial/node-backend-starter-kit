// Define your allowed origins (empty array means allow all)
const allowedOrigins = []; // Empty array = allow all
// Or specify origins:
// const allowedOrigins = ['http://localhost:5173', 'https://yourdomain.com']

const corsOptions = {
  origin:
    allowedOrigins.length > 0
      ? (origin, callback) => {
          // Allow requests with no origin (like mobile apps or curl requests)
          if (!origin) return callback(null, true);

          if (allowedOrigins.includes(origin)) {
            callback(null, true);
          } else {
            callback(new Error("Not allowed by CORS"));
          }
        }
      : true, // Allow all origins when array is empty
  credentials: allowedOrigins.length > 0, // Only allow credentials when restricting origins
  optionsSuccessStatus: 200,
};

export { corsOptions };
