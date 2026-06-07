import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import User from '../models/userModel.js';

// Base helper for JSON user repository
const JSON_FILE_DIR = path.resolve('data');
const JSON_FILE_PATH = path.join(JSON_FILE_DIR, 'users.json');

// Ensure directories and fallback files exist
const initUserJsonDb = () => {
  if (!fs.existsSync(JSON_FILE_DIR)) {
    fs.mkdirSync(JSON_FILE_DIR, { recursive: true });
  }
  if (!fs.existsSync(JSON_FILE_PATH)) {
    fs.writeFileSync(JSON_FILE_PATH, JSON.stringify([], null, 2));
  }
};


class JsonUserRepository {
  constructor() {
    initUserJsonDb();
  }

  async _readData() {
    try {
      const data = await fs.promises.readFile(JSON_FILE_PATH, 'utf-8');
      return JSON.parse(data);
    } catch (error) {
      console.error('Error reading JSON User DB file:', error);
      return [];
    }
  }

  async _writeData(data) {
    try {
      await fs.promises.writeFile(JSON_FILE_PATH, JSON.stringify(data, null, 2));
    } catch (error) {
      console.error('Error writing to JSON User DB file:', error);
      throw new Error('Failed to persist user data to disk.');
    }
  }

  async create(userData) {
    const data = await this._readData();

    // Check for duplicate email
    const duplicate = data.find(u => u.email.toLowerCase() === userData.email.toLowerCase());
    if (duplicate) {
      const error = new Error('A user with this email already exists.');
      error.code = 11000;
      error.keyValue = { email: userData.email };
      throw error;
    }

    // Check if this is the first user
    const isFirstUser = data.length === 0;

    // Hash password
    const hashedPassword = await bcrypt.hash(userData.password, 10);
    const now = new Date().toISOString();

    const newUser = {
      _id: Math.random().toString(36).substr(2, 9),
      name: userData.name,
      email: userData.email.toLowerCase(),
      password: hashedPassword,
      createdAt: now,
      updatedAt: now
    };

    data.push(newUser);
    await this._writeData(data);
    
    // If first user, trigger legacy leads migration
    if (isFirstUser) {
      try {
        const leadRepoModule = await import('./leadRepository.js');
        const leadRepo = leadRepoModule.default();
        await leadRepo.migrateLegacyLeads(newUser._id);
      } catch (err) {
        console.error('Failed to migrate legacy leads in JsonUserRepository:', err);
      }
    }

    // Return user without password
    const { password, ...userWithoutPassword } = newUser;
    return userWithoutPassword;
  }

  async findByEmail(email) {
    const data = await this._readData();
    return data.find(u => u.email.toLowerCase() === email.toLowerCase()) || null;
  }

  async findById(id) {
    const data = await this._readData();
    const user = data.find(u => u._id === id);
    if (!user) return null;
    return user;
  }
}

class MongoUserRepository {
  async create(userData) {
    // Hash password
    const hashedPassword = await bcrypt.hash(userData.password, 10);
    
    // Check if this is the first user
    const isFirstUser = (await User.countDocuments()) === 0;

    const user = new User({
      ...userData,
      password: hashedPassword
    });
    const savedUser = await user.save();
    const savedUserObj = savedUser.toObject();

    // If first user, trigger legacy leads migration
    if (isFirstUser) {
      try {
        const leadRepoModule = await import('./leadRepository.js');
        const leadRepo = leadRepoModule.default();
        await leadRepo.migrateLegacyLeads(savedUserObj._id);
      } catch (err) {
        console.error('Failed to migrate legacy leads in MongoUserRepository:', err);
      }
    }

    return savedUserObj;
  }

  async findByEmail(email) {
    const user = await User.findOne({ email: email.toLowerCase() });
    return user ? user.toObject() : null;
  }

  async findById(id) {
    const user = await User.findById(id);
    return user ? user.toObject() : null;
  }
}

// Instantiate Repository based on Env Settings or Availability
let userRepository;

export const initializeUserRepository = async (mongoUri) => {
  if (mongoUri) {
    try {
      userRepository = new MongoUserRepository();
      return true;
    } catch (e) {
      console.warn('Failed to configure MongoDB User Repository. Falling back to JSON database.', e);
    }
  }

  console.log('UserRepository: MONGODB_URI not provided or database connection is offline.');
  console.log(`UserRepository: Falling back to local file storage at: ${JSON_FILE_PATH}`);
  userRepository = new JsonUserRepository();
  return false;
};

// Export active repository proxy
export const getUserRepository = () => {
  if (!userRepository) {
    userRepository = new JsonUserRepository();
  }
  return userRepository;
};

export default getUserRepository;
