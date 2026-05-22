const express = require("express");

const router = express.Router();

const User = require("../models/User");

const authMiddleware =
require("../middleware/authMiddleware");

const adminMiddleware =
require("../middleware/adminMiddleware");


// GET ALL USERS

router.get(
  "/users",
  authMiddleware,
  adminMiddleware,

  async (req, res) => {

    const users = await User.find();

    res.json(users);
  }
);


// GET USER BY ID

// GET USER BY ID

router.get(
"/users/:id",

authMiddleware,

adminMiddleware,

async (req,res)=>{

const user =
await User.findById(req.params.id);

res.json(user);

});


// UPDATE USER

router.put(
  "/users/:id",
  authMiddleware,
  adminMiddleware,

  async (req, res) => {

    const updated =
      await User.findByIdAndUpdate(

        req.params.id,

        req.body,

        { new:true }

      );

    res.json(updated);
  }
);


// DELETE USER

router.delete(
  "/users/:id",
  authMiddleware,
  adminMiddleware,

  async (req, res) => {

    await User.findByIdAndDelete(
      req.params.id
    );

    res.json({
      message:"User deleted"
    });
  }
);

module.exports = router;

