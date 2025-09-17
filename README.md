# HR Dashboard - Frontend

React-based frontend application for the HR Dashboard system.

## Setup and Development

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Installation
```bash
cd frontend
npm install
```

### Development
```bash
npm start
```
Runs the app in development mode on [http://localhost:3000](http://localhost:3000)

### Build for Production
```bash
npm run build
```
Builds the app for production to the `build` folder.

### Environment Variables
Create a `.env` file in the frontend folder:
```
REACT_APP_API_URL=http://localhost:8000
```

For production deployment, set `REACT_APP_API_URL` to your backend API URL.

## Deployment

### Vercel
1. Deploy from the `frontend` folder
2. Set environment variables in Vercel dashboard:
   - `REACT_APP_API_URL=https://your-backend-url.com`
3. Build settings:
   - Build Command: `npm run build`
   - Output Directory: `build`
   - Root Directory: `frontend`

### Other Platforms
- Ensure the build command runs from the `frontend` folder
- Set `REACT_APP_API_URL` environment variable
- Serve the `build` folder contents

## Project Structure
```
frontend/
├── public/          # Static files
├── src/
│   ├── components/  # Reusable components
│   ├── pages/       # Page components
│   ├── services/    # API services
│   └── utils/       # Utility functions
├── package.json
└── README.md
```

## API Integration
All API calls are configured in `src/services/api.js` and use the `REACT_APP_API_URL` environment variable.
