# 🔧 FitNet Fitness Backend API

RESTful API built with Node.js, Express, and MongoDB for the FitNet Fitness Gym Management System.

## 🚀 Quick Start

### Installation
```bash
npm install
```

### Environment Setup
Create a `.env` file in the root directory:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/fitnet-fitness
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

### Run the Server
```bash
# Development mode with nodemon
npm run dev

# Production mode
npm start
```

The API will be available at `http://localhost:5000`

## 📡 API Endpoints

### Health Check
```
GET /api/health
```
Returns server status and timestamp.

### Members API

#### Get All Members
```
GET /api/members
Query Parameters:
  - status: Active|Pending|Inactive|Expired
  - plan: Basic|Premium|VIP
  - search: string (searches name, email, phone)
  - page: number (default: 1)
  - limit: number (default: 10)

Response: {
  success: true,
  count: 10,
  total: 100,
  page: 1,
  pages: 10,
  data: [Member]
}
```

#### Get Single Member
```
GET /api/members/:id

Response: {
  success: true,
  data: Member
}
```

#### Create Member
```
POST /api/members
Body: {
  fullName: string (required, 2-100 chars),
  email: string (required, valid email),
  phoneNumber: string (required, 10-15 digits),
  gender: "Male"|"Female"|"Other" (required),
  membershipPlan: "Basic"|"Premium"|"VIP" (required),
  paymentMethod: "Cash"|"Credit Card"|"Debit Card"|"Bank Transfer"|"E-Wallet",
  notes: string (max 500 chars)
}

Response: {
  success: true,
  message: "Member registered successfully!",
  data: Member
}
```

#### Update Member
```
PUT /api/members/:id
Body: {
  // Any member fields to update
}

Response: {
  success: true,
  message: "Member updated successfully",
  data: Member
}
```

#### Delete Member
```
DELETE /api/members/:id

Response: {
  success: true,
  message: "Member deleted successfully"
}
```

#### Get Member Statistics
```
GET /api/members/stats

Response: {
  success: true,
  data: {
    total: number,
    active: number,
    pending: number,
    expired: number,
    byPlan: [
      { _id: "Basic", count: 10 },
      { _id: "Premium", count: 20 },
      { _id: "VIP", count: 5 }
    ]
  }
}
```

### Contact/Messages API

#### Get All Messages
```
GET /api/contact
Query Parameters:
  - status: New|Read|Replied|Archived
  - page: number (default: 1)
  - limit: number (default: 10)

Response: {
  success: true,
  count: 10,
  total: 50,
  page: 1,
  pages: 5,
  data: [Message]
}
```

#### Create Message
```
POST /api/contact
Body: {
  name: string (required, 2-100 chars),
  email: string (required, valid email),
  subject: string (max 200 chars),
  message: string (required, 10-1000 chars)
}

Response: {
  success: true,
  message: "Your message has been sent successfully!",
  data: Message
}
```

#### Update Message
```
PUT /api/contact/:id
Body: {
  status: "New"|"Read"|"Replied"|"Archived",
  isRead: boolean
}

Response: {
  success: true,
  message: "Message updated successfully",
  data: Message
}
```

#### Delete Message
```
DELETE /api/contact/:id

Response: {
  success: true,
  message: "Message deleted successfully"
}
```

### Authentication API

#### Register Admin
```
POST /api/auth/register
Body: {
  name: string (required),
  email: string (required, valid email),
  password: string (required, min 6 chars),
  role: "admin"|"staff" (default: "admin")
}

Response: {
  success: true,
  message: "Admin registered successfully",
  data: {
    id: string,
    name: string,
    email: string,
    role: string,
    token: string
  }
}
```

#### Login Admin
```
POST /api/auth/login
Body: {
  email: string (required),
  password: string (required)
}

Response: {
  success: true,
  message: "Login successful",
  data: {
    id: string,
    name: string,
    email: string,
    role: string,
    token: string
  }
}
```

#### Get Admin Profile
```
GET /api/auth/me
Headers: {
  Authorization: "Bearer <token>"
}

Response: {
  success: true,
  data: Admin
}
```

## 🗃️ Database Models

### Member Schema
```javascript
{
  fullName: String (required, 2-100 chars),
  email: String (required, unique, valid email),
  phoneNumber: String (required, 10-15 digits),
  gender: Enum ["Male", "Female", "Other"],
  membershipPlan: Enum ["Basic", "Premium", "VIP"],
  paymentMethod: Enum ["Cash", "Credit Card", etc.],
  membershipStatus: Enum ["Active", "Inactive", "Pending", "Expired"],
  joinDate: Date (default: now),
  expiryDate: Date (calculated based on plan),
  notes: String (max 500 chars),
  createdAt: Date (auto),
  updatedAt: Date (auto)
}
```

### Message Schema
```javascript
{
  name: String (required, 2-100 chars),
  email: String (required, valid email),
  subject: String (max 200 chars),
  message: String (required, 10-1000 chars),
  status: Enum ["New", "Read", "Replied", "Archived"],
  isRead: Boolean (default: false),
  createdAt: Date (auto),
  updatedAt: Date (auto)
}
```

### Admin Schema
```javascript
{
  email: String (required, unique, valid email),
  password: String (required, hashed, min 6 chars),
  name: String (required),
  role: Enum ["admin", "staff"],
  isActive: Boolean (default: true),
  lastLogin: Date,
  createdAt: Date (auto),
  updatedAt: Date (auto)
}
```

## 🔒 Authentication

The API uses JWT (JSON Web Tokens) for authentication.

### Protected Routes
Routes that require authentication:
- `GET /api/auth/me`

To access protected routes, include the JWT token in the Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

### Token Expiration
Tokens expire after 30 days. Users must login again after expiration.

## ⚠️ Error Handling

### Error Response Format
```json
{
  "success": false,
  "message": "Error message",
  "errors": ["Validation error 1", "Validation error 2"]
}
```

### HTTP Status Codes
- `200` - Success
- `201` - Created
- `400` - Bad Request (validation errors)
- `401` - Unauthorized
- `404` - Not Found
- `500` - Internal Server Error

## 🧪 Testing the API

### Using curl

**Create a member:**
```bash
curl -X POST http://localhost:5000/api/members \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "John Doe",
    "email": "john@example.com",
    "phoneNumber": "0123456789",
    "gender": "Male",
    "membershipPlan": "Premium"
  }'
```

**Login as admin:**
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@fitnetfitness.com",
    "password": "admin123"
  }'
```

### Using Postman
1. Import the collection (if provided)
2. Set base URL: `http://localhost:5000/api`
3. For protected routes, add token to Authorization header

## 📦 Dependencies

### Production
- **express** - Web framework
- **mongoose** - MongoDB ODM
- **cors** - Enable CORS
- **dotenv** - Environment variables
- **bcryptjs** - Password hashing
- **jsonwebtoken** - JWT authentication
- **express-validator** - Input validation

### Development
- **nodemon** - Auto-restart server on changes

## 🔧 Scripts

```bash
# Start server
npm start

# Start with nodemon (development)
npm run dev
```

## 🌐 Deployment

### Heroku
```bash
git init
heroku create fitnet-fitness-api
heroku config:set MONGODB_URI=<your_mongodb_uri>
heroku config:set JWT_SECRET=<your_jwt_secret>
git push heroku main
```

### Railway
1. Connect GitHub repository
2. Add environment variables
3. Deploy automatically

## 📝 Notes

- **Security**: Change `JWT_SECRET` in production
- **Database**: Use MongoDB Atlas for production
- **Validation**: All inputs are validated and sanitized
- **CORS**: Configure allowed origins in production
- **Rate Limiting**: Consider adding rate limiting for production

---

Built with Node.js and Express
