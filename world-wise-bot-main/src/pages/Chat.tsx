import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { User, Session } from "@supabase/supabase-js";
import ChatMessage from "@/components/ChatMessage";
import ChatInput from "@/components/ChatInput";
import ConversationSidebar from "@/components/ConversationSidebar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import { GraduationCap } from "lucide-react";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: any;
}

const Chat = () => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
        
        if (!session) {
          navigate("/auth");
        }
      }
    );

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      
      if (!session) {
        navigate("/auth");
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  useEffect(() => {
    if (conversationId) {
      fetchMessages();
    }
  }, [conversationId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: "smooth" });
    }
  };

  const fetchMessages = async () => {
    if (!conversationId) return;

    const { data, error } = await supabase
      .from("messages")
      .select("*")
      .eq("conversation_id", conversationId)
      .order("created_at", { ascending: true });

    if (error) {
      console.error("Error fetching messages:", error);
    } else {
      setMessages(
        (data || []).map((msg) => ({
          id: msg.id,
          role: msg.role as "user" | "assistant",
          content: msg.content,
          sources: msg.sources,
        }))
      );
    }
  };

  const createNewConversation = async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from("conversations")
      .insert([{ user_id: user.id }])
      .select()
      .single();

    if (error) {
      toast({ variant: "destructive", title: "Error", description: error.message });
    } else {
      setConversationId(data.id);
      setMessages([]);
    }
  };

  const handleSendMessage = async (content: string) => {
    if (!conversationId || !user) {
      await createNewConversation();
      return;
    }

    setLoading(true);

    // Add user message immediately
    const userMessage = { id: crypto.randomUUID(), role: "user" as const, content };
    setMessages((prev) => [...prev, userMessage]);

    // Save user message
    await supabase.from("messages").insert([
      {
        conversation_id: conversationId,
        user_id: user.id,
        role: "user",
        content,
      },
    ]);

    try {
      // Call RAG edge function
      const { data, error } = await supabase.functions.invoke("chat-rag", {
        body: {
          message: content,
          conversation_id: conversationId,
          messages: messages.map((m) => ({ role: m.role, content: m.content })),
        },
      });

      if (error) throw error;

      // Add assistant message
      const assistantMessage = {
        id: crypto.randomUUID(),
        role: "assistant" as const,
        content: data.response,
        sources: data.sources,
      };

      setMessages((prev) => [...prev, assistantMessage]);

      // Save assistant message
      await supabase.from("messages").insert([
        {
          conversation_id: conversationId,
          user_id: user.id,
          role: "assistant",
          content: data.response,
          sources: data.sources,
        },
      ]);

      // Update conversation title if it's the first message
      if (messages.length === 0) {
        const title = content.slice(0, 50) + (content.length > 50 ? "..." : "");
        await supabase
          .from("conversations")
          .update({ title })
          .eq("id", conversationId);
      }
    } catch (error: any) {
      console.error("Error sending message:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "Failed to send message",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-screen w-full">
      <ConversationSidebar
        currentConversationId={conversationId || undefined}
        onSelectConversation={setConversationId}
        onNewConversation={createNewConversation}
      />

      <div className="flex-1 flex flex-col bg-background">
        <header className="border-b border-border px-6 py-4 bg-card/30">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-primary flex items-center justify-center shadow-soft">
              <GraduationCap className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-semibold">GradGuide AI Assistant</h1>
              <p className="text-sm text-muted-foreground">
                Study Abroad Expert for USA, UK, Canada & Australia
              </p>
            </div>
          </div>
        </header>

        <ScrollArea className="flex-1 px-6 py-4">
          <div className="max-w-4xl mx-auto space-y-4">
            {messages.length === 0 && (
              <div className="text-center py-12">
                <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-primary flex items-center justify-center shadow-large">
                  <GraduationCap className="w-10 h-10 text-white" />
                </div>
                <h2 className="text-2xl font-bold mb-2">Welcome to GradGuide AI</h2>
                <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                  Ask me anything about studying in USA, UK, Canada, or Australia.
                  I'll provide accurate answers based on official guides.
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-w-2xl mx-auto">
                  {[
                    "What are the visa requirements for studying in the USA?",
                    "How much does it cost to study in the UK?",
                    "What are the post-study work options in Canada?",
                    "Which universities in Australia offer scholarships?"
                  ].map((q) => (
                    <button
                      key={q}
                      onClick={() => handleSendMessage(q)}
                      className="p-4 text-left bg-card hover:bg-muted/50 border border-border rounded-lg transition-colors"
                    >
                      <p className="text-sm">{q}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}
            
            {messages.map((message) => (
              <ChatMessage key={message.id} {...message} />
            ))}
            <div ref={scrollRef} />
          </div>
        </ScrollArea>

        <div className="border-t border-border px-6 py-4 bg-card/30">
          <div className="max-w-4xl mx-auto">
            <ChatInput onSend={handleSendMessage} disabled={loading} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Chat;
