import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { MessageCircle, X, Send, Loader2 } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { useLanguage } from "@/contexts/LanguageContext";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

export default function ChatBot() {
  const { language: lang } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const getQuickQuestions = () => {
    if (lang === "kn") {
      return [
        "HIV ರ ಲಕ್ಷಣಗಳು ಯಾವುವು?",
        "HIV ಹೇಗೆ ಸಂಕ್ರಮಿತವಾಗುತ್ತದೆ?",
        "ನಾನು ಯಾವಾಗ ಪರೀಕ್ಷೆ ಮಾಡಿಸಿಕೊಳ್ಳಬೇಕು?",
        "PrEP ಎಂದರೇನು?",
        "HIV ಗೆ ಚಿಕಿತ್ಸೆ ಇದೆಯೇ?",
      ];
    } else if (lang === "hi") {
      return [
        "HIV के लक्षण क्या हैं?",
        "HIV कैसे फैलता है?",
        "मुझे कब परीक्षण करवाना चाहिए?",
        "PrEP क्या है?",
        "क्या HIV का इलाज है?",
      ];
    } else {
      return [
        "What are the symptoms of HIV?",
        "How is HIV transmitted?",
        "When should I get tested?",
        "What is PrEP?",
        "Is there a cure for HIV?",
      ];
    }
  };

  const getPlaceholder = () => {
    if (lang === "kn") {
      return "ಪ್ರಶ್ನೆ ಕೇಳಿ...";
    } else if (lang === "hi") {
      return "एक सवाल पूछें...";
    } else {
      return "Ask a question...";
    }
  };

  const getWelcomeMessage = () => {
    if (lang === "kn") {
      return "ನಮಸ್ಕಾರ! ನಾನು HIV ಜಾಗರೂಕತೆ, ಪರೀಕ್ಷೆ ಮತ್ತು ತಡೆಗಟ್ಟುವಿಕೆ ಬಗ್ಗೆ ನಿಮ್ಮ ಪ್ರಶ್ನೆಗಳಿಗೆ ಉತ್ತರ ನೀಡಲು ಇಲ್ಲಿದ್ದೇನೆ.";
    } else if (lang === "hi") {
      return "नमस्ते! मैं HIV जागरूकता, परीक्षण और रोकथाम के बारे में आपके प्रश्नों का उत्तर देने के लिए यहां हूं।";
    } else {
      return "Hi! I'm here to answer your questions about HIV awareness, testing, and prevention.";
    }
  };

  const getQuickQuestionsLabel = () => {
    if (lang === "kn") {
      return "ತ್ವರಿತ ಪ್ರಶ್ನೆಗಳು:";
    } else if (lang === "hi") {
      return "त्वरित प्रश्न:";
    } else {
      return "Quick questions:";
    }
  };

  const getClearChatLabel = () => {
    if (lang === "kn") {
      return "ಚಾಟ್ ತೆರವುಗೊಳಿಸಿ";
    } else if (lang === "hi") {
      return "चैट साफ करें";
    } else {
      return "Clear Chat";
    }
  };

  const getPrivacyNotice = () => {
    if (lang === "kn") {
      return "ನಿಮ್ಮ ಸಂವಾದಗಳು ಅನಾಮಧೇಯ ಮತ್ತು ಸಂಗ್ರಹಿಸಲಾಗುವುದಿಲ್ಲ.";
    } else if (lang === "hi") {
      return "आपकी बातचीत गुमनाम है और संग्रहीत नहीं है।";
    } else {
      return "Your conversations are anonymous and not stored.";
    }
  };

  const getHeaderTitle = () => {
    if (lang === "kn") {
      return "HIV ಜಾಗರೂಕತೆ ಸಹಾಯಕ";
    } else if (lang === "hi") {
      return "HIV जागरूकता सहायक";
    } else {
      return "HIV Awareness Assistant";
    }
  };

  const getHeaderSubtitle = () => {
    if (lang === "kn") {
      return "HIV ಬಗ್ಗೆ ಯಾವುದೇ ಪ್ರಶ್ನೆ ಕೇಳಿ";
    } else if (lang === "hi") {
      return "HIV के बारे में कोई भी सवाल पूछें";
    } else {
      return "Ask any questions about HIV";
    }
  };

  const handleSendMessage = async () => {
    if (!input.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: input,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/chatbot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: input,
          conversationHistory: messages,
          language: lang,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to get response");
      }

      const data = await response.json();

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: data.response,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      toast.error("Failed to get response. Please try again.");
      setMessages((prev) => prev.slice(0, -1));
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickQuestion = (question: string) => {
    setInput(question);
  };

  const handleClearChat = () => {
    setMessages([]);
  };

  const quickQuestions = getQuickQuestions();

  return (
    <>
      {/* Floating Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-accent text-accent-foreground shadow-lg hover:shadow-xl transition-all hover:scale-110"
          aria-label="Open chat"
        >
          <MessageCircle className="h-6 w-6" />
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-6 right-6 z-50 w-96 max-w-[calc(100vw-2rem)] rounded-lg border border-border bg-card shadow-xl flex flex-col max-h-[600px]">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-border bg-accent p-4 rounded-t-lg">
            <div>
              <h3 className="font-semibold text-accent-foreground">
                {getHeaderTitle()}
              </h3>
              <p className="text-xs text-accent-foreground/80">
                {getHeaderSubtitle()}
              </p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsOpen(false)}
              className="text-accent-foreground hover:bg-accent/80"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.length === 0 ? (
              <div className="text-center text-muted-foreground space-y-4">
                <p className="text-sm">
                  {getWelcomeMessage()}
                </p>
                <div className="space-y-2">
                  <p className="text-xs font-medium">{getQuickQuestionsLabel()}</p>
                  <div className="grid gap-2">
                    {quickQuestions.map((question, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleQuickQuestion(question)}
                        className="text-left text-xs p-2 rounded bg-muted hover:bg-muted/80 transition-colors"
                      >
                        {question}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex flex-col ${
                    message.role === "user" ? "items-end" : "items-start"
                  } gap-1`}
                >
                  <div
                    className={`max-w-xs rounded-lg px-4 py-2 text-sm ${
                      message.role === "user"
                        ? "bg-accent text-accent-foreground"
                        : "bg-muted text-foreground"
                    }`}
                  >
                    {message.content}
                  </div>
                  <span className="text-xs text-muted-foreground px-2">
                    {message.timestamp.toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
              ))
            )}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-muted rounded-lg px-4 py-2">
                  <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="border-t border-border p-4 space-y-2">
            {messages.length > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleClearChat}
                className="w-full text-xs"
              >
                {getClearChatLabel()}
              </Button>
            )}
            <div className="flex gap-2">
              <input
                type="text"
                placeholder={getPlaceholder()}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === "Enter" && !isLoading) {
                    handleSendMessage();
                  }
                }}
                className="flex-1 rounded-lg border border-border bg-background px-3 py-2 text-sm placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-accent"
                disabled={isLoading}
              />
              <Button
                size="sm"
                onClick={handleSendMessage}
                disabled={isLoading || !input.trim()}
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Privacy Notice */}
          <div className="border-t border-border bg-muted/50 px-4 py-2 rounded-b-lg">
            <p className="text-xs text-muted-foreground">
              {getPrivacyNotice()}
            </p>
          </div>
        </div>
      )}
    </>
  );
}
