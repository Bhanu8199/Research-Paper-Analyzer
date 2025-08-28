# Research Paper Analysis Platform

## Overview

This is a full-stack web application built for analyzing and managing research papers. The platform allows users to upload PDF research papers, perform automated analysis, and visualize insights from academic documents. It features a modern React frontend with shadcn/ui components and an Express.js backend with PostgreSQL database integration.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript and Vite for fast development and building
- **UI Library**: shadcn/ui components built on Radix UI primitives for accessible, customizable components
- **Styling**: Tailwind CSS with custom design tokens and CSS variables for theming
- **State Management**: TanStack Query (React Query) for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation via @hookform/resolvers

The frontend follows a component-based architecture with a clean separation between UI components, pages, and business logic. The design system is built around a consistent color palette and spacing system defined in CSS variables.

### Backend Architecture
- **Framework**: Express.js with TypeScript for type safety
- **Database ORM**: Drizzle ORM for type-safe database operations
- **Database**: PostgreSQL with Neon serverless database connectivity
- **Development**: Hot reloading with tsx and Vite middleware integration
- **File Handling**: Multer for PDF file uploads with validation and storage management

The backend uses a modular structure with separate concerns for routing, storage, and server setup. The storage layer provides an abstraction over database operations with both in-memory and persistent implementations.

### Database Schema
The application uses Drizzle ORM with PostgreSQL, featuring:
- User management with username/password authentication
- Paper metadata storage (title, authors, upload status, analysis results)
- Analysis data with summaries, key topics, and research insights
- File upload tracking with progress and status monitoring

### Authentication & Session Management
- Session-based authentication using connect-pg-simple for PostgreSQL session storage
- User credentials stored securely with proper password handling
- Session persistence across server restarts

### File Processing Pipeline
- PDF upload validation (file type, size limits up to 50MB)
- Automated file processing with status tracking (uploaded → processing → analyzed → error)
- Metadata extraction and storage
- Analysis result caching and retrieval

## External Dependencies

### Core Dependencies
- **@neondatabase/serverless**: Serverless PostgreSQL connection for Neon database
- **drizzle-orm & drizzle-kit**: Type-safe ORM and migration toolkit
- **express**: Web application framework
- **multer**: File upload middleware for handling PDF uploads
- **connect-pg-simple**: PostgreSQL session store

### UI/UX Dependencies
- **@radix-ui/***: Comprehensive set of accessible UI primitives
- **@tanstack/react-query**: Server state management and caching
- **tailwindcss**: Utility-first CSS framework
- **class-variance-authority**: Type-safe variant API for component styling
- **react-hook-form**: Performant forms with validation

### Development Tools
- **vite**: Fast build tool and development server
- **typescript**: Type safety across the entire application
- **tsx**: TypeScript execution for Node.js development
- **@replit/vite-plugin-***: Replit-specific development enhancements

The application is designed to be deployed on platforms supporting Node.js with PostgreSQL databases, with environment-based configuration for database connections and file storage paths.