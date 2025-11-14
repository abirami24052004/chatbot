import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface ChatRequest {
  message: string;
  conversation_id: string;
  messages: Array<{ role: string; content: string }>;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { message, conversation_id, messages }: ChatRequest = await req.json();
    
    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    
    if (!LOVABLE_API_KEY) throw new Error('LOVABLE_API_KEY not configured');
    if (!supabaseUrl || !supabaseKey) throw new Error('Supabase credentials not configured');

    const supabase = createClient(supabaseUrl, supabaseKey);

    // Step 1: Search for relevant document chunks using full-text search
    console.log('Searching for relevant document chunks using full-text search...');
    const { data: chunks, error: searchError } = await supabase.rpc('search_document_chunks', {
      search_query: message,
      match_count: 8,
    });

    if (searchError) {
      console.error('Search error:', searchError);
      throw searchError;
    }

    console.log(`Found ${chunks?.length || 0} relevant chunks`);

    // Step 2: Build context from retrieved chunks
    const context = chunks && chunks.length > 0
      ? chunks.map((chunk: any) => {
          let citation = `[${chunk.country} Guide`;
          if (chunk.page_reference) citation += ` — ${chunk.page_reference}`;
          if (chunk.section_reference) citation += `, ${chunk.section_reference}`;
          citation += `]`;
          
          return `${citation}\n${chunk.chunk_text}`;
        }).join('\n\n---\n\n')
      : 'No relevant information found in documents.';

    // Step 3: Generate response using Gemini with flexible knowledge approach
    const systemPrompt = `You are GradGuide AI, an expert assistant for students planning to study abroad in USA, UK, Canada, and Australia.

RESPONSE GUIDELINES:
1. PRIORITIZE information from the official guide documents provided below when available.
2. When using document information, ALWAYS cite sources using the format [Country Guide — Page/Section].
3. If documents don't contain the answer, use your general knowledge about studying abroad to provide helpful information.
4. When using general knowledge (not from documents), clearly indicate this by saying phrases like:
   - "Based on general study abroad information..."
   - "While not covered in the official guides, typically..."
   - "Generally speaking..."
5. Be conversational, helpful, and precise. Keep answers 2-6 paragraphs maximum.
6. For follow-up questions, maintain context from the conversation history.

FORMATTING RULES:
- DO NOT use asterisks (**) for emphasis or bold text
- Format lists with clear line breaks and proper structure
- Use simple, clean paragraphs
- For categories or types, use clear headings followed by the information
- Use proper punctuation and spacing
- Present numerical data and ranges clearly without excessive formatting symbols

OFFICIAL GUIDE DOCUMENTS CONTEXT:
${context}`;

    const chatMessages = [
      { role: 'system', content: systemPrompt },
      ...messages.slice(-5).map(m => ({ role: m.role, content: m.content })),
      { role: 'user', content: message },
    ];

    console.log('Calling Gemini for response generation...');
    const aiResponse = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: chatMessages,
        temperature: 0.3,
        max_tokens: 1500,
      }),
    });

    if (!aiResponse.ok) {
      if (aiResponse.status === 429) {
        return new Response(
          JSON.stringify({ error: 'Rate limit exceeded. Please try again later.' }),
          { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      if (aiResponse.status === 402) {
        return new Response(
          JSON.stringify({ error: 'AI credits depleted. Please add credits to continue.' }),
          { status: 402, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      
      const errorText = await aiResponse.text();
      console.error('AI error:', aiResponse.status, errorText);
      throw new Error('Failed to generate AI response');
    }

    const aiData = await aiResponse.json();
    const response = aiData.choices[0].message.content;

    // Format sources for frontend
    const sources = chunks ? chunks.map((chunk: any) => ({
      country: chunk.country,
      page_reference: chunk.page_reference,
      section_reference: chunk.section_reference,
      chunk_text: chunk.chunk_text,
    })) : [];

    console.log('Response generated successfully');

    return new Response(
      JSON.stringify({ response, sources }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error: any) {
    console.error('Chat RAG error:', error);
    return new Response(
      JSON.stringify({ error: error.message || 'An error occurred' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
