// service/authService.js
import { findUserByEmail, createUser, isEmailExist } from '../repository/userRepository.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import OTP from 'otp-generator';
import nodemailer from 'nodemailer';

// OTP đã gửi sẽ được lưu tạm (có thể lưu trong bộ nhớ hoặc cơ sở dữ liệu)
let otpStorage = {};  // Chỉ sử dụng bộ nhớ trong khi làm việc, có thể thay bằng Redis hoặc DB

// Đăng ký người dùng mới
export const registerUserService = async (data) => {
  const { email, password, firstName, lastName } = data;

  if (!email || !password || !firstName || !lastName) {
    throw new Error('All fields are required');
  }

  // Kiểm tra email đã tồn tại chưa
  const existingUser = await isEmailExist(email);
  if (existingUser) {
    throw new Error('Email is already registered');
  }

  // Sinh OTP
  const otp = OTP.generate(6, { upperCase: false, specialChars: false });
  otpStorage[email] = otp;  // Lưu OTP tạm thời vào bộ nhớ

  // Gửi OTP qua email
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: 'Your OTP Code',
    text: `Your OTP code is: ${otp}`,
  };

  await transporter.sendMail(mailOptions);

  return { message: 'OTP sent to your email' };
};

// Kiểm tra OTP khi người dùng nhập
export const verifyOtpService = async (data) => {
  const { email, otp, password, firstName, lastName } = data;

  if (otpStorage[email] === otp) {
    delete otpStorage[email];  // Xóa OTP sau khi kiểm tra thành công

    // Mã hóa mật khẩu
    const hashedPassword = await bcrypt.hash(password, 10);

    // Lưu thông tin người dùng vào MongoDB
    const newUser = await createUser({ 
      email, 
      password: hashedPassword, 
      firstName, 
      lastName 
    });

    return { message: 'OTP verified successfully. You can now create your account.' };
  } else {
    throw new Error('Invalid OTP');
  }
};
// Đăng nhập người dùng
export const loginUserService = async (data) => {
  const { email, password } = data;

  const user = await findUserByEmail(email);
  if (!user) {
    throw new Error('User not found');
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw new Error('Invalid credentials');
  }

  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '1h' });
  return { token };
};

// Quên mật khẩu và gửi OTP
export const forgotPasswordService = async (data) => {
  const { email } = data;

  const otp = OTP.generate(6, { upperCase: false, specialChars: false });

  // Gửi OTP qua email
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: 'Password Reset OTP',
    text: `Your OTP for password reset is: ${otp}`,
  };

  await transporter.sendMail(mailOptions);

  return { message: 'OTP sent to your email' };
};
