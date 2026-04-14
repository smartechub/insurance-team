# Insurance Tracker System

## Overview

This is a full-stack Insurance Tracker System built to manage and track Life Insurance policies and Hospicase claims. The application provides a comprehensive dashboard, role-based authentication, data import/export capabilities, audit logging functionality, and an interactive onboarding tutorial system.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript
- **UI Library**: Radix UI components with shadcn/ui
- **Styling**: Tailwind CSS with custom insurance theme
- **State Management**: TanStack Query for server state
- **Routing**: Wouter for client-side routing
- **Build Tool**: Vite for development and production builds

### Backend Architecture
- **Runtime**: Node.js with Express.js
- **Language**: TypeScript
- **Authentication**: JWT-based authentication with bcrypt password hashing
- **Session Management**: PostgreSQL sessions with connect-pg-simple
- **File Processing**: Multer for file uploads, XLSX for Excel processing
- **Email Service**: Nodemailer for SMTP email notifications

### Database Architecture
- **Database**: PostgreSQL with Neon serverless
- **ORM**: Drizzle ORM for type-safe database operations
- **Migrations**: Drizzle Kit for schema management
- **Connection**: @neondatabase/serverless for optimized connections

## Key Components

### Authentication & Authorization
- **JWT Token System**: Secure token-based authentication
- **Role-based Access Control**: Three roles (Admin, Viewer, Auditor)
- **Password Security**: bcrypt hashing with salt rounds
- **Session Management**: PostgreSQL-backed sessions

### Data Management
- **Life Insurance Module**: Policy management with status tracking
- **Hospicase Module**: Claims management with approval workflows
- **Import/Export**: CSV/Excel file processing with validation
- **Audit Logging**: Complete action tracking with user attribution

### UI Components
- **Responsive Design**: Mobile-first approach with sidebar navigation
- **Data Tables**: Sortable, filterable tables with pagination
- **Modal System**: Add/edit/delete operations with confirmation dialogs
- **Dashboard**: Real-time statistics and summary cards
- **Onboarding Tutorial**: Interactive step-by-step guide for new users
- **Help System**: Accessible help menu with tutorial restart functionality

## Data Flow

1. **Authentication Flow**:
   - User login → JWT token generation → Role-based route protection
   - Token stored in localStorage with automatic expiration handling

2. **Data Operations**:
   - Frontend forms → Validation → API endpoints → Database operations
   - Real-time updates through TanStack Query cache invalidation

3. **File Processing**:
   - File upload → Server validation → Excel/CSV parsing → Database batch operations
   - Progress tracking and error reporting for import operations

4. **Audit Trail**:
   - All CRUD operations → Automatic audit log creation → IP tracking
   - User actions logged with timestamps and details

## External Dependencies

### Core Dependencies
- **@neondatabase/serverless**: PostgreSQL serverless connection
- **drizzle-orm**: Type-safe database ORM
- **@tanstack/react-query**: Server state management
- **@radix-ui/react-***: Accessible UI components
- **bcrypt**: Password hashing
- **jsonwebtoken**: JWT authentication
- **nodemailer**: Email notifications
- **xlsx**: Excel file processing

### Development Dependencies
- **vite**: Build tool and development server
- **typescript**: Type checking
- **tailwindcss**: Utility-first CSS framework
- **drizzle-kit**: Database migrations and introspection

## Deployment Strategy

### Development Environment
- **Hot Module Replacement**: Vite development server with HMR
- **TypeScript Compilation**: Real-time type checking
- **Database Migrations**: Drizzle push for schema updates

### Production Build
- **Frontend**: Vite build with static asset optimization
- **Backend**: ESBuild bundle with external package handling
- **Database**: Managed PostgreSQL with connection pooling

### Environment Configuration
- **Database URL**: PostgreSQL connection string
- **JWT Secret**: Secure token signing key
- **SMTP Configuration**: Email service credentials
- **File Storage**: Local file system for uploads

### Security Considerations
- **CORS Protection**: Configured for production domains
- **Rate Limiting**: File upload size limits (100MB) - increased for larger import files
- **Input Validation**: Zod schema validation on all endpoints
- **SQL Injection Prevention**: Parameterized queries through Drizzle ORM

### AWS Production Deployment Package

A comprehensive deployment package is available in the `aws-production-deployment/` directory for safely deploying database migrations to AWS RDS/Aurora PostgreSQL.

**Package Contents:**
- **Migration Scripts**: SQL scripts for adding query/response tracking fields
- **Automation Scripts**: Bash scripts for backup, migration, and validation
- **Documentation**: Detailed runbooks and quick start guides

**Key Features:**
- Zero-downtime migrations with nullable columns
- Automatic RDS snapshot creation before migration
- Transactional execution with rollback capability
- Comprehensive verification and validation
- AWS-specific considerations for production

**Quick Deployment:**
```bash
cd aws-production-deployment
./04-pre-migration-snapshot.sh your-rds-instance-id
./05-run-migration.sh
./06-post-migration-validation.sh
```

**Files Overview:**
1. `01-migration-add-query-response-fields.sql` - Main migration (adds 16 fields)
2. `02-verify-migration.sql` - Verification queries
3. `03-rollback-migration.sql` - Emergency rollback script
4. `04-pre-migration-snapshot.sh` - Creates RDS snapshot and baseline
5. `05-run-migration.sh` - Executes migration with safety checks
6. `06-post-migration-validation.sh` - Post-migration validation suite
7. `DEPLOYMENT_RUNBOOK.md` - Detailed step-by-step guide
8. `README.md` - Comprehensive documentation
9. `QUICK_START.md` - Fast-track deployment guide

**Recent Schema Changes (2025-10-30):**
Added 16 query/response tracking fields (8 value + 8 date pairs) to both `life_insurance_policies` and `hospicase_claims` tables for improved workflow tracking.

The application is designed to be deployed on platforms like Replit, Vercel, or traditional cloud providers with minimal configuration changes.