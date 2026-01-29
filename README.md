# Service Management Admin Panel

This is a comprehensive service management admin panel built with [Next.js](https://nextjs.org). The application manages service types, categories, styles, and their associated options with full CRUD operations and image upload capabilities for the Behub Admin Dashboard.

## Features

### **Authentication & Authorization**
- Admin role-based authentication
- Protected routes for authorized users only
- JWT token-based session management

### **Service Types Management**
- **List View**: Display all service types with search functionality (with debouncing)
- **Details View**: View service type details
- **Create**: Add new service types
- **Edit**: Update existing service types
- **Delete**: Remove service types with confirmation modal
- **Status Toggle**: Activate/deactivate service types

### **Categories Management**
- **List View**: Display categories within a service type
- **Details View**: View category details with associated styles
- **Create**: Add new categories to service types
- **Edit**: Update category information
- **Delete**: Remove categories with confirmation
- **Status Management**: Toggle category activity status
- **Requirements**: License and special equipment requirements

### **Styles Management**
- **List View**: Display styles within a category
- **Details View**: View style details with images and options
- **Create**: Add new styles with image upload
- **Edit**: Update style information and manage images
- **Delete**: Remove styles with confirmation
- **Image Management**: Upload, view, and delete style images
- **Options Grouping**: View style options grouped by type

### **Options Management**
- **Grouped View**: Options displayed in categories (Length, Hair Type, Optional Services)
- **Details View**: View option details
- **Create**: Add new options to styles
- **Edit**: Update option details
- **Delete**: Remove options with confirmation
- **Price Types**: Support for fixed prices and percentages

## Project Structure

app/
├── (auth)/                     # Authentication routes
│   └── login/                  # Login feature
│       └── page.tsx            # Login page and form
│
├── (admin)/                    # Protected admin routes
│   ├── dashboard/              # Admin dashboard
│   │   └── page.tsx            # Dashboard overview page
│   │
│   ├── service-types/          # Service type management
│   │   ├── [id]/               # Specific service type
│   │   │   ├── categories/     # Category management
│   │   │   │   ├── [categoryId]/   # Specific category
│   │   │   │   │   ├── styles/      # Style management
│   │   │   │   │   │   ├── [styleId]/   # Specific style
│   │   │   │   │   │   │   ├── options/     # Style options
│   │   │   │   │   │   │   │   └── [optionId]/  # Specific option
│   │   │   │   │   │   │   ├── edit/        # Edit style page
│   │   │   │   │   │   │   └── page.tsx     # Style details page
│   │   │   │   │   │   ├── create/          # Create new style
│   │   │   │   │   │   └── page.tsx         # Styles list page
│   │   │   │   │   ├── edit/                # Edit category page
│   │   │   │   │   └── page.tsx             # Category details page
│   │   │   │   ├── create/                  # Create new category
│   │   │   │   └── page.tsx                 # Categories list page
│   │   │   └── page.tsx                     # Service type details page
│   │   ├── create/                          # Create new service type
│   │   └── page.tsx                         # Service types list page
│   │
│   ├── profile/                  # User profile management
│   │   └── page.tsx              # Profile settings page
│   │
│   └── layout.tsx                # Admin layout wrapper
│
├── api/                          # API route handlers
├── components/                   # Reusable UI components
├── context/                      # React context providers
├── lib/                          # Shared utilities and helpers
└── styles/                       # Global styles


## Environment Variables

Create a `.env.local` file in the root directory with the following variables:

```env
# API Configuration
NEXT_PUBLIC_API_BASE_URL=https://behub-469408.uc.r.appspot.com/api/v1

# Authentication (if needed)
# NEXT_PUBLIC_AUTH_SECRET=your-auth-secret
# NEXT_PUBLIC_TOKEN_KEY=your-token-key

# Image Configuration (if using Next.js Image optimization)
# NEXT_PUBLIC_IMAGE_DOMAIN=storage.googleapis.com

## Technical Features

### **Image Management**
- **Upload**: Drag & drop or browse file upload for style images
- **Multiple Upload**: Upload up to 10 images at once
- **Image Preview**: Thumbnail preview of uploaded images
- **Delete**: Remove individual images from styles
- **Validation**: File type and size validation

### **API Integration**
- **Authentication**: Bearer token with password_auth
- **Endpoints**: Complete RESTful API integration
- **Error Handling**: Comprehensive error handling with user feedback
- **Loading States**: Skeleton loaders for better UX

### **UI/UX Features**
- **Responsive Design**: Mobile-first responsive layouts
- **Search with Debouncing**: 300ms debounced search functionality
- **Confirmation Modals**: Delete operations with confirmation
- **Skeleton Loading**: Content loading placeholders
- **Form Validation**: Client-side validation with error messages
- **Toggle Switches**: Consistent toggle components for status management

For support, please contact the development team or refer to the API documentation.