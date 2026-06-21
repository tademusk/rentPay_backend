const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { User } = require("../models");
const { compareHash, hashValue } = require("../utlis/crypto");
const { generateAccessToken } = require("../utlis/jwt");

class AuthController {
  static async register(req, res) {
    try {
      const {
        full_name_or_company,
        email,
        phone,
        password,
        confrim_password
      } = req.body;

      if (!password || !confrim_password || !full_name_or_company || !email || !phone) {
        return res.status(400).json({
          success: false,
          message:
            "All fields are required",
        });
      }
      if (password != confrim_password) {
        return res.status(400).json({
          success: false,
          message:
            "Password not match",
        });
      }
      const existingUser =
        await User.findOne({
          where: { email },
        });

      if (existingUser) {
        return res.status(400).json({
          success: false,
          message:
            "Email already exists",
        });
      }
      const existingUserPhone =
        await User.findOne({
          where: { phone },
        });

      if (existingUserPhone) {
        return res.status(400).json({
          success: false,
          message:
            "Phone already Taken",
        });
      }

      const hashedPassword =
        await hashValue(
          password
        );

      const user =
        await User.create({
          full_name_or_company,
          email,
          phone,
          password:
            hashedPassword,
        });
      const token = await generateAccessToken({
        id: user.id,
        role: user.role
      })
      res.status(201).json({
        success: true,
        token,
        user: {
          id: user.id,
          name: user.full_name_or_company,
          email: user.email,
          avatar: user.cover || null,
        },

      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  static async login(req, res) {
    try {
      const { email, password } =
        req.body;

      const user =
        await User.findOne({
          where: { email },
        });

      if (!user) {
        return res.status(401).json({
          success: false,
          message:
            "Invalid credentials",
        });
      }


      const isMatch =
        await compareHash(
          password,
          user.password
        );

      if (!isMatch) {
        return res.status(401).json({
          success: false,
          message:
            "Invalid credentials",
        });
      }

      if (
        user.status !== "active"
      ) {
        return res.status(403).json({
          success: false,
          message:
            "Account inactive",
        });
      }

      const token = await generateAccessToken({
        id: user.id,
        role: user.role
      })

      res.json({
        success: true,
        token,
        user: {
          id: user.id,
          name: user.full_name_or_company,
          email: user.email,
          avatar: user.cover || null,
        },
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }
}

module.exports = AuthController;