const request = require('supertest');
const app = require('../../app');
const mongoose = require('mongoose');
const User = require('../models/User');

beforeAll(async () => {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/moviereview_test');
  await User.deleteMany({});
});

afterAll(async () => {
  await mongoose.connection.close();
});

describe('Auth endpoints', () => {
  it('registers and logs in a user', async () => {
    const email = 'testuser@example.com';
    const username = 'testuser';
    const res = await request(app).post('/api/auth/register').send({ username, email, password: 'password123' });
    expect(res.statusCode).toBe(201);
    expect(res.body.token).toBeDefined();

    const login = await request(app).post('/api/auth/login').send({ email, password: 'password123' });
    expect(login.statusCode).toBe(200);
    expect(login.body.token).toBeDefined();
  });
});
