import validator from "validator";
import bcrypt from "bcrypt";
import userModel from "../models/userModel.js";
import jwt from "jsonwebtoken";
import { v2 as cloudinary } from "cloudinary";
import doctorModel from "../models/doctorModel.js";
import appointmentModel from "../models/appointmentModel.js";
import midtransClient from "midtrans-client";

// API to register user
const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !password || !email) {
      return res.json({ success: false, message: "Missing Details!" });
    }

    // Validating email format
    if (!validator.isEmail(email)) {
      return res.json({ success: false, message: "Enter a valid email!" });
    }

    // Validating storng password
    if (password.length < 8) {
      return res.json({ success: false, message: "Enter a strong password!" });
    }

    // Hashing user password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const userData = {
      name,
      email,
      password: hashedPassword,
    };

    const newUser = new userModel(userData);
    const user = await newUser.save();

    // Create One Token To User
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET);

    res.json({ success: true, token });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// API For User Login
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await userModel.findOne({ email });

    if (!user) {
      return res.json({ success: false, message: "User does not exist!" });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (isMatch) {
      const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET);
      res.json({ success: true, token });
    } else {
      res.json({ success: false, message: "Invalid credentials" });
    }
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// API to get user profile data
const getProfile = async (req, res) => {
  try {
    // const { userId } = req.body;
    const userId = req.user.id;
    const userData = await userModel.findById(userId).select("-password");

    res.json({ success: true, userData });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// API to update user profile
const updateProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const { name, phone, address, dob, gender } = req.body;
    const imageFile = req.file;

    if (!name || !phone || !dob || !gender) {
      return res.json({ success: false, message: "Data Missing" });
    }

    await userModel.findByIdAndUpdate(userId, {
      name,
      phone,
      address: JSON.parse(address),
      dob,
      gender,
    });

    if (imageFile) {
      // Upload image to cloudinary
      const imageUpload = await cloudinary.uploader.upload(imageFile.path, {
        resource_type: "image",
      });
      const imageURL = imageUpload.secure_url;

      await userModel.findByIdAndUpdate(userId, { image: imageURL });
    }

    res.json({ success: true, message: "Profile Updated!" });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// API To book appointment
const bookAppointment = async (req, res) => {
  try {
    const userId = req.user.id;
    const { docId, slotDate, slotTime } = req.body;

    const docData = await doctorModel.findById(docId).select("-password");

    if (!docData.available) {
      return res.json({ success: false, message: "Doctor not available" });
    }

    let slots_booked = docData.slots_booked;

    // checking for slot availablity
    if (slots_booked[slotDate]) {
      if (slots_booked[slotDate].includes(slotTime)) {
        return res.json({ success: false, message: "Slot not available" });
      } else {
        slots_booked[slotDate].push(slotTime);
      }
    } else {
      slots_booked[slotDate] = [];
      slots_booked[slotDate].push(slotTime);
    }

    const userData = await userModel.findById(userId).select("-password");

    delete docData.slots_booked;

    const appointmentData = {
      userId,
      docId,
      userData,
      docData,
      amount: docData.fees,
      slotTime,
      slotDate,
      date: Date.now(),
    };

    const newAppointment = new appointmentModel(appointmentData);
    await newAppointment.save();

    // Save new slots data in docData
    await doctorModel.findByIdAndUpdate(docId, { slots_booked });

    res.json({ success: true, message: "Appointment Booked!" });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// API to get user Appointments for frontend my-appointments page
const listAppointment = async (req, res) => {
  try {
    const userId = req.user.id;
    const appointments = await appointmentModel.find({ userId });

    res.json({ success: true, appointments });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// API to cancel appointment
const cancelAppointment = async (req, res) => {
  try {
    const userId = req.user.id;
    const { appointmentId } = req.body;

    const appointmentData = await appointmentModel.findById(appointmentId);

    // Verify appointment user
    if (appointmentData.userId !== userId) {
      return res.json({ success: true, message: "Unauthorized action!" });
    }
    await appointmentModel.findByIdAndUpdate(appointmentId, {
      cancelled: true,
    });

    // reliasing doctor slot
    const { docId, slotDate, slotTime } = appointmentData;
    const doctorData = await doctorModel.findById(docId);

    let slots_booked = doctorData.slots_booked;

    slots_booked[slotDate] = slots_booked[slotDate].filter(
      (e) => e !== slotTime
    );

    await doctorModel.findByIdAndUpdate(docId, { slots_booked });

    res.json({ success: true, message: "Appointment Cancelled" });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// Instalasi midtrans
const snap = new midtransClient.Snap({
  isProduction: false,
  serverKey: process.env.MIDTRANS_SERVER_KEY,
  clientKey: process.env.MIDTRANS_CLIENT_KEY,
});

// API to make payment of appointment using razor pay
const paymentMidtransClient = async (req, res) => {
  try {
    const { appointmentId } = req.body;
    const appointmentData = await appointmentModel.findById(appointmentId);

    if (!appointmentData || appointmentData.cancelled) {
      return res.json({
        success: false,
        message: "Appointment Cancelled or not found",
      });
    }

    // creating option for midtrans payment
    const parameter = {
      transaction_details: {
        order_id: `ORDER-${appointmentId}-${Date.now()}`,
        gross_amount: appointmentData.amount * 100,
      },
      items_details: [
        {
          id: appointmentData._id,
          price: appointmentData.amount * 100,
          quantity: 1,
          name: `Appointment with ${appointmentData.docData.name}`,
        },
      ],
      customer_details: {
        first_name: appointmentData.userData.name,
        email: appointmentData.userData.email,
      },
    };

    // console.log(parameter);

    const transaction = await snap.createTransaction(parameter);
    res.status(200).json({
      success: true,
      token: transaction.token,
      redirect_url: transaction.redirect_url,
    });
  } catch (error) {
    console.error("Midtrans error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to create transaction",
      error: error.message,
    });
  }
};


// Core Midtrans
const core = new midtransClient.CoreApi({
  isProduction: false,
  serverKey: process.env.MIDTRANS_SERVER_KEY,
  clientKey: process.env.MIDTRANS_CLIENT_KEY,
});


// API to verify payment of midtrans
const verifyMidtrans = async (req, res) => {
  try {
    const {order_id} = req.body
    const orderInfo = await core.transaction.status(order_id)

    console.log(orderInfo)

    const middlePart = orderInfo.order_id.split("-")[1];
    console.log(middlePart)

    if(orderInfo.transaction_status === "settlement"){
        await appointmentModel.findByIdAndUpdate(middlePart, {payment:true})
        res.json({success:true,message:"Payment Successfull"})
    }else{
        res.json({success:false,message:"Payment failed"})      
    }

  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });    
  }
}

// const handleMidtransNontification = async (req, res) => {
//   try {
//     const core = new midtransClient.CoreApi({
//       isProduction: false,
//       serverKey: process.env.MIDTRANS_SERVER_KEY,
//       clientKey: process.env.MIDTRANS_CLIENT_KEY,
//     });

//     const notification = req.body;
//     const statusResponse = await core.transaction.notification(notification);
//     const { order_id, transaction_status } = statusResponse;

//     console.log("🔔 Webhook:", statusResponse);

//     // const { appointmentId } = req.body;
//     const appointmentData = await appointmentModel.findById(order_id);
//       if (!appointmentData) {
//         return res.status(404).json({ success: false, message: "Appointment not found" });
//     }

//     if (transaction_status === "capture" || transaction_status === "settlement") {
//       appointmentData.paymentStatus = "paid";
//     } else if (transaction_status === "pending") {
//       appointmentData.paymentStatus = "pending";
//     } else if (["deny", "cancel", "expire"].includes(transaction_status)) {
//       appointmentData.paymentStatus = "failed";
//     }

//     await appointmentData.save();
//     res.status(200).json({ success: true });

//   } catch (error) {
//     console.error("❌ Midtrans Notification Error:", error);
//     res.status(500).json({ success: false, message: error.message });
//   }
// };

export {
  registerUser,
  loginUser,
  getProfile,
  updateProfile,
  bookAppointment,
  listAppointment,
  cancelAppointment,
  paymentMidtransClient,
  verifyMidtrans
  // handleMidtransNontification
};
