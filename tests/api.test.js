const request = require('supertest');

jest.mock('../src/models/User', () => ({
  findOne: jest.fn(),
  findById: jest.fn(),
  create: jest.fn()
}));

jest.mock('../src/models/Product', () => ({
  find: jest.fn(),
  findById: jest.fn(),
  create: jest.fn(),
  findByIdAndUpdate: jest.fn(),
  findByIdAndDelete: jest.fn()
}));

const jwt = require('jsonwebtoken');
const app = require('../src/app');
const User = require('../src/models/User');
const Product = require('../src/models/Product');

const authToken = jwt.sign({ id: 'user-1' }, process.env.JWT_SECRET);

const mockUser = {
  _id: 'user-1',
  name: 'Test User',
  email: 'test@example.com',
  comparePassword: jest.fn()
};

beforeEach(() => {
  jest.clearAllMocks();
  User.findOne.mockImplementation(() => ({
    select: jest.fn().mockResolvedValue(mockUser)
  }));
  User.findById.mockResolvedValue(mockUser);
  User.create.mockResolvedValue(mockUser);
  mockUser.comparePassword.mockResolvedValue(true);
});

describe('Health check', () => {
  test('GET /api/health returns OK', async () => {
    const response = await request(app).get('/api/health');
    expect(response.status).toBe(200);
    expect(response.body.message).toBe('API is running');
  });
});

describe('Auth APIs', () => {
  test('POST /api/auth/register creates a user', async () => {
    User.findOne.mockResolvedValue(null);
    User.create.mockResolvedValue({
      _id: 'user-2',
      name: 'New User',
      email: 'new@example.com'
    });

    const response = await request(app).post('/api/auth/register').send({
      name: 'New User',
      email: 'new@example.com',
      password: 'password123'
    });

    expect(response.status).toBe(201);
    expect(response.body.user.email).toBe('new@example.com');
    expect(response.body.token).toBeDefined();
  });

  test('POST /api/auth/login logs in a user', async () => {
    User.findOne.mockImplementation(() => ({
      select: jest.fn().mockResolvedValue(mockUser)
    }));
    mockUser.comparePassword.mockResolvedValue(true);

    const response = await request(app).post('/api/auth/login').send({
      email: 'test@example.com',
      password: 'password123'
    });

    expect(response.status).toBe(200);
    expect(response.body.token).toBeDefined();
  });

  test('GET /api/auth/me returns protected profile', async () => {
    const response = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${authToken}`);

    expect(response.status).toBe(200);
    expect(response.body.user.email).toBe('test@example.com');
  });
});

describe('Product APIs', () => {
  test('POST /api/products creates a product', async () => {
    Product.create.mockResolvedValue({
      _id: 'product-1',
      name: 'Laptop',
      description: 'A powerful laptop for study and work',
      price: 65000,
      category: 'Electronics',
      stock: 10,
      imageUrl: 'https://example.com/laptop.jpg'
    });

    const response = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        name: 'Laptop',
        description: 'A powerful laptop for study and work',
        price: 65000,
        category: 'Electronics',
        stock: 10,
        imageUrl: 'https://example.com/laptop.jpg'
      });

    expect(response.status).toBe(201);
    expect(response.body.product.name).toBe('Laptop');
  });

  test('GET /api/products returns all products', async () => {
    Product.find.mockReturnValue({
      sort: jest.fn().mockResolvedValue([
        {
          _id: 'product-2',
          name: 'Phone',
          description: 'A smart phone with modern features',
          price: 25000,
          category: 'Electronics',
          stock: 5
        }
      ])
    });

    const response = await request(app).get('/api/products');
    expect(response.status).toBe(200);
    expect(response.body.count).toBe(1);
  });

  test('GET /api/products/:id returns one product', async () => {
    Product.findById.mockResolvedValue({
      _id: 'product-3',
      name: 'Tablet',
      description: 'A tablet for media and study use',
      price: 30000,
      category: 'Electronics',
      stock: 4
    });

    const response = await request(app).get('/api/products/product-3');
    expect(response.status).toBe(200);
    expect(response.body.product.name).toBe('Tablet');
  });

  test('PUT /api/products/:id updates a product', async () => {
    Product.findByIdAndUpdate.mockResolvedValue({
      _id: 'product-4',
      name: 'Monitor',
      description: 'A 24 inch monitor for work',
      price: 10000,
      category: 'Electronics',
      stock: 6
    });

    const response = await request(app)
      .put('/api/products/product-4')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ price: 10000, stock: 6 });

    expect(response.status).toBe(200);
    expect(response.body.product.price).toBe(10000);
    expect(response.body.product.stock).toBe(6);
  });

  test('DELETE /api/products/:id deletes a product', async () => {
    Product.findByIdAndDelete.mockResolvedValue({ _id: 'product-5' });

    const response = await request(app)
      .delete('/api/products/product-5')
      .set('Authorization', `Bearer ${authToken}`);

    expect(response.status).toBe(200);
    expect(response.body.message).toBe('Product deleted successfully');
  });

  test('GET /api/products supports filtering and sorting', async () => {
    Product.find.mockReturnValue({
      sort: jest.fn().mockResolvedValue([
        {
          _id: 'product-6',
          name: 'Keyboard',
          description: 'Mechanical keyboard for typing',
          price: 4000,
          category: 'Electronics',
          stock: 2
        }
      ])
    });

    const response = await request(app).get('/api/products?category=Electronics&sortBy=price&order=asc');
    expect(response.status).toBe(200);
    expect(response.body.count).toBe(1);
    expect(response.body.products[0].name).toBe('Keyboard');
  });
});
