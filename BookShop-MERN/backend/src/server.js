import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import Razorpay from 'razorpay';

const app = express();
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:5173' }));
app.use(express.json());
const { Schema, model, Types } = mongoose;

// MongoDB collections (Mongoose models)
const Category = model('Category', new Schema({ name: { type: String, required: true, unique: true }, description: String }));
const Product = model('Product', new Schema({
  name: { type: String, required: true }, description: { type: String, default: '' },
  price: { type: Number, required: true }, previousPrice: Number, author: String,
  imageUrl: String, stock: { type: Number, default: 20 },
  category: { type: Schema.Types.ObjectId, ref: 'Category', required: true }
}, { timestamps: true }));
const User = model('User', new Schema({
  firstName: { type: String, required: true }, lastName: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true }, mobile: String,
  role: { type: String, enum: ['CUSTOMER', 'ADMIN'], default: 'CUSTOMER' }
}, { timestamps: true }));
const CartItem = model('CartItem', new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
  quantity: { type: Number, default: 1, min: 1 }
}, { timestamps: true }));
CartItem.schema.index({ user: 1, product: 1 }, { unique: true });
const Order = model('Order', new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  totalAmount: { type: Number, required: true }, status: { type: String, default: 'PENDING_PAYMENT' },
  shippingAddress: String, razorpayOrderId: String, razorpayPaymentId: String,
  items: [{ product: { type: Schema.Types.ObjectId, ref: 'Product' }, quantity: Number, unitPrice: Number }]
}, { timestamps: true }));

const asyncRoute = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const safeUser = u => ({ id: u._id, firstName: u.firstName, lastName: u.lastName, email: u.email, mobile: u.mobile, role: u.role });
const makeToken = u => jwt.sign({ id: u._id.toString(), role: u.role }, process.env.JWT_SECRET, { expiresIn: '2d' });
const auth = asyncRoute(async (req, res, next) => {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return res.status(401).json({ error: 'Please log in first' });
  try {
    const payload = jwt.verify(header.slice(7), process.env.JWT_SECRET);
    req.user = await User.findById(payload.id).select('-password');
    if (!req.user) return res.status(401).json({ error: 'User not found' });
    next();
  } catch { return res.status(401).json({ error: 'Invalid or expired token' }); }
});
const adminOnly = (req, res, next) => req.user?.role === 'ADMIN' ? next() : res.status(403).json({ error: 'Admin access required' });
const razorpayClient = () => {
  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) throw new Error('Configure Razorpay test keys in backend/.env first');
  return new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID, key_secret: process.env.RAZORPAY_KEY_SECRET });
};

app.get('/api/health', (req, res) => res.json({ status: 'ok', service: 'BookShop MERN API' }));

// Authentication APIs
app.post('/api/auth/register', asyncRoute(async (req, res) => {
  const { firstName, lastName, email, password, mobile } = req.body;
  if (!firstName || !lastName || !email || !password || password.length < 8)
    return res.status(400).json({ error: 'Enter your name, email and password (minimum 8 characters)' });
  if (await User.findOne({ email: email.toLowerCase() })) return res.status(409).json({ error: 'Email is already registered' });
  const user = await User.create({ firstName, lastName, email, mobile, password: await bcrypt.hash(password, 12) });
  res.status(201).json({ token: makeToken(user), user: safeUser(user) });
}));
app.post('/api/auth/login', asyncRoute(async (req, res) => {
  const user = await User.findOne({ email: String(req.body.email || '').toLowerCase() });
  if (!user || !await bcrypt.compare(req.body.password || '', user.password)) return res.status(401).json({ error: 'Invalid email or password' });
  res.json({ token: makeToken(user), user: safeUser(user) });
}));
app.get('/api/auth/me', auth, (req, res) => res.json(safeUser(req.user)));

// Book and category APIs
app.get('/api/categories', asyncRoute(async (req, res) => res.json(await Category.find().sort('name'))));
app.get('/api/products/search', asyncRoute(async (req, res) => {
  const q = String(req.query.q || '');
  const safe = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const rx = new RegExp(safe, 'i');
  res.json(await Product.find({ $or: [{ name: rx }, { author: rx }, { description: rx }] }).populate('category').sort('-createdAt'));
}));
app.get('/api/products', asyncRoute(async (req, res) => {
  const filter = req.query.categoryId && Types.ObjectId.isValid(req.query.categoryId) ? { category: req.query.categoryId } : {};
  res.json(await Product.find(filter).populate('category').sort('-createdAt'));
}));
app.get('/api/products/:id', asyncRoute(async (req, res) => {
  const item = await Product.findById(req.params.id).populate('category');
  if (!item) return res.status(404).json({ error: 'Book not found' });
  res.json(item);
}));
app.post('/api/admin/products', auth, adminOnly, asyncRoute(async (req, res) => res.status(201).json(await Product.create(req.body))));
app.put('/api/admin/products/:id', auth, adminOnly, asyncRoute(async (req, res) => {
  const item = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true }).populate('category');
  if (!item) return res.status(404).json({ error: 'Book not found' });
  res.json(item);
}));
app.delete('/api/admin/products/:id', auth, adminOnly, asyncRoute(async (req, res) => {
  const item = await Product.findByIdAndDelete(req.params.id);
  if (!item) return res.status(404).json({ error: 'Book not found' });
  await CartItem.deleteMany({ product: item._id });
  res.json({ message: 'Book deleted' });
}));
app.post('/api/admin/categories', auth, adminOnly, asyncRoute(async (req, res) => res.status(201).json(await Category.create(req.body))));

// Shopping cart APIs
app.get('/api/cart', auth, asyncRoute(async (req, res) => res.json(await CartItem.find({ user: req.user._id }).populate({ path: 'product', populate: { path: 'category' } }))));
app.post('/api/cart/items', auth, asyncRoute(async (req, res) => {
  const { productId, quantity = 1 } = req.body;
  if (!Types.ObjectId.isValid(productId)) return res.status(400).json({ error: 'Invalid book id' });
  const product = await Product.findById(productId);
  if (!product) return res.status(404).json({ error: 'Book not found' });
  let item = await CartItem.findOne({ user: req.user._id, product: productId });
  if (item) { item.quantity += Math.max(1, Number(quantity) || 1); await item.save(); }
  else item = await CartItem.create({ user: req.user._id, product: productId, quantity: Math.max(1, Number(quantity) || 1) });
  await item.populate({ path: 'product', populate: { path: 'category' } });
  res.status(201).json(item);
}));
app.patch('/api/cart/items/:id', auth, asyncRoute(async (req, res) => {
  const quantity = Number(req.body.quantity);
  if (!Number.isInteger(quantity) || quantity < 1) return res.status(400).json({ error: 'Quantity must be at least 1' });
  const item = await CartItem.findOneAndUpdate({ _id: req.params.id, user: req.user._id }, { quantity }, { new: true }).populate('product');
  if (!item) return res.status(404).json({ error: 'Cart item not found' });
  res.json(item);
}));
app.delete('/api/cart/items/:id', auth, asyncRoute(async (req, res) => {
  const result = await CartItem.deleteOne({ _id: req.params.id, user: req.user._id });
  if (!result.deletedCount) return res.status(404).json({ error: 'Cart item not found' });
  res.json({ message: 'Item removed' });
}));

// Order APIs
app.post('/api/orders/checkout', auth, asyncRoute(async (req, res) => {
  const cart = await CartItem.find({ user: req.user._id }).populate('product');
  if (!cart.length) return res.status(400).json({ error: 'Your cart is empty' });
  const items = cart.map(c => ({ product: c.product._id, quantity: c.quantity, unitPrice: c.product.price }));
  const totalAmount = cart.reduce((sum, c) => sum + c.product.price * c.quantity, 0);
  const order = await Order.create({ user: req.user._id, items, totalAmount, shippingAddress: req.body.address });
  res.status(201).json({ id: order._id, totalAmount, status: order.status, shippingAddress: order.shippingAddress, items: cart.map(c => ({ product: c.product, quantity: c.quantity, unitPrice: c.product.price })) });
}));
app.get('/api/orders', auth, asyncRoute(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort('-createdAt').populate('items.product');
  res.json(orders.map(o => ({ id: o._id, totalAmount: o.totalAmount, status: o.status, createdAt: o.createdAt, items: o.items.map(i => ({ product: i.product, quantity: i.quantity, unitPrice: i.unitPrice })) })));
}));

// Razorpay payment APIs
app.post('/api/payments/create-order', auth, asyncRoute(async (req, res) => {
  const order = await Order.findOne({ _id: req.body.orderId, user: req.user._id });
  if (!order) return res.status(404).json({ error: 'Order not found' });
  const payment = await razorpayClient().orders.create({ amount: Math.round(order.totalAmount * 100), currency: 'INR', receipt: `bookshop_${order._id}` });
  order.razorpayOrderId = payment.id; await order.save();
  res.json({ keyId: process.env.RAZORPAY_KEY_ID, razorpayOrderId: payment.id, amount: payment.amount, currency: payment.currency, orderId: order._id });
}));
app.post('/api/payments/verify', auth, asyncRoute(async (req, res) => {
  const { orderId, razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body;
  const order = await Order.findOne({ _id: orderId, user: req.user._id });
  if (!order || order.razorpayOrderId !== razorpayOrderId) return res.status(400).json({ error: 'Order mismatch' });
  const expected = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || '').update(`${razorpayOrderId}|${razorpayPaymentId}`).digest('hex');
  const a = Buffer.from(expected); const b = Buffer.from(razorpaySignature || '');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return res.status(400).json({ error: 'Payment signature invalid' });
  order.razorpayPaymentId = razorpayPaymentId; order.status = 'PAID'; await order.save();
  await CartItem.deleteMany({ user: req.user._id });
  res.json({ message: 'Payment verified', order });
}));
app.post('/api/contact', (req, res) => res.json({ message: `Thanks, ${req.body.name || 'reader'}. Your message has been received.` }));

app.use((err, req, res, next) => {
  console.error(err);
  if (err.code === 11000) return res.status(409).json({ error: 'This record already exists' });
  res.status(400).json({ error: err.message || 'Request failed' });
});

async function seedDatabase() {
  if (await Category.countDocuments() !== 0) return;
  const categories = await Category.insertMany(['Fiction', 'Business', 'Technology', 'Self Help'].map(name => ({ name })));
  const byName = Object.fromEntries(categories.map(c => [c.name, c._id]));
  await Product.insertMany([
    { name: 'The Merchant of Venice', author: 'William Shakespeare', description: 'A classic play about justice, mercy and friendship.', price: 299, previousPrice: 399, imageUrl: '/book-covers/the-merchant-of-venice-original-imae58pkrdg2zjdd.webp', category: byName.Fiction },
    { name: 'Rich Dad Poor Dad', author: 'Robert T. Kiyosaki', description: 'A personal finance classic about money and investing.', price: 349, previousPrice: 499, imageUrl: '/book-covers/richdad.jpg', category: byName.Business },
    { name: 'The Hard Thing About Hard Things', author: 'Ben Horowitz', description: 'Practical lessons on building and leading companies.', price: 499, previousPrice: 599, imageUrl: '/book-covers/the-hard-thing-about-hard-things-by-ben-horowitz.webp', category: byName.Business },
    { name: 'Call Me by Your Name', author: 'André Aciman', description: 'A coming-of-age literary novel.', price: 399, previousPrice: 449, imageUrl: '/book-covers/call_me_by_your_name.jpg', category: byName.Fiction },
    { name: 'Five Feet Apart', author: 'Rachael Lippincott', description: 'A contemporary young-adult romance.', price: 299, previousPrice: 349, imageUrl: '/book-covers/five_feet_apart.jpg', category: byName.Fiction },
    { name: 'The Innovators', author: 'Walter Isaacson', description: 'Stories behind the people who shaped the digital revolution.', price: 449, previousPrice: 549, imageUrl: '/book-covers/inovators.jpg', category: byName.Technology }
  ]);
}

async function start() {
  if (!process.env.MONGODB_URI || !process.env.JWT_SECRET) throw new Error('Set MONGODB_URI and JWT_SECRET in backend/.env');
  await mongoose.connect(process.env.MONGODB_URI);
  await seedDatabase();
  const port = process.env.PORT || 8080;
  app.listen(port, () => console.log(`BookShop MERN API running at http://localhost:${port}/api`));
}
start().catch(error => { console.error('Startup failed:', error.message); process.exit(1); });
