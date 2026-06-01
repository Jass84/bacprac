# E-commerce Product Catalog API

Simple backend project built with Node.js, Express, MongoDB, and JWT authentication.

## Features
- Register and login APIs
- Protected profile route
- Full CRUD for products
- MongoDB database integration with Mongoose
- Validation and error handling middleware
- Filtering and sorting for products
- Automated API tests using Jest and Supertest

## Run Locally
1. Install dependencies: `npm install`
2. Create a `.env` file using `.env.example`
3. Start the server: `npm run dev`
4. Run tests: `npm test`

## Main API Routes
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/products`
- `GET /api/products/:id`
- `POST /api/products`
- `PUT /api/products/:id`
- `DELETE /api/products/:id`
