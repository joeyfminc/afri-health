# Naija-Health Server Setup Guide

Complete guide for setting up and running the Naija-Health Express/TypeScript server.

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v18.0.0 or higher) - [Download here](https://nodejs.org/)
- **npm** (v9.0.0 or higher) - Comes with Node.js
- **Git** - [Download here](https://git-scm.com/)
- A code editor (VS Code recommended)

### Verify Installation

```powershell
node --version    # Should show v18.0.0 or higher
npm --version     # Should show v9.0.0 or higher
```

## 🚀 Quick Start

### 1. Install Dependencies

Navigate to the phase1 directory and install all required packages:

```powershell
cd C:\Users\NERC\Documents\GitHub\afri-health\phase1
npm install
```

This will install all dependencies listed in `package.json`, including:
- Express.js (web framework)
- TypeScript (type safety)
- CORS, Helmet (security)
- Morgan (logging)
- And more...

### 2. Configure Environment Variables

Copy the example environment file and configure it:

```powershell
Copy-Item .env.example .env
```

Edit `.env` with your preferred settings:

```env
PORT=3000
NODE_ENV=development
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:3001
```

### 3. Start Development Server

Start the server with hot-reload enabled:

```powershell
npm run dev
```

You should see output like:

```
==================================================
🏥 Naija-Health Server Started
==================================================
📡 Server running on port: 3000
🌍 Environment: development
🕒 Started at: 2025-01-18T10:30:00.000Z
==================================================
📚 Available endpoints:
   - Health Check: http://localhost:3000/health
   - API Root: http://localhost:3000/
   - Claims: http://localhost:3000/api/claims
==================================================
```

### 4. Test the Server

Open your browser or use curl/Postman to test:

**Health Check:**
```powershell
curl http://localhost:3000/health
```

Expected response:
```json
{
  "status": "OK",
  "timestamp": "2025-01-18T10:30:00.000Z",
  "uptime": 15.234,
  "environment": "development",
  "version": "1.0.0"
}
```

**API Root:**
```powershell
curl http://localhost:3000/
```

## 📦 NPM Scripts

The `package.json` includes several useful scripts:

### Development

```powershell
# Start development server with hot-reload (recommended)
npm run dev

# Alternative: Start with nodemon
npm run start:dev
```

### Production

```powershell
# Build TypeScript to JavaScript
npm run build

# Start production server (after building)
npm start

# Clean build artifacts
npm run clean
```

### Code Quality

```powershell
# Run ESLint
npm run lint

# Run tests (when implemented)
npm test
```

## 🌐 API Endpoints

### Health & Info

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Health check - returns server status |
| GET | `/` | API root - lists all available endpoints |

### Claims Management

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/claims` | Get all claims (sample data) |
| GET | `/api/claims/:id` | Get specific claim by ID |
| POST | `/api/claims` | Create a new claim |
| POST | `/api/claims/validate` | Validate claim without saving |
| POST | `/api/claims/calculate` | Calculate claim total |
| GET | `/api/claims/samples` | Get sample claims for testing |

## 🧪 Testing the API

### Using PowerShell (Invoke-RestMethod)

**Test Health Check:**
```powershell
Invoke-RestMethod -Uri http://localhost:3000/health -Method Get
```

**Get Sample Claims:**
```powershell
Invoke-RestMethod -Uri http://localhost:3000/api/claims/samples -Method Get
```

**Validate a Claim:**
```powershell
$claim = @{
    claim_id = "CLM-2025-TEST001"
    hmo_id = "HMO123ABC"
    provider_name = "Test Hospital"
    provider_location = "Lagos"
    provider_TIN = "12345678901"
    patient_policy_number = "POL123XYZ"
    service_date = (Get-Date).ToString("yyyy-MM-dd")
    line_items = @(
        @{
            cpt_code = "99213"
            fee = 25000
            quantity = 1
            diagnosis_code = "E11.9"
            description = "Office visit"
        }
    )
    status = "PENDING"
    created_at = (Get-Date).ToString("o")
    updated_at = (Get-Date).ToString("o")
} | ConvertTo-Json -Depth 10

Invoke-RestMethod -Uri http://localhost:3000/api/claims/validate -Method Post -Body $claim -ContentType "application/json"
```

### Using curl

**Test Health Check:**
```bash
curl http://localhost:3000/health
```

**Create a Claim:**
```bash
curl -X POST http://localhost:3000/api/claims \
  -H "Content-Type: application/json" \
  -d '{
    "claim_id": "CLM-2025-TEST001",
    "hmo_id": "HMO123ABC",
    "provider_name": "Lagos Hospital",
    "provider_location": "Lagos",
    "provider_TIN": "12345678901",
    "patient_policy_number": "POL123",
    "service_date": "2025-01-18T00:00:00.000Z",
    "line_items": [
      {
        "cpt_code": "99213",
        "fee": 25000,
        "quantity": 1
      }
    ],
    "status": "PENDING",
    "created_at": "2025-01-18T10:00:00.000Z",
    "updated_at": "2025-01-18T10:00:00.000Z"
  }'
```

## 🏗️ Project Structure

```
phase1/
├── src/
│   ├── index.ts           # Main server file
│   └── naija-health.ts    # Claim interface and utilities
├── dist/                  # Compiled JavaScript (generated)
├── node_modules/          # Dependencies (generated)
├── package.json           # Project configuration
├── tsconfig.json          # TypeScript configuration
├── .env                   # Environment variables (create from .env.example)
├── .env.example           # Environment template
├── .gitignore            # Git ignore rules
├── README.md             # Interface documentation
└── SERVER_SETUP.md       # This file
```

## 🔧 Configuration Files

### package.json

Contains project metadata, dependencies, and scripts. Key dependencies:

- **express**: Web framework
- **typescript**: Type checking
- **ts-node-dev**: Development server with hot-reload
- **helmet**: Security headers
- **cors**: Cross-Origin Resource Sharing
- **morgan**: HTTP request logger

### tsconfig.json

TypeScript compiler configuration:

- Target: ES2022
- Module: CommonJS
- Strict mode enabled
- Output directory: `./dist`
- Source directory: `./src`

### .env

Environment-specific configuration. Copy from `.env.example` and customize:

```env
PORT=3000                    # Server port
NODE_ENV=development         # Environment (development/production)
ALLOWED_ORIGINS=*           # CORS allowed origins
```

## 🐛 Troubleshooting

### Port Already in Use

If you see `EADDRINUSE` error:

```powershell
# Find process using port 3000
netstat -ano | findstr :3000

# Kill the process (replace PID with actual process ID)
taskkill /PID <PID> /F

# Or change the port in .env
PORT=3001
```

### Module Not Found Errors

```powershell
# Clean install
Remove-Item -Recurse -Force node_modules
Remove-Item package-lock.json
npm install
```

### TypeScript Compilation Errors

```powershell
# Clean build
npm run clean
npm run build
```

### Permission Errors (Windows)

Run PowerShell as Administrator if you encounter permission issues.

## 🚢 Production Deployment

### Build for Production

```powershell
# Set production environment
$env:NODE_ENV="production"

# Build TypeScript
npm run build

# Start production server
npm start
```

### Environment Variables for Production

Update `.env` for production:

```env
NODE_ENV=production
PORT=3000
ALLOWED_ORIGINS=https://yourdomain.com
```

### Using PM2 (Process Manager)

```powershell
# Install PM2 globally
npm install -g pm2

# Build the project
npm run build

# Start with PM2
pm2 start dist/index.js --name naija-health

# Other PM2 commands
pm2 status              # Check status
pm2 logs naija-health   # View logs
pm2 restart naija-health # Restart
pm2 stop naija-health   # Stop
pm2 delete naija-health # Remove
```

## 📊 Monitoring & Logging

The server uses Morgan for HTTP request logging:

- **Development**: Colored, concise format
- **Production**: Combined Apache format

Logs include:
- HTTP method and URL
- Response status code
- Response time
- Timestamp

## 🔒 Security Features

The server includes several security features:

1. **Helmet.js**: Sets security HTTP headers
2. **CORS**: Configurable cross-origin resource sharing
3. **Input Validation**: Type checking and validation on all claims
4. **Error Handling**: Graceful error handling without exposing internals
5. **Request Size Limits**: 10MB limit on JSON payloads

## 🧪 Next Steps

1. **Add Database**: Integrate PostgreSQL/MongoDB for persistent storage
2. **Add Authentication**: Implement JWT-based auth for providers/HMOs
3. **Add Tests**: Write unit and integration tests
4. **Add API Documentation**: Set up Swagger/OpenAPI docs
5. **Add Rate Limiting**: Prevent API abuse
6. **Add Caching**: Implement Redis for performance

## 📚 Additional Resources

- [Express.js Documentation](https://expressjs.com/)
- [TypeScript Documentation](https://www.typescriptlang.org/docs/)
- [Node.js Best Practices](https://github.com/goldbergyoni/nodebestpractices)
- [REST API Design Guidelines](https://restfulapi.net/)

## 🆘 Support

For issues or questions:
1. Check this documentation
2. Review the code comments in `src/index.ts`
3. Check the interface documentation in `README.md`
4. Review error logs in the console

## 📝 License

TBD
