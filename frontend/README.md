# CityBlogs Frontend

A modern, responsive React frontend for the CityBlogs application built with TypeScript, Tailwind CSS, and Framer Motion.

## Features

- 🎨 **Modern UI/UX**: Beautiful glassmorphism design with smooth animations
- 📱 **Fully Responsive**: Optimized for all device sizes
- 🔐 **Authentication**: Secure login/register with JWT tokens
- 🏙️ **City Exploration**: Browse blogs by city with search functionality
- 📝 **Blog Management**: Full CRUD operations for blogs (Admin only)
- 💬 **Interactive Comments**: Real-time commenting system
- ❤️ **Like System**: Like/unlike blog posts
- 🎭 **Smooth Animations**: Powered by Framer Motion
- 🌈 **Beautiful Gradients**: Eye-catching color schemes
- ⚡ **Fast Performance**: Optimized React components

## Tech Stack

- **React 18** - Modern React with hooks
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first CSS framework
- **Framer Motion** - Animation library
- **React Router** - Client-side routing
- **Axios** - HTTP client
- **React Hot Toast** - Beautiful notifications
- **Lucide React** - Modern icon library
- **Date-fns** - Date utility library

## Getting Started

### Prerequisites

- Node.js 16+ 
- npm or yarn
- CityBlogs backend API running

### Installation

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the frontend root:
```env
REACT_APP_API_URL=http://localhost:5000/api
```

4. Start the development server:
```bash
npm start
```

The app will be available at `http://localhost:3000`

### Build for Production

```bash
npm run build
```

## Project Structure

```
src/
├── components/          # Reusable components
│   ├── auth/           # Authentication components
│   └── layout/         # Layout components
├── contexts/           # React contexts
├── pages/              # Page components
├── services/           # API services
├── App.tsx             # Main app component
├── index.tsx           # Entry point
└── index.css           # Global styles
```

## Key Components

### Authentication
- **Login/Register**: Beautiful forms with validation
- **Protected Routes**: Route guards for authenticated users
- **JWT Integration**: Secure token management

### Pages
- **Home**: City selection with search
- **CityBlogs**: Blog listings for specific cities
- **BlogDetail**: Full blog view with comments and likes
- **AdminDashboard**: Blog and city management (Admin only)

### Features
- **Responsive Design**: Mobile-first approach
- **Dark/Light Themes**: Automatic theme detection
- **Loading States**: Skeleton loaders and spinners
- **Error Handling**: User-friendly error messages
- **Animations**: Smooth page transitions and micro-interactions

## API Integration

The frontend communicates with the CityBlogs ASP.NET Core API:

- **Authentication**: `/api/auth/login`, `/api/auth/register`
- **Cities**: `/api/cities`
- **Blogs**: `/api/blogs`
- **Comments**: `/api/comments`
- **Likes**: `/api/likes`

## Styling

### Tailwind CSS Classes
- Custom color palette with primary/secondary colors
- Glassmorphism effects with backdrop-blur
- Responsive breakpoints
- Custom animations and transitions

### Custom CSS
- Gradient text effects
- Smooth scrollbars
- Shimmer loading animations
- Glass morphism components

## Performance Optimizations

- **Code Splitting**: Lazy loading of components
- **Image Optimization**: Responsive images
- **Bundle Analysis**: Optimized build size
- **Caching**: API response caching
- **Debounced Search**: Efficient search implementation

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.
