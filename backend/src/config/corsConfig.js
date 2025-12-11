require('dotenv').config();

const getAllowedOrigins = () => {
  const envOrigins = process.env.ALLOWED_ORIGINS 
    ? process.env.ALLOWED_ORIGINS.split(',').map(o => o.trim())
    : [];

  const defaultOrigins = [
    process.env.FRONTEND_URL,
    'http://localhost:3000',
    'http://localhost:5000',
    'https://marcaai-frontend.onrender.com',
    'https://marcaai.onrender.com',
    'https://marcaai.vercel.app',
    'https://marcaai-zeta.vercel.app',
  ].filter(Boolean);

  const regexOrigins = [
    /\.replit\.dev$/,
    /\.repl\.co$/,
    /\.onrender\.com$/,
    /\.vercel\.app$/
  ];

  return {
    staticOrigins: [...new Set([...defaultOrigins, ...envOrigins])],
    regexOrigins
  };
};

const isOriginAllowed = (origin) => {
  if (!origin) {
    return true;
  }

  const { staticOrigins, regexOrigins } = getAllowedOrigins();

  const isStaticMatch = staticOrigins.includes(origin);
  if (isStaticMatch) return true;

  const isRegexMatch = regexOrigins.some(regex => regex.test(origin));
  if (isRegexMatch) return true;

  return false;
};

const corsOptions = {
  origin: function (origin, callback) {
    if (isOriginAllowed(origin)) {
      callback(null, true);
    } else {
      console.warn(`⚠️  Origem bloqueada pelo CORS: ${origin}`);
      
      if (process.env.NODE_ENV === 'development' && process.env.CORS_PERMISSIVE === 'true') {
        console.warn('⚠️  CORS permissivo ativado (apenas desenvolvimento)');
        callback(null, true);
      } else {
        callback(null, false);
      }
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  exposedHeaders: ['Content-Range', 'X-Content-Range'],
  maxAge: 86400
};

module.exports = corsOptions;
