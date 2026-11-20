import jwt from 'jsonwebtoken';
import zlib from 'zlib';

const JWT_SECRET = process.env.JWT_SECRET || 'sms_super_secret_key_2026';

// ============================================================
// 1. HTTP SECURITY HEADERS
// ============================================================
export const securityHeaders = (req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'geolocation=(), microphone=()');
  if (req.secure || req.headers['x-forwarded-proto'] === 'https') {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  next();
};

// ============================================================
// 2. GZIP RESPONSE COMPRESSION (Zero-Dependency via Node zlib)
// ============================================================
export const compressResponse = (req, res, next) => {
  const acceptEncoding = req.headers['accept-encoding'] || '';
  if (!acceptEncoding.includes('gzip')) {
    return next();
  }

  const originalJson = res.json.bind(res);
  res.json = (body) => {
    try {
      const jsonStr = JSON.stringify(body);
      if (jsonStr && jsonStr.length > 1024 && !res.headersSent) {
        zlib.gzip(Buffer.from(jsonStr, 'utf8'), (err, compressed) => {
          if (err || res.headersSent) {
            return originalJson(body);
          }
          res.setHeader('Content-Encoding', 'gzip');
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Vary', 'Accept-Encoding');
          res.removeHeader('Content-Length');
          return res.send(compressed);
        });
        return res;
      }
    } catch (_) {
      // Fallback to uncompressed json
    }
    return originalJson(body);
  };
  next();
};

// ============================================================
// 3. SLIDING-WINDOW RATE LIMITER (Brute-Force & Flood Guard)
// ============================================================
const createRateLimiter = ({ windowMs, maxRequests, message }) => {
  const hits = new Map();

  // Periodic cleanup every 5 minutes to keep memory flat
  const cleanup = setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of hits.entries()) {
      if (now - entry.start > windowMs) {
        hits.delete(key);
      }
    }
  }, 5 * 60 * 1000);
  if (cleanup.unref) cleanup.unref();

  return (req, res, next) => {
    const ip = (req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown').split(',')[0].trim();
    const now = Date.now();
    const record = hits.get(ip);

    if (!record || now - record.start > windowMs) {
      hits.set(ip, { count: 1, start: now });
      return next();
    }

    record.count += 1;
    if (record.count > maxRequests) {
      return res.status(429).json({
        status: 'error',
        success: false,
        message
      });
    }

    return next();
  };
};

export const authRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  maxRequests: 30,
  message: 'Too many authentication attempts. Please wait a few minutes and try again.'
});

export const apiRateLimiter = createRateLimiter({
  windowMs: 60 * 1000, // 1 minute
  maxRequests: 400,
  message: 'Too many requests. Please slow down.'
});

// ============================================================
// 4. JWT AUTHENTICATION & MULTI-TENANT ISOLATION GUARD
// ============================================================
const PUBLIC_API_PREFIXES = [
  '/api/auth',
  '/api/public',
  '/api/uploads',
  '/api/test'
];

const PUBLIC_API_EXACT_OR_REGEX = [
  /^\/api\/admin\/branding$/,
  /^\/api\/schools\/public$/,
  /^\/api\/schools\/\d+\/permissions$/,
  /^\/api\/registrar\/get_academic_programs\.php$/,
  /^\/api\/registrar\/academic-programs$/,
  /^\/api\/registrar\/register-student$/
];

export const verifyApiAuth = (req, res, next) => {
  if (req.method === 'OPTIONS') {
    return next();
  }

  const pathOnly = (req.originalUrl || req.url || '').split('?')[0];
  if (PUBLIC_API_PREFIXES.some((prefix) => pathOnly.startsWith(prefix))) {
    return next();
  }
  if (PUBLIC_API_EXACT_OR_REGEX.some((rx) => rx.test(pathOnly))) {
    return next();
  }

  const authHeader = req.headers['authorization'] || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;

  if (!token) {
    return res.status(401).json({
      status: 'error',
      success: false,
      message: 'Authentication required. Please log in.'
    });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;

    // Enforce multi-tenant school isolation: non-super_admin users cannot spoof x-school-id
    if (decoded.role !== 'super_admin' && decoded.school_id) {
      req.school_id = parseInt(decoded.school_id, 10) || req.school_id;
    }

    return next();
  } catch (err) {
    return res.status(401).json({
      status: 'error',
      success: false,
      message: 'Session expired or invalid token. Please log in again.'
    });
  }
};
