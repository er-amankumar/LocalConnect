
import jwt from "jsonwebtoken";
import crypto from "crypto";
import User from "../models/User.js";
import sendEmail from "../utils/sendEmail.js";


const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  maxAge: 7 * 24 * 60 * 60 * 1000,
  path: "/",
};


function createToken(userId) {
  return jwt.sign(
    { id: userId },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
}

function publicUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    isVerified: user.isVerified,
  };
}

// Generate a secure six-digit OTP
function generateOTP() {
  return crypto.randomInt(100000, 1000000).toString();
}

// Store OTP as SHA-256 hash
function hashOTP(otp) {
  return crypto
    .createHash("sha256")
    .update(otp)
    .digest("hex");
}

function isValidOTP(otp, hashedOTP) {
  const providedHash = Buffer.from(hashOTP(otp), "hex");
  const storedHash = Buffer.from(hashedOTP, "hex");

  return (
    providedHash.length === storedHash.length &&
    crypto.timingSafeEqual(providedHash, storedHash)
  );
}

async function sendVerificationOTP(user, otp) {
  await sendEmail({
    to: user.email,
    subject: "Verify your Local Connect account",
    html: `
      <div style="font-family:Arial,sans-serif;padding:24px">
        <h2>Welcome to Local Connect!</h2>
        <p>Hello ${user.name},</p>
        <p>Your email verification OTP is:</p>
        <h1 style="letter-spacing:8px;color:#2563eb">${otp}</h1>
        <p>This OTP expires in 10 minutes.</p>
      </div>
    `,
  });
}

async function sendPasswordResetOTP(user, otp) {
  await sendEmail({
    to: user.email,
    subject: "Local Connect - Password Reset OTP",
    html: `
      <div style="font-family:Arial,sans-serif;padding:24px">
        <h2>Password Reset Request</h2>
        <p>Hello ${user.name},</p>
        <p>Your password reset OTP is:</p>
        <h1 style="letter-spacing:8px;color:#2563eb">${otp}</h1>
        <p>This OTP expires in 10 minutes.</p>
        <p>If you did not request a password reset, please ignore this email.</p>
      </div>
    `,
  });
}

// ================= REGISTER =================

export async function register(req, res, next) {
  try {
    const { name, email, phone, password, role } = req.body;

    if (!name?.trim() || !email?.trim() || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email and password are required.",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters.",
      });
    }

    if (role && !["customer", "provider"].includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Invalid registration role.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existing = await User.findOne({
      email: normalizedEmail,
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        requiresVerification: !existing.isVerified,
        email: existing.email,
        message: existing.isVerified
          ? "An account with this email already exists."
          : "An unverified account already exists. Please resend OTP.",
      });
    }

    const otp = generateOTP();

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      phone,
      password,
      role: role || "customer",
      isVerified: false,
      emailVerificationOTP: hashOTP(otp),
      emailVerificationOTPExpires: new Date(
        Date.now() + 10 * 60 * 1000
      ),
    });

    try {
      await sendVerificationOTP(user, otp);
    } catch (emailError) {
      console.error("Registration email error:", emailError.message);

      return res.status(503).json({
        success: false,
        requiresVerification: true,
        email: user.email,
        message: "Account created, but email could not be sent. Please resend OTP.",
      });
    }

    return res.status(201).json({
      success: true,
      requiresVerification: true,
      email: user.email,
      message: "Registration successful. Please verify your email.",
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Email is already registered.",
      });
    }

    next(error);
  }
}

// ================= VERIFY EMAIL =================

export async function verifyEmail(req, res, next) {
  try {
    const { email, otp } = req.body;

    if (!email?.trim() || !otp?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Email and OTP are required.",
      });
    }

    if (!/^\d{6}$/.test(otp.trim())) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid six-digit OTP.",
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    }).select(
      "+emailVerificationOTP +emailVerificationOTPExpires"
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Account not found.",
      });
    }

    if (user.isVerified) {
      return res.status(400).json({
        success: false,
        message: "Email is already verified.",
      });
    }

    if (
      !user.emailVerificationOTP ||
      !user.emailVerificationOTPExpires ||
      user.emailVerificationOTPExpires < new Date()
    ) {
      return res.status(400).json({
        success: false,
        message: "OTP expired. Please request a new OTP.",
      });
    }

    if (!isValidOTP(otp.trim(), user.emailVerificationOTP)) {
      return res.status(400).json({
        success: false,
        message: "Invalid OTP.",
      });
    }

    user.isVerified = true;
    user.emailVerificationOTP = undefined;
    user.emailVerificationOTPExpires = undefined;

    await user.save();

    return res.json({
      success: true,
      message: "Email verified successfully. Please login.",
    });
  } catch (error) {
    next(error);
  }
}

// ================= RESEND EMAIL OTP =================

export async function resendVerificationOTP(req, res, next) {
  try {
    const { email } = req.body;

    if (!email?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Email is required.",
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Account not found.",
      });
    }

    if (user.isVerified) {
      return res.status(400).json({
        success: false,
        message: "Email is already verified.",
      });
    }

    const otp = generateOTP();

    user.emailVerificationOTP = hashOTP(otp);
    user.emailVerificationOTPExpires = new Date(
      Date.now() + 10 * 60 * 1000
    );

    await user.save();

    try {
      await sendVerificationOTP(user, otp);
    } catch (emailError) {
      console.error("Resend email error:", emailError.message);

      return res.status(503).json({
        success: false,
        message: "Could not send OTP. Please try again.",
      });
    }

    return res.json({
      success: true,
      message: "A new OTP has been sent to your email.",
    });
  } catch (error) {
    next(error);
  }
}

// ================= LOGIN =================

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    if (!email?.trim() || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    }).select("+password");

    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: "This account is inactive.",
      });
    }

    // Admin login remains unchanged.
    if (user.role !== "admin" && !user.isVerified) {
      return res.status(403).json({
        success: false,
        requiresVerification: true,
        email: user.email,
        message: "Please verify your email before logging in.",
      });
    }

    const token = createToken(user._id);
    res.cookie("token", token, cookieOptions);

    return res.json({
      success: true,
      message: "Login successful.",
      user: publicUser(user),
    });
  } catch (error) {
    next(error);
  }
}

// ================= FORGOT PASSWORD =================

export async function forgotPassword(req, res, next) {
  try {
    const { email } = req.body;
    console.log("FORGOT PASSWORD API HIT");

    if (!email?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Email is required.",
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    });

    // Use the same response for existing and unknown emails.
    const genericResponse = {
      success: true,
      message: "If an eligible account exists, a reset OTP will be sent.",
    };

    if (!user || !user.isActive || (user.role !== "admin" && !user.isVerified)) {
      return res.json(genericResponse);
    }

    const otp = generateOTP();

    user.passwordResetOTP = hashOTP(otp);
    user.passwordResetOTPExpires = new Date(
      Date.now() + 10 * 60 * 1000
    );
    user.passwordResetVerified = false;

    await user.save();

    try {
      await sendPasswordResetOTP(user, otp);
    } catch (emailError) {
      console.error("Password reset email error:", emailError.message);

      user.passwordResetOTP = undefined;
      user.passwordResetOTPExpires = undefined;
      user.passwordResetVerified = false;
      await user.save();

      return res.status(503).json({
        success: false,
        message: "Unable to send reset email. Please try again.",
      });
    }

    return res.json(genericResponse);
  } catch (error) {
    next(error);
  }
}

// ================= VERIFY RESET OTP =================

export async function verifyResetOTP(req, res, next) {
  try {
    const { email, otp } = req.body;

    if (!email?.trim() || !otp?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Email and OTP are required.",
      });
    }

    if (!/^\d{6}$/.test(otp.trim())) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid six-digit OTP.",
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    }).select(
      "+passwordResetOTP +passwordResetOTPExpires +passwordResetVerified"
    );

    if (!user || !user.isActive) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired reset request.",
      });
    }

    if (
      !user.passwordResetOTP ||
      !user.passwordResetOTPExpires ||
      user.passwordResetOTPExpires < new Date()
    ) {
      return res.status(400).json({
        success: false,
        message: "OTP expired. Please request another reset OTP.",
      });
    }

    if (!isValidOTP(otp.trim(), user.passwordResetOTP)) {
      return res.status(400).json({
        success: false,
        message: "Invalid OTP.",
      });
    }

    user.passwordResetVerified = true;
    await user.save();

    return res.json({
      success: true,
      message: "OTP verified. You can now reset your password.",
    });
  } catch (error) {
    next(error);
  }
}

// ================= RESET PASSWORD =================

export async function resetPassword(req, res, next) {
  try {
    const { email, newPassword } = req.body;

    if (!email?.trim() || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "Email and new password are required.",
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters.",
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    }).select(
      "+password +passwordResetOTP +passwordResetOTPExpires +passwordResetVerified"
    );

    if (
      !user ||
      !user.isActive ||
      !user.passwordResetVerified ||
      !user.passwordResetOTP ||
      !user.passwordResetOTPExpires ||
      user.passwordResetOTPExpires < new Date()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please verify a valid reset OTP first.",
      });
    }

    user.password = newPassword;

    user.passwordResetOTP = undefined;
    user.passwordResetOTPExpires = undefined;
    user.passwordResetVerified = false;

    await user.save();

    return res.json({
      success: true,
      message: "Password reset successfully. Please login.",
    });
  } catch (error) {
    next(error);
  }
}

// ================= LOGOUT =================

export function logout(req, res) {
  res.clearCookie("token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  });

  return res.json({
    success: true,
    message: "Logged out successfully.",
  });
}

// ================= GET ME =================

export async function getMe(req, res) {
  return res.json({
    success: true,
    user: publicUser(req.user),
  });
}

// ================= UPDATE PROFILE =================

export async function updateProfile(req, res, next) {
  try {
    const { name, phone } = req.body;

    if (!name || name.trim().length < 2) {
      return res.status(400).json({
        success: false,
        message: "Name must contain at least 2 characters.",
      });
    }

    if (name.trim().length > 50) {
      return res.status(400).json({
        success: false,
        message: "Name cannot exceed 50 characters.",
      });
    }

    if (phone && !/^[0-9+\-\s()]{7,15}$/.test(phone.trim())) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid phone number.",
      });
    }

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    user.name = name.trim();
    user.phone = phone?.trim() || "";

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully.",
      user: publicUser(user),
    });
  } catch (error) {
    next(error);
  }
}
