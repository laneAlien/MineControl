# MCServer Control Panel

## Overview

This is a mobile-first Progressive Web Application (PWA) designed as a control panel for Minecraft servers running PocketMine-MP. The application provides administrators with a comprehensive interface to manage server settings, monitor player activity, control server operations, integrate with Telegram bots, and handle donations. Built with a modern React frontend and Express.js backend, it emphasizes mobile usability with Minecraft-themed UI elements and responsive design.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite as the build tool
- **UI Components**: Radix UI primitives with custom shadcn/ui components for accessible, themed interfaces
- **Styling**: Tailwind CSS with custom Minecraft-themed color variables and pixel fonts
- **State Management**: TanStack Query (React Query) for server state management and API caching
- **Routing**: Wouter for lightweight client-side routing
- **PWA Features**: Service worker for offline caching, web app manifest for mobile installation

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Database ORM**: Drizzle ORM with PostgreSQL dialect
- **Database Provider**: Neon Database (serverless PostgreSQL)
- **API Design**: RESTful API with JSON responses
- **Development Tools**: Hot reload with Vite middleware integration

### Data Storage Solutions
- **Primary Database**: PostgreSQL hosted on Neon Database
- **Schema Management**: Drizzle migrations with schema defined in TypeScript
- **Session Storage**: PostgreSQL-based session management using connect-pg-simple
- **Core Tables**:
  - Users (authentication)
  - Players (Minecraft player data with stats)
  - Server Settings (configuration and status)
  - Activities (server event logging)
  - Bot Settings (Telegram integration)
  - Donations (payment tracking)

### Authentication and Authorization
- **Session-based Authentication**: Express sessions with PostgreSQL storage
- **User Management**: Simple username/password authentication
- **Security**: Session cookies with secure configuration for production

### Mobile-First Design Patterns
- **Responsive Layout**: Mobile-optimized with maximum width containers
- **Touch-Friendly Interface**: Large buttons and easy navigation
- **Minecraft Theme**: Custom CSS classes for pixelated borders, block textures, and game-inspired colors
- **Progressive Enhancement**: Works offline with service worker caching

## External Dependencies

### Database Services
- **Neon Database**: Serverless PostgreSQL hosting with connection pooling
- **Drizzle Kit**: Database schema management and migrations

### Third-Party APIs
- **Telegram Bot API**: Integration for server management commands and notifications
- **Payment Processing**: Configurable donation handling (implementation ready)

### UI and Styling Libraries
- **Radix UI**: Unstyled, accessible React components for complex UI patterns
- **Tailwind CSS**: Utility-first CSS framework with custom theming
- **Lucide React**: Icon library for consistent iconography
- **Google Fonts**: Press Start 2P font for authentic Minecraft styling

### Development and Build Tools
- **Vite**: Fast development server and build tool with React plugin
- **TypeScript**: Type safety across frontend and backend
- **ESBuild**: Fast JavaScript bundling for production builds
- **Replit Integration**: Development environment optimization with runtime error handling