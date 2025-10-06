# CityBlogs - Modern Blog Platform

A full-stack blog platform where users can explore and share stories from cities around the world. Built with ASP.NET Core backend and React TypeScript frontend.

![CityBlogs](https://img.shields.io/badge/CityBlogs-v1.0-blue.svg)
![.NET](https://img.shields.io/badge/.NET-8.0-purple.svg)
![React](https://img.shields.io/badge/React-18.2-blue.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-5.2-blue.svg)

## 🌟 Features

### Frontend Features
- 🎨 **Modern UI/UX**: Glassmorphism design with smooth animations
- 📱 **Fully Responsive**: Mobile-first design that works on all devices
- 🔐 **Secure Authentication**: JWT-based login/register system
- 🏙️ **City-Based Exploration**: Browse blogs organized by cities
- 🔍 **Smart Search**: Search cities and blogs with real-time filtering
- 📝 **Rich Blog Experience**: Full blog reading with engagement features
- 💬 **Interactive Comments**: Real-time commenting system
- ❤️ **Like System**: Like/unlike functionality for blog posts
- 👑 **Admin Dashboard**: Complete blog and city management
- 🎭 **Smooth Animations**: Powered by Framer Motion
- 🌈 **Beautiful Gradients**: Eye-catching color schemes and effects

### Backend Features
- 🚀 **ASP.NET Core 8**: Modern web API framework
- 🔒 **JWT Authentication**: Secure token-based authentication
- 🗃️ **Entity Framework**: Code-first database approach
- 🏗️ **Clean Architecture**: Well-structured, maintainable codebase
- 📊 **RESTful API**: Standard HTTP methods and status codes
- 🛡️ **Role-Based Access**: Admin and User role management
- 📝 **Comprehensive DTOs**: Type-safe data transfer objects
- 🔄 **CORS Support**: Cross-origin resource sharing enabled

## 🛠️ Tech Stack

### Backend
- **ASP.NET Core 8** - Web API framework
- **Entity Framework Core** - ORM for database operations
- **SQL Server** - Database management system
- **JWT Bearer Authentication** - Secure authentication
- **BCrypt.NET** - Password hashing
- **AutoMapper** - Object mapping

### Frontend
- **React 18** - Modern React with hooks and concurrent features
- **TypeScript** - Type-safe JavaScript development
- **Tailwind CSS** - Utility-first CSS framework
- **Framer Motion** - Production-ready motion library
- **React Router v6** - Client-side routing
- **Axios** - Promise-based HTTP client
- **React Hot Toast** - Beautiful notification system
- **Lucide React** - Beautiful & consistent icon pack
- **Date-fns** - Modern JavaScript date utility library

## 🚀 Quick Start

### Prerequisites
- .NET 8.0 SDK
- Node.js 16+ and npm
- SQL Server (LocalDB or full instance)

### Option 1: Quick Setup (Recommended)
1. Clone the repository:
```bash
git clone <repository-url>
cd CityBlogs
```

2. Run the development setup script:
```bash
start-dev.bat
```

This will automatically start both the backend API and frontend development server.

### Option 2: Manual Setup

#### Backend Setup
1. Navigate to the backend directory:
```bash
cd CityBlogs
```

2. Restore dependencies:
```bash
dotnet restore
```

3. Update the connection string in `appsettings.json` if needed

4. Run database migrations:
```bash
dotnet ef database update
```

5. Start the API:
```bash
dotnet run
```

The API will be available at `https://localhost:5001` or `http://localhost:5000`

#### Frontend Setup
1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

The frontend will be available at `http://localhost:3000`

## 📁 Project Structure

```
CityBlogs/
├── CityBlogs/                 # Backend ASP.NET Core API
│   ├── Controllers/           # API controllers
│   ├── Data/                  # Database context and configurations
│   ├── DTOs/                  # Data transfer objects
│   ├── Models/                # Entity models
│   ├── Migrations/            # EF Core migrations
│   └── Program.cs             # Application entry point
├── frontend/                  # React TypeScript frontend
│   ├── public/                # Static assets
│   ├── src/                   # Source code
│   │   ├── components/        # Reusable components
│   │   ├── contexts/          # React contexts
│   │   ├── pages/             # Page components
│   │   ├── services/          # API services
│   │   └── App.tsx            # Main app component
│   ├── package.json           # Dependencies and scripts
│   └── tailwind.config.js     # Tailwind configuration
├── start-dev.bat              # Development setup script
└── README.md                  # This file
```

## 🔐 Authentication & Authorization

### User Roles
- **User**: Can view blogs, comment, and like posts
- **Admin**: Full access including blog creation, editing, and deletion

### Demo Accounts
- **Admin**: `admin` / `admin123`
- **User**: `user` / `user123`

## 🎨 Design Features

### Visual Design
- **Glassmorphism**: Modern glass-like UI elements with backdrop blur
- **Gradient Backgrounds**: Beautiful color transitions
- **Smooth Animations**: Page transitions and micro-interactions
- **Responsive Layout**: Mobile-first design approach
- **Custom Scrollbars**: Styled scrollbars for better UX

### UX Features
- **Loading States**: Skeleton loaders and spinners
- **Error Handling**: User-friendly error messages
- **Toast Notifications**: Beautiful success/error notifications
- **Form Validation**: Real-time form validation
- **Search Functionality**: Instant search with filtering

## 📱 Responsive Design

The application is fully responsive and optimized for:
- 📱 **Mobile**: 320px and up
- 📟 **Tablet**: 768px and up
- 💻 **Desktop**: 1024px and up
- 🖥️ **Large Desktop**: 1440px and up

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration

### Cities
- `GET /api/cities` - Get all cities
- `POST /api/cities` - Create new city (Admin only)

### Blogs
- `GET /api/blogs/summary/city/{cityId}` - Get blogs by city
- `GET /api/blogs/{id}` - Get blog details
- `POST /api/blogs` - Create blog (Admin only)
- `PUT /api/blogs/{id}` - Update blog (Admin only)
- `DELETE /api/blogs/{id}` - Delete blog (Admin only)

### Comments
- `POST /api/comments` - Add comment
- `DELETE /api/comments/{id}` - Delete comment

### Likes
- `POST /api/likes` - Toggle like on blog

## 🌐 Browser Support

- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+

## 📦 Build & Deployment

### Frontend Production Build
```bash
cd frontend
npm run build
```

### Backend Production Build
```bash
cd CityBlogs
dotnet publish -c Release
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Icons by [Lucide](https://lucide.dev/)
- Animations by [Framer Motion](https://www.framer.com/motion/)
- UI Framework by [Tailwind CSS](https://tailwindcss.com/)
- Backend by [ASP.NET Core](https://docs.microsoft.com/en-us/aspnet/core/)

---

**Happy Coding! 🚀**
