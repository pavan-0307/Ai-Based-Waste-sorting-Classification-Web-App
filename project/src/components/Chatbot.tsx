import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Bot, User } from 'lucide-react';

interface Message {
  id: string;
  text: string;
  isBot: boolean;
  timestamp: Date;
}

const Chatbot: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: "Hi! I'm EcoBot, your waste sorting assistant. Ask me about proper waste disposal, recycling guidelines, or how to use our classification system!",
      isBot: true,
      timestamp: new Date(),
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const generateResponse = (userMessage: string): string => {
    const message = userMessage.toLowerCase();

    if (message.includes('plastic') || message.includes('bottle')) {
      return "Plastic bottles should be rinsed clean and placed in recycling bins. Remove caps if they're a different type of plastic. Our AI can help identify the specific plastic type for proper sorting!";
    } else if (message.includes('glass')) {
      return "Glass containers should be rinsed and sorted by color if required by your local facility. Clear, brown, and green glass often go in separate bins. Check our disposal center map for specific guidelines in your area.";
    } else if (message.includes('paper') || message.includes('cardboard')) {
      return "Paper and cardboard should be clean and dry. Remove any plastic components like windows from envelopes. Pizza boxes with grease stains should go in compost, not recycling.";
    } else if (message.includes('electronic') || message.includes('e-waste')) {
      return "Electronics contain valuable materials but also hazardous substances. Never put them in regular trash! Use our map feature to find certified e-waste recycling centers near you.";
    } else if (message.includes('battery') || message.includes('batteries')) {
      return "Batteries contain toxic materials and should never go in regular trash. Many stores have battery collection programs. Our disposal center map shows locations that accept batteries.";
    } else if (message.includes('organic') || message.includes('compost') || message.includes('food')) {
      return "Organic waste like food scraps can be composted. Avoid meat, dairy, and oily foods unless your facility accepts them. Our AI can help identify compostable vs non-compostable organic materials.";
    } else if (message.includes('how') && message.includes('classify')) {
      return "To classify waste with our AI: 1) Take a clear photo of the item, 2) Upload it in the Classification section, 3) Our AI will identify the material and provide disposal instructions. It's that simple!";
    } else if (message.includes('map') || message.includes('center') || message.includes('location')) {
      return "Use our Maps feature to find disposal and recycling centers near you! It shows real-time information about what materials each center accepts and their operating hours.";
    } else if (message.includes('feedback') || message.includes('report') || message.includes('problem')) {
      return "You can share feedback or report issues through our Feedback page! Click on 'Feedback' in the navigation menu to submit suggestions, report bugs, or share your experience with EcoSort AI.";
    } else {
      return "I'm here to help with waste sorting and disposal questions! You can ask me about specific materials, how to use our AI classification system, or finding disposal centers near you.";
    }
  };

  const handleSend = async () => {
    if (!inputText.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputText,
      isBot: false,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setIsTyping(true);

    // Simulate thinking time
    setTimeout(() => {
      const botResponse: Message = {
        id: (Date.now() + 1).toString(),
        text: generateResponse(inputText),
        isBot: true,
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, botResponse]);
      setIsTyping(false);
    }, 1000 + Math.random() * 2000);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <>
      {/* Chat Toggle Button */}
      <button
        onClick={() => setIsOpen(true)}
        className={`fixed bottom-6 right-6 bg-emerald-600 hover:bg-emerald-700 text-white p-4 rounded-full shadow-lg transition-all duration-300 z-50 ${isOpen ? 'scale-0' : 'scale-100'
          }`}
      >
        <MessageCircle className="h-6 w-6" />
      </button>

      {/* Chat Window */}
      <div className={`fixed bottom-6 right-6 w-80 h-96 bg-white rounded-lg shadow-xl transition-all duration-300 z-50 ${isOpen ? 'scale-100 opacity-100' : 'scale-0 opacity-0'
        }`}>
        {/* Header */}
        <div className="bg-emerald-600 text-white p-4 rounded-t-lg flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Bot className="h-5 w-5" />
            <span className="font-medium">EcoBot</span>
          </div>
          <button
            onClick={() => setIsOpen(false)}
            className="text-white hover:text-gray-200 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 p-4 h-64 overflow-y-auto">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex mb-4 ${message.isBot ? 'justify-start' : 'justify-end'}`}
            >
              <div className={`flex items-start space-x-2 max-w-xs ${message.isBot ? 'flex-row' : 'flex-row-reverse space-x-reverse'
                }`}>
                <div className={`p-2 rounded-full ${message.isBot ? 'bg-emerald-100' : 'bg-blue-100'
                  }`}>
                  {message.isBot ? (
                    <Bot className="h-4 w-4 text-emerald-600" />
                  ) : (
                    <User className="h-4 w-4 text-blue-600" />
                  )}
                </div>
                <div className={`p-3 rounded-lg ${message.isBot
                    ? 'bg-gray-100 text-gray-800'
                    : 'bg-emerald-600 text-white'
                  }`}>
                  <p className="text-sm">{message.text}</p>
                </div>
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="flex justify-start mb-4">
              <div className="flex items-start space-x-2 max-w-xs">
                <div className="p-2 rounded-full bg-emerald-100">
                  <Bot className="h-4 w-4 text-emerald-600" />
                </div>
                <div className="p-3 rounded-lg bg-gray-100">
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  </div>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="p-4 border-t border-gray-200">
          <div className="flex space-x-2">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Ask about waste sorting..."
              className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
            />
            <button
              onClick={handleSend}
              disabled={!inputText.trim()}
              className="bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-300 text-white p-2 rounded-lg transition-colors"
            >
              <Send className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default Chatbot;
