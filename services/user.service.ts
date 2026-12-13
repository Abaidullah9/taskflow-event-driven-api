import User from '../models/user.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { Messages } from '../utils/helper/constants/message.js';
import client from '../config/redis.js';
import { producer } from '../config/kafka.js';
import type { IRegisterUserDto, ILoginUserDto, IUserProfileDto } from '../utils/dtos/user.dto.js';

const generateToken = (id: string) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'supersecretjwtkey', {
    expiresIn: '120m',
  });
};

const registerUser = async (userData: IRegisterUserDto) => {
  const { name, email, password } = userData;
  if (!name || !email || !password) throw new Error(Messages.MSG_MISSING_REQUIRED_FIELDS);
  if (await User.findOne({ email })) throw new Error(Messages.MSG_USER_ALREADY_EXISTS);

  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  const user = await User.create({ name, email, password: hashedPassword });
  if (!user) throw new Error(Messages.MSG_INVALID_DATA);

  const profile: IUserProfileDto = {
    _id: user.id,
    name: user.name,
    email: user.email,
  };

  await client.set(`user:${user.id}`, JSON.stringify(profile), { EX: 3600 });

  producer
    .send({
      topic: 'tasks-event',
      messages: [
        {
          key: user.id,
          value: JSON.stringify({
            type: 'user-created',
            userId: user.id,
            name: user.name,
            email: user.email,
            timestamp: new Date().toISOString(),
          }),
        },
      ],
    })
    .catch((error: unknown) => {
      console.error('Kafka User Created Event Failed to Send', error);
    });

  return {
    ...profile,
    token: generateToken(user.id.toString()),
  };
};

const loginUser = async (userData: ILoginUserDto) => {
  const { email, password } = userData;
  if (!email || !password) throw new Error(Messages.MSG_MISSING_REQUIRED_FIELDS);

  const user = await User.findOne({ email });
  if (!user) throw new Error(Messages.MSG_INVALID_CREDENTIALS);

  const profile: IUserProfileDto = {
    _id: user.id,
    name: user.name,
    email: user.email,
  };

  if (user.password && (await bcrypt.compare(password, user.password))) {
    await client.set(`user:${user.id}`, JSON.stringify(profile), { EX: 3600 });
    producer
      .send({
        topic: 'tasks-event',
        messages: [
          {
            key: user.id,
            value: JSON.stringify({
              type: 'user-logged-in',
              userId: user.id,
              timestamp: new Date().toISOString(),
            }),
          },
        ],
      })
      .catch((error: unknown) => {
        console.error('Kafka User Logged In Event Failed to Send', error);
      });
    return {
      ...profile,
      token: generateToken(user.id.toString()),
    };
  }

  throw new Error(Messages.MSG_INVALID_CREDENTIALS);
};

const getUserProfile = async (userId: string) => {
  const cachedProfile = await client.get(`user:${userId}`);
  if (cachedProfile) {
    return JSON.parse(cachedProfile) as IUserProfileDto;
  }

  const user = await User.findById(userId).select('-password');
  if (!user) throw new Error(Messages.MSG_USER_NOT_FOUND);

  const profile: IUserProfileDto = {
    _id: user.id,
    name: user.name,
    email: user.email,
  };

  await client.set(`user:${userId}`, JSON.stringify(profile), { EX: 3600 });
  return profile;
};

export default {
  registerUser,
  loginUser,
  getUserProfile,
};
