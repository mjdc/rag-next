// src/server/rag-service.ts
import { promises as fs } from 'fs';
import { GoogleGenAI } from '@google/genai';

export type RAGSource = { uri: string; title: string };
export type RAGTone = 'casual' | 'professional' | 'funny';

export class RAGService {
  private fileId?: string;
  private fileUri?: string;
  private ai: any;
  private tone: RAGTone;
  private modelName: string;

  constructor({ fileId, apiKey, tone = 'professional', model = 'gemini-2.5-flash' }: { fileId?: string; apiKey: string; tone?: RAGTone; model?: string }) {
    this.fileId = fileId;
    this.ai = new GoogleGenAI({ apiKey });
    const validTones = ['casual', 'professional', 'funny'];
    // @ts-ignore: Runtime check for invalid inputs
    this.tone = validTones.includes(tone) ? tone : 'professional';
    this.modelName = model;
  }

  async uploadAndIngestPDF(pdfPath: string): Promise<string> {
    try {
      await fs.access(pdfPath);
    } catch {
      throw new Error(`File not found: ${pdfPath}`);
    }

    // @ts-ignore
    const response = await this.ai.files.upload({
      file: pdfPath,
      config: {
        mimeType: 'application/pdf',
        displayName: pdfPath.split('/').pop() || 'document.pdf',
      }
    });
    
    const uploadedFile = response.file || response;

    if (!uploadedFile || !uploadedFile.name) {
       throw new Error(`Upload failed. Response: ${JSON.stringify(response)}`);
    }
    
    // Wait for file to be active
    let activeFile = await this.ai.files.get({ name: uploadedFile.name });
    while (activeFile.state === 'PROCESSING') {
      await new Promise(resolve => setTimeout(resolve, 1000));
      activeFile = await this.ai.files.get({ name: uploadedFile.name });
    }

    if (activeFile.state !== 'ACTIVE') {
       throw new Error(`File upload failed with state: ${activeFile.state}`);
    }

    this.fileId = activeFile.name;
    this.fileUri = activeFile.uri;
    return activeFile.name;
  }

  async query(userQuery: string): Promise<{ response: string; sources: RAGSource[] }> {
    if (this.fileId && this.fileUri) {
      // Gemini File Search Mode
      const prompt = `Your goal is to answer the user's question based on the content of the document below.


Guidelines:
1. Respond in a ${this.tone} tone.
2. Keep the core facts accurate. The information must come from the text.
3. If the user input is a greeting (e.g. "Hi", "Hello") or a general conversational opener, IMMEDIATELY introduce yourself by summarizing the persona/content in the document. Do not say you don't know. Act as if you are the person or entity described in the document.
4. If the answer to a specific question isn't in the text, state that clearly${this.tone === 'funny' ? ' (and maybe make a joke about it)' : ''}.
5. Do not use outside knowledge to answer specific questions, only use the provided document.
6. Do not mention "the provided document", "the text", or "according to the document" in your response. Answer naturally as if you already know the information.

QUESTION:
${userQuery}
`;

      const result = await this.ai.models.generateContent({
        model: this.modelName,
        contents: [
          {
            role: 'user',
            parts: [
              {
                fileData: {
                  mimeType: 'application/pdf',
                  fileUri: this.fileUri
                }
              },
              { text: prompt }
            ]
          }
        ]
      });
      console.log("Gemini File Search Result:", result);
      const response = result.candidates?.[0]?.content?.parts?.[0]?.text || "No response generated.";
      const sources: RAGSource[] = [{ uri: this.fileUri, title: 'Uploaded PDF' }];
      return { response, sources };
    }
    return { response: 'Error: No PDF document uploaded or configured.', sources: [] };
  }
}

export function createRAGAction(config: { apiKey: string; pdfPath: string; tone?: RAGTone; model?: string }) {
  const rag = new RAGService(config);
  let isIngested = false;

  return async (query: string) => {
    if (!isIngested) {
      try {
        await rag.uploadAndIngestPDF(config.pdfPath);
        isIngested = true;
      } catch (e) {
        console.error("RAG Ingestion Failed", e);
        const errorMessage = e instanceof Error ? e.message : String(e);
        return { response: `System Error: Failed to ingest document. Details: ${errorMessage}`, sources: [] };
      }
    }
    return await rag.query(query);
  };
}
