# rag-next

A modular, full-stack npm package for adding Retrieval-Augmented Generation (RAG) to any Next.js App Router project. Designed for job applicants to easily add a "Chat with my Resume" feature to their portfolio.

## Features
- **Plug-and-play RAG for Next.js**
- **Gemini File Search Tool**: Ingest and ground responses on local PDF documents
- **TypeScript-first**
- **Tailwind CSS UI**

---

## Installation

```bash
npm install rag-next @google/genai
```

## Styling Setup

To ensure the UI components are styled correctly, add the package to your `tailwind.config.ts` (or `.js`) content array in your Next.js project:

```ts
const config = {
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
    // Add this line to scan the package for Tailwind classes:
    "./node_modules/rag-next/dist/**/*.{js,ts,jsx,tsx}"
  ],
  // ...
};
```

---

## Usage

### 1. Create a Server Action

Create a file (e.g., `src/app/actions.ts` or `src/server/actions.ts`) to handle the RAG logic securely on the server.

```ts
'use server';
import { createRAGAction } from 'rag-next';
import path from 'path';

export const askRAG = createRAGAction({
  apiKey: process.env.GOOGLE_API_KEY!,
  pdfPath: path.join(process.cwd(), 'src/data/my-document.pdf'), // Required: Path to your PDF
  tone: 'funny', // Optional: 'casual' | 'professional' | 'funny' (default: 'professional')
  model: 'gemini-1.5-pro' // Optional: Override the default 'gemini-2.5-flash'
});
```

### 2. Use the UI Component

Import your action and pass it to the `RAGChatUI` component in your page or layout.

```tsx
'use client';
import { RAGChatUI } from 'rag-next';
import { askRAG } from './actions';

export default function Page() {
  return <RAGChatUI onQuery={askRAG} />;
}
```

---

## Advanced Usage

### Manual Service Initialization

If you need more control, you can use the `RAGService` class directly.

```ts
import { RAGService } from 'rag-next';
// ... implementation details
```

---

## UI Component

A ready-to-use chat UI for your app:

```tsx
import { RAGChatUI } from 'rag-next';
import { askRAG } from './actions';

export default function Page() {
  return (
    <RAGChatUI 
      onQuery={askRAG} 
      className="my-custom-container-class"
      classNames={{
        userBubble: "bg-green-100 text-green-900",
        aiBubble: "bg-slate-100 text-slate-900",
        button: "bg-green-600 hover:bg-green-700"
      }}
    />
  );
}
```

### Props

| Prop | Type | Description |
|Str | --- | --- |
| `onQuery` | `(query: string) => Promise<RAGResponse>` | **Required**. The server action or function to handle the query. |
| `className` | `string` | Optional. Class for the outer container. |
| `classNames` | `object` | Optional. Object to override internal element styles. |
| `sendButtonContent` | `ReactNode` | Optional. Content for the send button (text or icon). Defaults to "Send". |
| `inputPlaceholder` | `string` | Optional. Placeholder text for the input field. Defaults to "Ask a question...". |

### `classNames` Object Keys
- `messageContainer`: The container holding the list of messages.
- `inputContainer`: The container holding the input field and send button.
- `userBubble`: The bubble for user messages.
- `aiBubble`: The bubble for AI responses.
- `input`: The text input field.
- `button`: The send button.
- `sourceLink`: The link style for sources.

---

## API Reference

### RAGService
- `constructor({ fileId?, apiKey, tone?, model? })`
- `uploadAndIngestPDF(pdfPath: string): Promise<string>`
- `query(userQuery: string): Promise<{ response: string; sources: { uri: string, title: string }[] }>`

---

## License
MIT
