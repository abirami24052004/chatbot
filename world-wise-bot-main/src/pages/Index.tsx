import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { GraduationCap, Globe, BookOpen, Award, TrendingUp } from "lucide-react";

const Index = () => {
  const navigate = useNavigate();

  useEffect(() => {
    // Check if user is already logged in
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        navigate("/chat");
      }
    });
  }, [navigate]);

  return (
    <div className="min-h-screen bg-gradient-subtle">
      {/* Hero Section */}
      <div className="container mx-auto px-4 py-16">
        <div className="flex flex-col items-center text-center max-w-4xl mx-auto">
          <div className="w-20 h-20 rounded-2xl bg-gradient-primary flex items-center justify-center shadow-large mb-6">
            <GraduationCap className="w-12 h-12 text-white" />
          </div>
          
          <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-primary bg-clip-text text-transparent">
            GradGuide AI Assistant
          </h1>
          
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl">
            Your intelligent companion for navigating study abroad opportunities in USA, UK, Canada, and Australia. 
            Get accurate, document-based answers to all your questions.
          </p>
          
          <div className="flex gap-4 mb-16">
            <Button 
              size="lg" 
              className="shadow-medium"
              onClick={() => navigate("/auth")}
            >
              Get Started
              <GraduationCap className="ml-2 h-5 w-5" />
            </Button>
            <Button 
              size="lg" 
              variant="outline"
              onClick={() => navigate("/auth")}
            >
              Sign In
            </Button>
          </div>

          {/* Features Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 w-full mt-12">
            <div className="p-6 rounded-xl bg-card border border-border shadow-soft hover:shadow-medium transition-shadow">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <Globe className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">4 Countries Covered</h3>
              <p className="text-sm text-muted-foreground">
                Comprehensive guides for USA, UK, Canada, and Australia
              </p>
            </div>

            <div className="p-6 rounded-xl bg-card border border-border shadow-soft hover:shadow-medium transition-shadow">
              <div className="w-12 h-12 rounded-lg bg-secondary/10 flex items-center justify-center mb-4">
                <BookOpen className="w-6 h-6 text-secondary" />
              </div>
              <h3 className="font-semibold mb-2">Document-Based Answers</h3>
              <p className="text-sm text-muted-foreground">
                All responses sourced from official study guides with citations
              </p>
            </div>

            <div className="p-6 rounded-xl bg-card border border-border shadow-soft hover:shadow-medium transition-shadow">
              <div className="w-12 h-12 rounded-lg bg-accent/10 flex items-center justify-center mb-4">
                <Award className="w-6 h-6 text-accent" />
              </div>
              <h3 className="font-semibold mb-2">AI-Powered</h3>
              <p className="text-sm text-muted-foreground">
                Advanced Gemini AI for intelligent, contextual responses
              </p>
            </div>

            <div className="p-6 rounded-xl bg-card border border-border shadow-soft hover:shadow-medium transition-shadow">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <TrendingUp className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">Smart Tracking</h3>
              <p className="text-sm text-muted-foreground">
                Save conversations and revisit important information anytime
              </p>
            </div>
          </div>

          {/* CTA Section */}
          <div className="mt-20 p-8 rounded-2xl bg-gradient-primary text-white shadow-large max-w-2xl">
            <h2 className="text-3xl font-bold mb-4">Ready to Start Your Journey?</h2>
            <p className="text-lg mb-6 opacity-90">
              Join thousands of students who trust GradGuide AI for their study abroad planning
            </p>
            <Button 
              size="lg" 
              variant="secondary"
              onClick={() => navigate("/auth")}
              className="shadow-medium"
            >
              Create Free Account
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;
