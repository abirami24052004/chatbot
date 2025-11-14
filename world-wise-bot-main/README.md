# GradGuide AI - Study Abroad Assistant

An AI-powered chatbot that helps students access comprehensive information about studying abroad in USA, UK, Canada, and Australia. Built with React, TypeScript, Lovable Cloud (Supabase), and Gemini AI.

## Features

- 🤖 **AI-Powered RAG System**: Uses Retrieval Augmented Generation with Gemini 2.0 for accurate, document-grounded answers
- 🌍 **4 Countries Covered**: Comprehensive guides for USA, UK, Canada, and Australia
- 📚 **Citation-Based Responses**: All answers include source references from official documents
- 💬 **Conversation History**: Save and revisit your study abroad research
- 🔐 **Secure Authentication**: Email/password authentication with Lovable Cloud
- 📱 **Responsive Design**: Beautiful, modern UI that works on all devices

## Technology Stack

### Frontend
- React 18 with TypeScript
- Vite for build tooling
- Tailwind CSS for styling
- Shadcn UI components
- React Router for navigation

### Backend (Lovable Cloud/Supabase)
- PostgreSQL database with pgvector extension
- Row Level Security (RLS) policies
- Edge Functions for serverless logic
- Vector embeddings for semantic search

### AI Integration
- Lovable AI Gateway (Gemini 2.0 Flash)
- Text embeddings for document chunking
- RAG (Retrieval Augmented Generation) pattern
- Strict document-grounding for accurate responses

## Getting Started

### Prerequisites
- Node.js 18+ and npm
- Git

### Installation

1. Clone the repository:
```bash
git clone <YOUR_GIT_URL>
cd <YOUR_PROJECT_NAME>
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The app will be available at `http://localhost:8080`

## Database Schema

### Main Tables
- **documents**: Stores parsed PDF content by country
- **document_chunks**: Text chunks with vector embeddings for similarity search
- **conversations**: User chat sessions
- **messages**: Individual messages with sources

### Vector Search
The app uses cosine similarity search on 768-dimensional embeddings to find relevant document chunks for each user query.

## Edge Functions

### chat-rag
Handles the main RAG flow:
1. Generates embedding for user query
2. Searches for similar document chunks
3. Constructs context from retrieved chunks
4. Calls Gemini AI with strict grounding instructions
5. Returns response with source citations

### ingest-documents
Processes PDF documents:
1. Chunks text content
2. Generates embeddings for each chunk
3. Stores in database with metadata

## Document Ingestion

To populate the database with study guide content, you can use the `ingest-documents` edge function. The PDFs have already been parsed and are ready to be ingested.

## Deployment

The app can be deployed via Lovable's built-in deployment:
1. Click "Publish" in the top right
2. Your app will be live at your Lovable subdomain
3. Optionally connect a custom domain in Settings

## Environment Variables

All required environment variables are automatically configured by Lovable Cloud:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`
- `LOVABLE_API_KEY` (for edge functions)

## Security Features

- Row Level Security (RLS) on all tables
- User-scoped conversations and messages
- Secure authentication with email verification (auto-confirm enabled for development)
- Server-side API key management
- Input validation with Zod

## Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── ChatMessage.tsx
│   ├── ChatInput.tsx
│   └── ConversationSidebar.tsx
├── pages/              # Route pages
│   ├── Index.tsx       # Landing page
│   ├── Auth.tsx        # Sign in/up
│   └── Chat.tsx        # Main chat interface
├── integrations/       # Auto-generated Supabase client
└── index.css          # Design system tokens

supabase/
└── functions/         # Edge functions
    ├── chat-rag/
    └── ingest-documents/
```

## Design System

The app uses a custom design system defined in `index.css` and `tailwind.config.ts`:
- **Primary**: Professional blue (#215 70% 50%)
- **Secondary**: Complementary teal (#185 65% 45%)
- **Accent**: Vibrant highlights (#200 80% 55%)
- Custom gradients and shadows for modern look

## Contributing

This is an assignment/demonstration project. For production use, consider:
- Adding more robust error handling
- Implementing rate limiting
- Adding user feedback mechanisms
- Expanding to more countries
- Adding multilingual support

## License

This project was created as part of a full-stack assignment for GradGuide.

## Support

For issues or questions, contact: hardik.s@gradguide.in
