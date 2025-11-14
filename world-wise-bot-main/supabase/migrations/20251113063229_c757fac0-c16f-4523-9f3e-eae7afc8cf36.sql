-- Add full-text search support to document_chunks
ALTER TABLE public.document_chunks 
ADD COLUMN IF NOT EXISTS search_vector tsvector;

-- Create index for full-text search
CREATE INDEX IF NOT EXISTS document_chunks_search_idx 
ON public.document_chunks USING GIN(search_vector);

-- Create function to update search vector
CREATE OR REPLACE FUNCTION update_document_chunks_search_vector()
RETURNS TRIGGER AS $$
BEGIN
  NEW.search_vector := to_tsvector('english', 
    coalesce(NEW.chunk_text, '') || ' ' ||
    coalesce(NEW.section_reference, '') || ' ' ||
    coalesce(NEW.country::text, '')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Create trigger to auto-update search vector
DROP TRIGGER IF EXISTS update_search_vector ON public.document_chunks;
CREATE TRIGGER update_search_vector
  BEFORE INSERT OR UPDATE ON public.document_chunks
  FOR EACH ROW
  EXECUTE FUNCTION update_document_chunks_search_vector();

-- Update existing rows
UPDATE public.document_chunks 
SET search_vector = to_tsvector('english', 
  coalesce(chunk_text, '') || ' ' ||
  coalesce(section_reference, '') || ' ' ||
  coalesce(country::text, '')
);

-- Create full-text search function
CREATE OR REPLACE FUNCTION search_document_chunks(
  search_query text,
  match_count int DEFAULT 8
)
RETURNS TABLE (
  id uuid,
  document_id uuid,
  country country,
  chunk_text text,
  page_reference text,
  section_reference text,
  relevance real
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT
    document_chunks.id,
    document_chunks.document_id,
    document_chunks.country,
    document_chunks.chunk_text,
    document_chunks.page_reference,
    document_chunks.section_reference,
    ts_rank(document_chunks.search_vector, websearch_to_tsquery('english', search_query)) as relevance
  FROM document_chunks
  WHERE document_chunks.search_vector @@ websearch_to_tsquery('english', search_query)
  ORDER BY relevance DESC
  LIMIT match_count;
END;
$$;
