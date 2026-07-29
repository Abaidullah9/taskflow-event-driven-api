import User from '../models/user.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const generateToken = (id: string) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'secret', {
    expiresIn: '120m',
  });
};

export default {
  registerUser: async (userData: any) => {
    const { name, email, password } = userData;
    if (!name || !email || !password) throw new Error('please provide all fields');
    if (await User.findOne({ email })) throw new Error('user already exists');

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await User.create({ name, email, password: hashedPassword });
    if (!user) throw new Error('invalid user data');

    return {
      _id: user.id,
      name: user.name,
      email: user.email,
      token: generateToken(user.id.toString()),
    };
  },

  loginUser: async (userData: any) => {
    const { email, password } = userData;
    const user = await User.findOne({ email });

    if (user && user.password && (await bcrypt.compare(password, user.password))) {
      return {
        _id: user.id,
        name: user.name,
        email: user.email,
        token: generateToken(user.id.toString()),
      };
    }
    throw new Error('invalid credentials');
  },

  getUserProfile: async (userId: string) => {
    const user = await User.findById(userId).select('-password');
    if (!user) throw new Error('user not found');
    return user;
  }
};
