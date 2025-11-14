import { Bot, User } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface Source {
  country: string;
  page_reference?: string;
  section_reference?: string;
  chunk_text: string;
}

interface ChatMessageProps {
  role: "user" | "assistant";
  content: string;
  sources?: Source[];
}

const ChatMessage = ({ role, content, sources }: ChatMessageProps) => {
  const isAssistant = role === "assistant";

  return (
    <div className={`flex gap-4 ${isAssistant ? "bg-muted/30" : ""} p-4 rounded-lg`}>
      <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
        isAssistant ? "bg-gradient-primary" : "bg-secondary"
      }`}>
        {isAssistant ? (
          <Bot className="w-5 h-5 text-white" />
        ) : (
          <User className="w-5 h-5 text-white" />
        )}
      </div>
      
      <div className="flex-1 space-y-3">
        <div className="prose prose-sm max-w-none">
          <p className="text-foreground whitespace-pre-wrap leading-relaxed">{content}</p>
        </div>
        
        {sources && sources.length > 0 && (
          <Card className="p-4 bg-card/50 border-border/50 space-y-3">
            <div className="flex items-center gap-2">
              <p className="text-sm font-medium text-muted-foreground">Sources:</p>
              <div className="flex gap-2 flex-wrap">
                {Array.from(new Set(sources.map(s => s.country))).map((country) => (
                  <Badge key={country} variant="outline" className="text-xs">
                    {country}
                  </Badge>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              {sources.slice(0, 3).map((source, idx) => (
                <div key={idx} className="text-xs text-muted-foreground border-l-2 border-primary/30 pl-3">
                  <p className="font-medium text-foreground">
                    {source.country} Guide
                    {source.page_reference && ` — ${source.page_reference}`}
                    {source.section_reference && ` (${source.section_reference})`}
                  </p>
                  <p className="line-clamp-2 mt-1">{source.chunk_text}</p>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>
    </div>
  );
};

export default ChatMessage;
