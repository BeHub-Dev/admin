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
├── service-types/ # Service Types pages
│ ├── [id]/ # Service Type details & categories
│ │ ├── categories/ # Categories within service type
│ │ │ ├── [categoryId]/ # Category details & styles
│ │ │ │ ├── styles/ # Styles within category
│ │ │ │ │ ├── [stylesId]/ # Style details & options
│ │ │ │ │ │ ├── options/ # Options within style
│ │ │ │ │ │ │ └── [optionId]/ # Option details
│ │ │ │ │ │ ├── edit/ # Edit style
│ │ │ │ │ │ └── page.tsx # Style details
│ │ │ │ │ ├── create/ # Create style
│ │ │ │ │ └── page.tsx # Styles list
│ │ │ │ ├── edit/ # Edit category
│ │ │ │ └── page.tsx # Category details
│ │ │ ├── create/ # Create category
│ │ │ └── page.tsx # Categories list
│ │ └── page.tsx # Service type details
│ ├── create/ # Create service type
│ └── page.tsx # Service types list
├── api/ # API routes
├── components/ # Reusable components
├── context/ # React context providers
├── lib/ # Utility libraries
└── styles/ # Global styles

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