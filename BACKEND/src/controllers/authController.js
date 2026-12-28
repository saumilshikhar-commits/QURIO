
import User from "../models/User.js";
import { hashPassword, comparePassword } from "../utils/passwordUtils.js";
import jwt from "jsonwebtoken";
import { createHash, randomBytes } from "node:crypto";
import RefreshToken from "../models/RefreshToken.js";
import RevokedToken from "../models/RevokedToken.js";

const REFRESH_TOKEN_EXPIRES_IN_DAYS = 7;
const REFRESH_TOKEN_COOKIE = "qurio_refresh_token";

const refreshCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/api/auth",
  maxAge: REFRESH_TOKEN_EXPIRES_IN_DAYS * 24 * 60 * 60 * 1000,
};

// Clear refresh cookie using the same settings as login.
const clearRefreshCookie = (res) => {
  const { maxAge, ...cookieOptions } = refreshCookieOptions;

  res.clearCookie(REFRESH_TOKEN_COOKIE, cookieOptions);
};

const generateRefreshToken = async (userId) => {
  const refreshToken = randomBytes(64).toString("hex");

  const tokenHash = createHash("sha256")
    .update(refreshToken)
    .digest("hex");

  const expiresAt = new Date(
    Date.now() + REFRESH_TOKEN_EXPIRES_IN_DAYS * 24 * 60 * 60 * 1000
  );

  await RefreshToken.create({
    user: userId,
    tokenHash,
    expiresAt,
  });

  return refreshToken;
};

// ==========================================
// 1. REGISTER A NEW USER
// ==========================================

export const registerUser = async (req, res, next) => {
  try {
    const { name, email, password } = req.body || {};

    if (typeof name !== "string" || name.trim().length < 2) {
      return res.status(400).json({
        success: false,
        message: "Name must contain at least 2 characters",
      });
    }

    if (name.trim().length > 50) {
      return res.status(400).json({
        success: false,
        message: "Name cannot exceed 50 characters",
      });
    }

    if (typeof email !== "string") {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email address",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (
      normalizedEmail.length > 254 ||
      !emailRegex.test(normalizedEmail)
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email address",
      });
    }

    if (typeof password !== "string" || password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters",
      });
    }

    if (Buffer.byteLength(password, "utf8") > 72) {
      return res.status(400).json({
        success: false,
        message: "Password is too long",
      });
    }

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists",
      });
    }

    const hashedPassword = await hashPassword(password);

    const newUser = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
    });

    return res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        createdAt: newUser.createdAt,
      },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists",
      });
    }

    next(error);
  }
};

// ==========================================
// 2. LOGIN AN EXISTING USER
// ==========================================

export const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body || {};

    if (typeof email !== "string" || !email.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email address",
      });
    }

    if (typeof password !== "string" || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide your password",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const user = await User.findOne({
      email: normalizedEmail,
    }).select("+password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const isPasswordCorrect = await comparePassword(
      password,
      user.password
    );

    if (!isPasswordCorrect) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    if (!process.env.ACCESS_TOKEN_SECRET) {
      throw new Error("ACCESS_TOKEN_SECRET is not configured");
    }

    const accessToken = jwt.sign(
      { sub: user._id.toString() },
      process.env.ACCESS_TOKEN_SECRET,
      {
        expiresIn: process.env.ACCESS_TOKEN_EXPIRES_IN || "15m",
      }
    );

    const refreshToken = await generateRefreshToken(user._id);

    res.cookie(
      REFRESH_TOKEN_COOKIE,
      refreshToken,
      refreshCookieOptions
    );

    return res.status(200).json({
      success: true,
      message: "Login successful",
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
        },
        accessToken,
        tokenType: "Bearer",
        expiresIn: process.env.ACCESS_TOKEN_EXPIRES_IN || "15m",
      },
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// 3. GET CURRENT USER
// ==========================================

export const getCurrentUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id)
      .select("name email createdAt");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          createdAt: user.createdAt,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// 4. LOGOUT USER
// ==========================================

export const logoutUser = async (req, res, next) => {
  try {
    const refreshToken = req.cookies?.[REFRESH_TOKEN_COOKIE];

    if (refreshToken && typeof refreshToken === "string") {
      const refreshTokenHash = createHash("sha256")
        .update(refreshToken)
        .digest("hex");

      await RefreshToken.findOneAndUpdate(
        {
          tokenHash: refreshTokenHash,
          user: req.user.id,
          revokedAt: null,
          expiresAt: { $gt: new Date() },
        },
        {
          $set: { revokedAt: new Date() },
        },
        { returnDocument: "after" }
      );
    }

    const tokenHash = createHash("sha256")
      .update(req.token)
      .digest("hex");

    const expiresAt = new Date(req.tokenPayload.exp * 1000);

    await RevokedToken.create({
      tokenHash,
      expiresAt,
    });

    clearRefreshCookie(res);

    return res.status(200).json({
      success: true,
      message: "Logged out successfully.",
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// 5. REFRESH ACCESS TOKEN
// ==========================================

export const refreshAccessToken = async (req, res, next) => {
  try {
    const refreshToken = req.cookies?.[REFRESH_TOKEN_COOKIE];

    if (!refreshToken || typeof refreshToken !== "string") {
      clearRefreshCookie(res);

      return res.status(401).json({
        success: false,
        message: "Refresh token is missing. Please log in again.",
      });
    }

    if (!process.env.ACCESS_TOKEN_SECRET) {
      return next(new Error("ACCESS_TOKEN_SECRET is not configured"));
    }

    const tokenHash = createHash("sha256")
      .update(refreshToken)
      .digest("hex");

    const storedToken = await RefreshToken.findOne({
      tokenHash,
      revokedAt: null,
      expiresAt: { $gt: new Date() },
    });

    if (!storedToken) {
      clearRefreshCookie(res);

      return res.status(401).json({
        success: false,
        message: "Invalid or expired refresh token. Please log in again.",
      });
    }

    const revokedToken = await RefreshToken.findOneAndUpdate(
      {
        _id: storedToken._id,
        revokedAt: null,
        expiresAt: { $gt: new Date() },
      },
      {
        $set: { revokedAt: new Date() },
      },
      { returnDocument: "after" }
    );

    if (!revokedToken) {
      clearRefreshCookie(res);

      return res.status(401).json({
        success: false,
        message: "Refresh token has already been used or revoked.",
      });
    }

    const accessToken = jwt.sign(
      { sub: storedToken.user.toString() },
      process.env.ACCESS_TOKEN_SECRET,
      {
        expiresIn: process.env.ACCESS_TOKEN_EXPIRES_IN || "15m",
      }
    );

    const newRefreshToken = await generateRefreshToken(
      storedToken.user
    );

    res.cookie(
      REFRESH_TOKEN_COOKIE,
      newRefreshToken,
      refreshCookieOptions
    );

    return res.status(200).json({
      success: true,
      data: {
        accessToken,
      },
      tokenType: "Bearer",
      expiresIn: process.env.ACCESS_TOKEN_EXPIRES_IN || "15m",
    });
  } catch (error) {
    next(error);
  }
};
