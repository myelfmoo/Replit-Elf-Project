import { type Express, type RequestHandler } from "express";
import session from "express-session";
import connectPg from "connect-pg-simple";
import { randomUUID } from "crypto";
import { storage } from "./storage";

export function getSession() {
  const sessionTtl = 30 * 24 * 60 * 60 * 1000; // 30 days for guest users
  const pgStore = connectPg(session);
  const sessionStore = new pgStore({
    conString: process.env.DATABASE_URL,
    createTableIfMissing: false,
    ttl: sessionTtl,
    tableName: "sessions",
  });
  return session({
    secret: process.env.SESSION_SECRET!,
    store: sessionStore,
    resave: false,
    saveUninitialized: true, // Create session for all users
    cookie: {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: sessionTtl,
    },
  });
}

export function setupAnonymousAuth(app: Express) {
  app.set("trust proxy", 1);
  app.use(getSession());
}

// Middleware to ensure every request has an anonymous user
export const ensureAnonymousUser: RequestHandler = async (req: any, res, next) => {
  try {
    // Check if session already has a userId
    if (req.session.userId) {
      // Verify user still exists
      const user = await storage.getUser(req.session.userId);
      if (user) {
        // Attach user to request
        req.user = {
          claims: { sub: req.session.userId },
          id: req.session.userId
        };
        return next();
      }
    }

    // Create new anonymous user
    const userId = randomUUID();
    const guestEmail = `guest_${userId}@anonymous.local`;
    
    const newUser = await storage.upsertUser({
      id: userId,
      email: guestEmail,
      firstName: "Guest",
      lastName: "User",
      coins: 1000, // Starting coins for guests
    });

    // Store userId in session
    req.session.userId = newUser.id;
    
    // Attach user to request
    req.user = {
      claims: { sub: newUser.id },
      id: newUser.id
    };

    next();
  } catch (error) {
    console.error("Error creating anonymous user:", error);
    res.status(500).json({ error: "Failed to create session" });
  }
};
