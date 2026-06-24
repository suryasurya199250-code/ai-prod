const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ai-product-recommender';
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:3000';

app.use(cors({ origin: [CLIENT_URL, 'http://localhost:5173'].filter(Boolean) }));
app.use(express.json());

mongoose.set('strictQuery', false);

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, minlength: 6 },
  createdAt: { type: Date, default: Date.now }
});

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  category: { type: String, required: true, trim: true },
  price: { type: Number, required: true },
  description: { type: String, required: true, trim: true },
  image: { type: String, default: '' },
  rating: { type: Number, default: 4.5 },
  inStock: { type: Boolean, default: true },
  features: { type: [String], default: [] },
  createdAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', userSchema);
const Product = mongoose.model('Product', productSchema);

function signToken(user) {
  return jwt.sign({ id: user._id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
}

function authenticateToken(req, res, next) {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) {
    return res.status(401).json({ message: 'Authentication token missing.' });
  }

  jwt.verify(token, JWT_SECRET, (error, decoded) => {
    if (error) {
      return res.status(403).json({ message: 'Invalid or expired token.' });
    }
    req.user = decoded;
    next();
  });
}

const seedProducts = [
  {
    name: 'Nova Smart Speaker',
    category: 'Audio',
    price: 149,
    description: 'Immersive sound with voice assistants and multi-room support.',
    image: 'https://images.unsplash.com/photo-1518444065439-e933c06ce9cd?auto=format&fit=crop&w=900&q=80',
    rating: 4.8,
    inStock: true,
    features: ['Voice control', 'Voice assistant', 'Wi-Fi']
  },
  {
    name: 'Luma Pro Laptop',
    category: 'Computers',
    price: 1299,
    description: 'Ultra-light productivity laptop with a 14-hour battery life.',
    image: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=900&q=80',
    rating: 4.7,
    inStock: true,
    features: ['14-hour battery', 'Lightweight', 'Fast SSD']
  },
  {
    name: 'Orbit Fitness Band',
    category: 'Wearables',
    price: 89,
    description: 'Track sleep, daily movement, and recovery with a sleek band.',
    image: 'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?auto=format&fit=crop&w=900&q=80',
    rating: 4.6,
    inStock: true,
    features: ['Sleep tracking', 'Water resistant', 'Heart rate']
  },
  {
    name: 'Halo Camera Drone',
    category: 'Drones',
    price: 599,
    description: 'Capture cinematic footage with stabilized 4K video and auto tracking.',
    image: 'https://images.unsplash.com/photo-1473968512647-3e447244af8f?auto=format&fit=crop&w=900&q=80',
    rating: 4.9,
    inStock: true,
    features: ['4K camera', 'Obstacle sensing', 'Auto follow']
  },
  {
    name: 'Aero Vacuum Cleaner',
    category: 'Home',
    price: 249,
    description: 'Quiet and powerful cleanup for modern living spaces.',
    image: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=900&q=80',
    rating: 4.5,
    inStock: true,
    features: ['HEPA filter', 'Quiet mode', 'Smart docking']
  },
  {
    name: 'Pulse Gaming Headset',
    category: 'Audio',
    price: 159,
    description: 'Low-latency sound design for competitive gaming sessions.',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80',
    rating: 4.8,
    inStock: true,
    features: ['3D audio', 'Noise canceling', 'Comfort fit']
  },
  {
    name: 'Crest Smart Watch',
    category: 'Wearables',
    price: 229,
    description: 'A premium wellness companion that blends elegant design with intelligence.',
    image: 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=900&q=80',
    rating: 4.7,
    inStock: true,
    features: ['GPS', 'ECG', 'Workout tracking']
  },
  {
    name: 'Kinetic Mechanical Keyboard',
    category: 'Peripherals',
    price: 129,
    description: 'Switches tuned for speed and tactile feedback on every keystroke.',
    image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=900&q=80',
    rating: 4.6,
    inStock: true,
    features: ['Hot-swappable', 'RGB lighting', 'Compact layout']
  },
  {
    name: 'North Rim Electric Blender',
    category: 'Kitchen',
    price: 99,
    description: 'Blend smoothies, soups, and sauces in one sleek machine.',
    image: 'https://images.unsplash.com/photo-1577308856961-45f0b1d0f666?auto=format&fit=crop&w=900&q=80',
    rating: 4.4,
    inStock: true,
    features: ['Pre-programmed', 'Easy clean', 'Powerful motor']
  },
  {
    name: 'Zen Air Purifier',
    category: 'Home',
    price: 179,
    description: 'Freshen indoor air with a quiet purifier built for everyday comfort.',
    image: 'https://images.unsplash.com/photo-1584824486509-112e4181ff6b?auto=format&fit=crop&w=900&q=80',
    rating: 4.8,
    inStock: true,
    features: ['HEPA', 'Air quality sensor', 'App control']
  }
];

async function seedIfEmpty() {
  try {
    const count = await Product.countDocuments();
    if (count === 0) {
      await Product.insertMany(seedProducts);
      console.log('Seeded 10 products.');
    }
  } catch (error) {
    console.error('Seeding failed:', error);
  }
}

app.get('/health', (_req, res) => res.json({ status: 'ok' }));

app.post('/api/auth/signup', async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Please provide name, email, and password.' });
  }

  try {
    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(409).json({ message: 'A user with that email already exists.' });
    }

    const user = await User.create({ name, email, password });
    const token = signToken(user);
    return res.status(201).json({ token, user: { id: user._id, name: user.name, email: user.email } });
  } catch (error) {
    return res.status(500).json({ message: 'Unable to create account.', error: error.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: 'Please provide email and password.' });
  }

  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: 'No account found for that email.' });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Incorrect password.' });
    }

    const token = signToken(user);
    return res.json({ token, user: { id: user._id, name: user.name, email: user.email } });
  } catch (error) {
    return res.status(500).json({ message: 'Unable to sign in.', error: error.message });
  }
});

app.get('/api/auth/me', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }
    return res.json({ user });
  } catch (error) {
    return res.status(500).json({ message: 'Could not load account.' });
  }
});

app.get('/api/products', async (_req, res) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 });
    return res.json({ products });
  } catch (error) {
    return res.status(500).json({ message: 'Could not load products.' });
  }
});

app.post('/api/products', authenticateToken, async (req, res) => {
  try {
    const product = await Product.create(req.body);
    return res.status(201).json({ product });
  } catch (error) {
    return res.status(500).json({ message: 'Could not create product.', error: error.message });
  }
});

app.put('/api/products/:id', authenticateToken, async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }
    return res.json({ product });
  } catch (error) {
    return res.status(500).json({ message: 'Could not update product.', error: error.message });
  }
});

app.delete('/api/products/:id', authenticateToken, async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }
    return res.json({ success: true });
  } catch (error) {
    return res.status(500).json({ message: 'Could not delete product.', error: error.message });
  }
});

app.get('/api/ai/recommendations', authenticateToken, async (_req, res) => {
  try {
    const products = await Product.find().sort({ rating: -1 }).limit(8);
    const recommendations = products.slice(0, 4).map((product, index) => ({
      _id: `${product._id}-${index}`,
      name: product.name,
      reason: `Our mock AI believes ${product.name} is a strong match because it combines ${product.features.slice(0, 2).join(' and ')} with an excellent ${product.category.toLowerCase()} profile.`,
      confidence: 88 + index * 2,
      price: product.price
    }));
    return res.json({ recommendations });
  } catch (error) {
    return res.status(500).json({ message: 'Could not generate recommendations.', error: error.message });
  }
});

async function start() {
  try {
    await mongoose.connect(MONGODB_URI, {
      serverSelectionTimeoutMS: 5000
    });
    console.log('MongoDB connected.');
    await seedIfEmpty();
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

start();
