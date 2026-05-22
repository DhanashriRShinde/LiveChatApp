const express = require("express");

const router = express.Router();

const bcrypt = require("bcryptjs");

const jwt = require("jsonwebtoken");

const User = require("../models/User");



// ================= REGISTER =================

router.post("/register", async (req, res) => {

  try {

    const { name, email, password } = req.body;


    // VALIDATION

    if(!name || !email || !password){

      return res.status(400).json({
        message: "All fields are required"
      });
    }


    // EMAIL VALIDATION

    const emailRegex =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if(!emailRegex.test(email)){

      return res.status(400).json({
        message: "Invalid email format"
      });
    }


    // PASSWORD VALIDATION

    if(password.length < 6){

      return res.status(400).json({
        message:
        "Password must be minimum 6 characters"
      });
    }


    // CHECK USER EXISTS

    const existingUser =
      await User.findOne({ email });

    if(existingUser){

      return res.status(400).json({
        message: "User already exists"
      });
    }


    // HASH PASSWORD

    const hashedPassword =
      await bcrypt.hash(password, 10);


    // ADMIN LOGIC

    const role =
      email === "admin@gmail.com"
      ? "admin"
      : "user";


    // CREATE USER

    const user = await User.create({

      name,

      email,

      password: hashedPassword,

      role

    });


    res.json({
      message:
      "User registered successfully"
    });

  } catch (error) {

    res.status(500).json({
      message: error.message
    });

  }

});




// ================= LOGIN =================

router.post("/login", async (req, res) => {

  try {

    const { email, password } = req.body;


    // CHECK USER

    const user =
      await User.findOne({ email });

    if(!user){

      return res.status(400).json({
        message: "User not found"
      });
    }


    // CHECK PASSWORD

    const isMatch =
      await bcrypt.compare(
        password,
        user.password
      );

    if(!isMatch){

      return res.status(400).json({
        message: "Invalid password"
      });
    }


    // JWT TOKEN

    const token = jwt.sign(

      {
        id: user._id,
        role: user.role
      },

      "secretkey",

      {
        expiresIn: "1d"
      }

    );


    // RESPONSE

    res.json({

      token,

      user

    });

  } catch (error) {

    res.status(500).json({
      message: error.message
    });

  }

});



module.exports = router;