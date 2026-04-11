import { ReactNode, useState } from 'react';
import {
  LayoutDashboard,
  Map,
  BookOpen,
  TrendingUp,
  Library,
  Moon,
  Sun,
  Menu,
  MessageCircle,
  X,
  User,
  FolderKanban,
  Send,
  BrainCircuit,
  FileText
} from 'lucide-react';

import { Button } from './ui/button';
import { Progress } from './ui/progress';
import { Avatar, AvatarFallback } from './ui/avatar';
import { Input } from './ui/input';
import { ScrollArea } from './ui/scroll-area';
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface DashboardLayoutProps {
  children: ReactNode;
  currentView: string;
  onNavigate: (view: string) => void;
  theme: 'light' | 'dark';
  onThemeToggle: () => void;
  progress: number;
  currentGoal: string;
  userName: string;
}

type ChatMessage = {
  text: string;
  isUser: boolean;
};

export function DashboardLayout({
  children,
  currentView,
  onNavigate,
  theme,
  onThemeToggle,
  progress,
  currentGoal,
  userName
}: DashboardLayoutProps) {

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [assistantMessage, setAssistantMessage] = useState('');
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);

  // NAV ITEMS
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'learning-path', label: 'Learning Path', icon: Map },
    { id: 'skills', label: 'Skills', icon: BookOpen },
    { id: 'progress', label: 'Progress', icon: TrendingUp },
    { id: 'projects', label: 'Projects', icon: FolderKanban },
    { id: 'resume', label: 'Resume', icon: FileText },
    { id: 'quiz', label: 'Quiz', icon: BrainCircuit },
    { id: 'resources', label: 'Resources', icon: Library },
    { id: 'profile', label: 'Profile', icon: User },
  ];

  // ================= CHAT =================
  const handleSendMessage = async () => {
    if (!assistantMessage.trim() || loading) return;

    setLoading(true);
    const userMessage = assistantMessage;

    setChatMessages(prev => [...prev, { text: userMessage, isUser: true }]);
    setAssistantMessage("");

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userMessage, history: chatMessages })
      });

      const data = await res.json();
      setChatMessages(prev => [...prev, { text: data.reply, isUser: false }]);
    } catch {
      setChatMessages(prev => [...prev, { text: "⚠️ Server error.", isUser: false }]);
    } finally {
      setLoading(false);
    }
  };

  const TypingIndicator = () => (
    <div className="p-3 rounded-lg bg-muted max-w-[85%] mr-auto flex gap-2">
      <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
      <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-150" />
      <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-300" />
    </div>
  );

  return (
    <div className="flex h-screen bg-background overflow-hidden">

      {/* SIDEBAR */}
      <aside className={`bg-card border-r transition-all duration-300 flex flex-col ${sidebarOpen ? 'w-64' : 'w-16'}`}>

        {/* LOGO */}
        <div className="h-16 flex items-center px-4 border-b">
          <div className="flex items-center gap-2 w-full">
            <div className="w-8 h-8 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-lg flex items-center justify-center text-white">
              P
            </div>
            {sidebarOpen && <span className="font-semibold">Pathora</span>}
          </div>
        </div>

        {/* NAV */}
        <nav className="flex-1 p-2 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition ${
                  currentView === item.id
                    ? 'bg-indigo-600 text-white'
                    : 'hover:bg-accent'
                } ${!sidebarOpen && 'justify-center'}`}
              >
                <Icon className="w-5 h-5" />
                {sidebarOpen && <span>{item.label}</span>}
              </button>
            );
          })}
        </nav>
      </aside>

      {/* MAIN AREA */}
      <div className="flex-1 flex flex-col min-h-0">

        {/* TOPBAR */}
        <header className="h-16 flex items-center justify-between px-6 border-b bg-card flex-shrink-0">

          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => setSidebarOpen(!sidebarOpen)}>
              <Menu />
            </Button>

            <div>
              <p className="text-xs text-muted-foreground">Goal</p>
              <p className="font-medium">{currentGoal}</p>
            </div>
          </div>

          <div className="flex items-center gap-4">

            <div className="hidden md:flex items-center gap-2">
              <span className="text-sm">{progress}%</span>
              <div className="w-24">
                <Progress value={progress} />
              </div>
            </div>

            <Button variant="ghost" size="icon" onClick={onThemeToggle}>
              {theme === 'light' ? <Moon /> : <Sun />}
            </Button>

            <Avatar>
              <AvatarFallback>{userName?.[0]}</AvatarFallback>
            </Avatar>

          </div>
        </header>

        {/* CONTENT */}
        <main className="flex-1 overflow-auto p-6 min-h-0">
          {children}
        </main>
      </div>

      {/* ASSISTANT */}
      {assistantOpen && (
        <aside className="w-80 border-l bg-card flex flex-col">

          <div className="flex justify-between p-4 border-b">
            <h3 className="flex items-center gap-2">
              <MessageCircle /> Assistant
            </h3>
            <Button variant="ghost" onClick={() => setAssistantOpen(false)}>
              <X />
            </Button>
          </div>

          <ScrollArea className="flex-1 p-4">
            {chatMessages.map((msg, i) => (
              <div key={i} className={`p-2 rounded mb-2 ${msg.isUser ? 'bg-indigo-500 text-white ml-auto' : 'bg-muted'}`}>
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {msg.text}
                </ReactMarkdown>
              </div>
            ))}
            {loading && <TypingIndicator />}
          </ScrollArea>

          <div className="p-4 border-t flex gap-2">
            <Input
              value={assistantMessage}
              onChange={(e) => setAssistantMessage(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
            />
            <Button onClick={handleSendMessage}>
              <Send />
            </Button>
          </div>
        </aside>
      )}

      {/* FLOAT BUTTON */}
      {!assistantOpen && (
        <Button
          onClick={() => setAssistantOpen(true)}
          className="fixed bottom-6 right-6 rounded-full w-14 h-14 bg-indigo-600"
        >
          <MessageCircle />
        </Button>
      )}
    </div>
  );
}