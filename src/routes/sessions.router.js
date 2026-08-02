import { Router } from "express";
import passport from "passport";
import { register, login, current, logout } from "../controllers/sessions.controller.js";

const router = Router();

const ERROR_STATUS_MAP = {
  MISSING_FIELDS: 400,
  INVALID_EMAIL: 400,
  INVALID_PASSWORD: 400,
  EMAIL_EXISTS: 409,
};

const FIXED_ERROR_MESSAGES = {
  current: "No autenticado",
  login: "Credenciales inválidas",
};

const authenticate = (strategyName, defaultErrorStatus = 401) => {
  return (req, res, next) => {
    passport.authenticate(strategyName, { session: false }, (err, user, info) => {
      if (err) return next(err);

      if (!user) {
        const statusCode = ERROR_STATUS_MAP[info?.code] || defaultErrorStatus;
        const message = FIXED_ERROR_MESSAGES[strategyName] || info?.message || "Error de autenticación";
        return res.status(statusCode).json({
          status: "error",
          message,
        });
      }

      req.user = user;
      next();
    })(req, res, next);
  };
};

router.post("/register", authenticate("register", 400), register);
router.post("/login", authenticate("login", 401), login);
router.get("/current", authenticate("current", 401), current);
router.post("/logout", logout);

export default router;