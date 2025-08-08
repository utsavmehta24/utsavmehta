import { useState, useEffect, useRef } from 'react';
import { MessageCircle, Send, X } from 'lucide-react';
import * as Dialog from '@radix-ui/react-dialog';
import { Button } from './ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip';
import { PERSONAL_INFO, SKILLS, PROJECTS, CERTIFICATIONS } from '@/lib/constants';
import Fuse from 'fuse.js';

// Helper to format contact info with links
const formatContactInfo = () => `You can reach out to Utsav through:<br><br>• Email: <a href="mailto:${PERSONAL_INFO.email}" target="_blank" rel="noopener noreferrer">${PERSONAL_INFO.email}</a><br>• Phone: ${PERSONAL_INFO.phone}<br>• LinkedIn: <a href="${PERSONAL_INFO.linkedin}" target="_blank" rel="noopener noreferrer">${PERSONAL_INFO.linkedin}</a><br>• WhatsApp: <a href="https://wa.me/${PERSONAL_INFO.whatsapp.replace(/\D/g, '')}" target="_blank" rel="noopener noreferrer">${PERSONAL_INFO.whatsapp}</a>`;

type Message = {
  type: 'user' | 'bot';
  content: string;
};

// Spell check dictionary for common misspellings
const SPELL_CHECK: Record<string, string[]> = {
  'education': ['educaton', 'eduction', 'edcation', 'quit', 'qualification', 'qualificaton'],
  'experience': ['experiance', 'exprience', 'exp'],
  'skills': ['skils', 'skill', 'skilz', 'talents', 'expert'],
  'projects': ['projcts', 'project', 'works', 'portfolio'],
  'certifications': ['certificate', 'certification', 'certs', 'badges', 'licenses', 'courses', 'credly', 'udemy', 'aws educate', 'aws cloud'],
  'contact': ['contct', 'connect', 'reachout'],
  'location': ['locaton', 'place', 'city', 'address']
};

// Define the structure for small talk interactions
interface SmallTalkCategory {
  patterns: string[];
  responses: string[];
}

// Small talk patterns and responses
const SMALL_TALK: Record<string, SmallTalkCategory> = {
  greetings: {
    patterns: ['hi', 'hello', 'hey', 'howdy', 'hola', 'good morning', 'good afternoon', 'good evening'],
    responses: [
      `Hi there! I'm ${PERSONAL_INFO.name}'s AI assistant. How can I help you today?`,
      `Hello! I'd be happy to tell you more about ${PERSONAL_INFO.name}. What would you like to know?`,
      `Hey! I can help you learn more about ${PERSONAL_INFO.name}'s education, skills, projects, or anything else!`
    ]
  },
  farewell: {
    patterns: ['bye', 'goodbye', 'see you', 'take care', 'thanks', 'thank you'],
    responses: [
      'Goodbye! Feel free to come back if you have more questions!',
      'Thanks for chatting! Have a great day!',
      'Take care! Don\'t hesitate to reach out if you need more information!'
    ]
  },
  how_are_you: {
    patterns: ['how are you', 'how\'s it going', 'what\'s up', 'how do you do'],
    responses: [
      'I\'m doing well, thanks for asking! How can I assist you today?',
      'I\'m great! Ready to help you learn more about Utsav. What would you like to know?',
      'All good here! I\'d be happy to tell you about Utsav\'s skills, projects, or background!'
    ]
  }
};

type Topic = {
  keywords: string[];
  responses: string[];
  context?: string;
};

// Knowledge base with multiple responses for each topic
const formatSkills = (category: string, skills: any[], threshold: number) => {
  return skills
    .filter(skill => skill.level >= threshold)
    .map(skill => skill.name)
    .join(', ');
};

const formatCertifications = (maxItems: number = 5) => {
  const items = CERTIFICATIONS.slice(0, maxItems)
    .map(cert => {
      const linkHtml = cert.link ? ` – <a href="${cert.link}" target="_blank" rel="noopener noreferrer">View</a>` : '';
      return `• ${cert.title}${linkHtml}`;
    })
    .join('\n');
  return items || '• No certifications listed yet.';
};

const KNOWLEDGE_BASE: Record<string, Topic> = {
  education: {
    keywords: ['education', 'study', 'college', 'university', 'school', 'marks', 'grade', 'score', 'cgpa', 'academic', 'background', 'qualification'],
    responses: [
      `Let me tell you about Utsav's education! He's currently pursuing his B.E. in Artificial Intelligence & Data Science at ${PERSONAL_INFO.institution}. He maintains an impressive CGPA of ${PERSONAL_INFO.cgpa}/10, demonstrating his strong academic performance and dedication to learning.`,
      `Speaking of academic background, Utsav is excelling in his B.E. program at ${PERSONAL_INFO.institution}. Specializing in Artificial Intelligence & Data Science, he maintains a strong CGPA of ${PERSONAL_INFO.cgpa}/10, showing his commitment to academic excellence.`,
      `About Utsav's education: He's a dedicated student in the B.E. program at ${PERSONAL_INFO.institution}, focusing on Artificial Intelligence & Data Science. With a ${PERSONAL_INFO.cgpa}/10 CGPA, he consistently demonstrates his academic capabilities and passion for technology.`
    ],
    context: 'college'
  },
  skills: {
    keywords: ['skill', 'know', 'capable', 'ability', 'expertise', 'proficient', 'experience', 'tech', 'technology', 'stack'],
    responses: [
      `Let me outline Utsav's technical skills:

• Programming: Proficient in ${formatSkills('programming', SKILLS.programming, 80)}
• Frameworks: Experienced with ${formatSkills('frameworks', SKILLS.frameworks, 80)}
• Cloud & DevOps: Strong knowledge of ${formatSkills('cloud', SKILLS.cloud, 80)}
• AI & ML: Skilled in ${formatSkills('ai', SKILLS.ai, 80)}
• Web Development: Expertise in ${formatSkills('web', SKILLS.web, 80)}
• Mobile Development: Capable in ${formatSkills('mobile', SKILLS.mobile, 80)}`,
      `Here's a breakdown of Utsav's expertise:

• Core Technologies: ${formatSkills('programming', SKILLS.programming, 85)}
• Development Tools: ${formatSkills('frameworks', SKILLS.frameworks, 85)}
• Data & AI: ${formatSkills('ai', SKILLS.ai, 85)}
• Web & Cloud: ${formatSkills('cloud', SKILLS.cloud, 85)}`,
      `Utsav has a diverse skill set with focus on:

• ${SKILLS.programming.filter(s => s.level >= 80).map(s => s.name).join(', ')} for software development
• ${SKILLS.frameworks.filter(s => s.level >= 80).map(s => s.name).join(', ')} for web applications
• ${SKILLS.ai.filter(s => s.level >= 80).map(s => s.name).join(', ')} for AI/ML projects`
    ]
  },
  projects: {
    keywords: ['project', 'work', 'portfolio', 'build', 'develop', 'create', 'made', 'developed', 'built'],
    responses: [
      (() => {
        const items = PROJECTS.slice(0, 3).map(p => `• ${p.title}\n  ${p.description}`).join('\n\n');
        return `Here are some of Utsav's notable projects:\n\n${items}`;
      })(),
      `Let me highlight Utsav's key projects:

${(() => {
  const items = PROJECTS.slice(0, 2).map((p) => `• ${p.title}: Built with ${p.technologies.join(', ')}\n  ${p.description}`).join('\n\n');
  return items;
})()}`,
      `Utsav has developed several impressive projects, including:

${(() => {
  const p = PROJECTS[0];
  return `• ${p.title}\n  Technologies: ${p.technologies.join(', ')}\n  ${p.description}`;
})()}

Would you like to know more about any specific project?`
    ]
  },
  certifications: {
    keywords: ['certification', 'certificate', 'certifications', 'badges', 'licenses', 'credly', 'udemy', 'course', 'courses'],
    responses: [
      `Here are some of Utsav's certifications:\n\n${formatCertifications(5)}`,
      `Some notable certifications include:\n\n${formatCertifications(3)}\n\nSee more on LinkedIn: <a href="${PERSONAL_INFO.linkedin}" target="_blank" rel="noopener noreferrer">LinkedIn Profile</a>`,
      `Certifications overview:\n\n${formatCertifications(6)}`
    ]
  },
  contact: {
    keywords: ['contact', 'reach', 'email', 'phone', 'message', 'connect', 'get in touch', 'reach out', 'social'],
    responses: [
      `You can reach out to Utsav through:

• Email: ${PERSONAL_INFO.email}
• Phone: ${PERSONAL_INFO.phone}
• LinkedIn: ${PERSONAL_INFO.linkedin}
• WhatsApp: ${PERSONAL_INFO.whatsapp}`,
      `The best ways to contact Utsav:

• Professional inquiries: ${PERSONAL_INFO.email}
• Quick chat: ${PERSONAL_INFO.phone}
• Professional network: Find him on LinkedIn at ${PERSONAL_INFO.linkedin}`,
      `Let me provide you with Utsav's contact information:

• Primary email: ${PERSONAL_INFO.email}
• Phone/WhatsApp: ${PERSONAL_INFO.phone}
• Professional profile: ${PERSONAL_INFO.linkedin}`
    ]
  },
  location: {
    keywords: ['location', 'where', 'based', 'city', 'country', 'live', 'from', 'place', 'area'],
    responses: [
      `Utsav is based in ${PERSONAL_INFO.location}. It's a vibrant tech hub and educational center in India.`,
      `Currently located in ${PERSONAL_INFO.location}, Utsav is pursuing his education while actively participating in the local tech community.`,
      `${PERSONAL_INFO.location} is where Utsav lives and studies. The city offers great opportunities for tech professionals and students alike.`
    ]
  },
  interests: {
    keywords: ['interest', 'hobby', 'hobbies', 'like', 'enjoy', 'passion', 'free time', 'fun'],
    responses: [
      `Beyond technology, Utsav is passionate about:

• Problem Solving: Enjoys participating in coding competitions
• Learning: Constantly exploring new technologies and frameworks
• Innovation: Love creating solutions that make a difference`,
      `Utsav's interests include:

• Technology: Exploring emerging tech trends
• Development: Building innovative applications
• AI/ML: Experimenting with machine learning models
• Continuous Learning: Always staying updated with latest tech`,
      `When not coding, Utsav enjoys:

• Tech Communities: Active participation in developer forums
• Learning: Taking online courses in new technologies
• Problem Solving: Working on challenging coding problems`
    ]
  }
};

interface ConversationContext {
  lastTopic?: string;
  responseIndex: Record<string, number>;
  messageCount: number;
}

const conversationContext: ConversationContext = {
  lastTopic: undefined,
  responseIndex: {},
  messageCount: 0
};

// Initialize Fuse.js for fuzzy matching
const createFuseInstance = (keywords: string[]) => {
  return new Fuse(keywords, {
    threshold: 0.4,
    distance: 100,
    minMatchCharLength: 2
  });
};

// Create fuzzy search instances for each category
const spellCheckers: Record<string, Fuse<string>> = {};
Object.entries(SPELL_CHECK).forEach(([word, variations]) => {
  spellCheckers[word] = createFuseInstance([word, ...variations]);
});

const checkSpelling = (word: string): string => {
  for (const [correctWord, checker] of Object.entries(spellCheckers)) {
    const results = checker.search(word);
    if (results.length > 0) {
      return correctWord;
    }
  }
  return word;
};

const findSmallTalk = (message: string): { type: keyof typeof SMALL_TALK, response: string } | undefined => {
  const lowerMessage = message.toLowerCase();
  
  for (const [type, category] of Object.entries(SMALL_TALK)) {
    if (category.patterns.some((pattern: string) => lowerMessage.includes(pattern))) {
      const randomResponse = category.responses[Math.floor(Math.random() * category.responses.length)];
      return { type: type as keyof typeof SMALL_TALK, response: randomResponse };
    }
  }
  
  return undefined;
};

const findTopic = (message: string): string | undefined => {
  const lowerMessage = message.toLowerCase();
  const words = lowerMessage.split(/\s+/);
  
  // Check each word for potential misspellings and correct them
  const correctedWords = words.map(checkSpelling);
  const correctedMessage = correctedWords.join(' ');

  // Common words to ignore in topic detection
  const stopWords = ['what', 'is', 'his', 'her', 'their', 'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for'];
  
  // First, try to match full phrases that might indicate topics
  const backgroundPhrases = ['background', 'about him', 'about utsav', 'tell me about'];
  if (backgroundPhrases.some(phrase => correctedMessage.includes(phrase))) {
    return 'education'; // Default to education for background questions
  }

  // Advanced topic detection
  let bestMatch: { topic: string; score: number } | undefined;
  
  Object.entries(KNOWLEDGE_BASE).forEach(([topicName, topic]) => {
    let score = 0;
    
    // Check for exact keyword matches
    topic.keywords.forEach(keyword => {
      if (correctedMessage.includes(keyword)) {
        score += 2;
      }
    });
    
    // Check for related word matches
    const meaningfulWords = correctedWords.filter(word => !stopWords.includes(word));
    meaningfulWords.forEach(word => {
      if (topic.keywords.some(keyword => keyword.includes(word) || word.includes(keyword))) {
        score += 1;
      }
    });

    if (score > 0 && (!bestMatch || score > bestMatch.score)) {
      bestMatch = { topic: topicName, score };
    }
  });

  return bestMatch?.topic;
};

// Helper function to format text with proper line breaks
const formatText = (text: string) => text.replace(/\\n/g, '\n');

// Response generator using only local knowledge base and small talk
const generateResponse = (message: string): string => {
  const lowerMessage = message.toLowerCase();
  const topic = findTopic(message);
  if (!topic && message.split(' ').length <= 3) {
    const smallTalk = findSmallTalk(message);
    if (smallTalk) {
      return formatText(smallTalk.response);
    }
  }
  if (!topic) {
    const suggestions = Object.keys(KNOWLEDGE_BASE)
      .map(t => {
        const keywords = KNOWLEDGE_BASE[t].keywords.slice(0, 2);
        const capitalized = t.charAt(0).toUpperCase() + t.slice(1);
        return "• " + capitalized + ": Ask about " + keywords.join(" or ");
      })
      .join("\n");
    return formatText(
      "I'm not sure I understand. Here are some topics I can help with:\n\n" +
      suggestions +
      "\n\nFeel free to contact " + PERSONAL_INFO.name + " directly at " + PERSONAL_INFO.email
    );
  }
  if (!(topic in conversationContext.responseIndex)) {
    conversationContext.responseIndex[topic] = 0;
  }
  if (topic === conversationContext.lastTopic) {
    conversationContext.responseIndex[topic] = 
      (conversationContext.responseIndex[topic] + 1) % KNOWLEDGE_BASE[topic].responses.length;
  }
  let response = KNOWLEDGE_BASE[topic].responses[conversationContext.responseIndex[topic]];
  if (topic === 'contact') {
    response = formatContactInfo();
  }
  conversationContext.lastTopic = topic;
  conversationContext.messageCount++;
  let followUp = '';
  if (conversationContext.messageCount > 1) {
    const relatedTopics = {
      education: ['skills', 'projects'],
      skills: ['projects', 'education'],
      projects: ['skills', 'contact'],
      contact: ['location', 'projects'],
      location: ['education', 'contact']
    };
    const related = relatedTopics[topic as keyof typeof relatedTopics];
    if (related) {
      followUp = "\n\nWould you like to know about my " + related.join(' or ') + " as well?";
    }
  }
  return formatText(response + followUp);
}

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [showTooltip, setShowTooltip] = useState(true);
  const initialGreeting = "Hi! I'm " + PERSONAL_INFO.name + "'s AI assistant. How can I help you today?";
  const [messages, setMessages] = useState<Message[]>([
    {
      type: 'bot',
      content: initialGreeting
    }
  ]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowTooltip(false);
    }, 2000);
    return () => clearTimeout(timer);
  }, []);

  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = () => {
    if (!input.trim()) return;
    setLoading(true);
    const userMsg: Message = { type: 'user', content: input };
    let botReply = '';
    try {
      botReply = generateResponse(input);
    } catch {
      botReply = 'Sorry, something went wrong.';
    }
    setMessages(prev => [...prev, userMsg, { type: 'bot', content: botReply }]);
    setInput('');
    setLoading(false);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleOpenChange = (open: boolean) => {
    console.log('Dialog open state changing to:', open);
    setIsOpen(open);
  };

  return (
    <Dialog.Root open={isOpen} onOpenChange={handleOpenChange}>
      <Dialog.Trigger asChild>
        <TooltipProvider>
          <Tooltip open={showTooltip}>
            <TooltipTrigger asChild>
              <Button
                className="fixed bottom-6 right-6 h-14 w-14 rounded-full shadow-lg z-[9999] bg-blue-500 hover:bg-blue-600"
                size="icon"
                onClick={() => {
                  console.log('Chat button clicked');
                  setIsOpen(true);
                }}
              >
                <MessageCircle className="h-6 w-6 text-white" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="left">
              <p>Need assistance? Click here!</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </Dialog.Trigger>

      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/50 z-[9998]" />
        <Dialog.Content className="fixed bottom-[100px] right-6 w-[380px] max-w-[95vw] rounded-2xl bg-white shadow-2xl z-[9999] border border-gray-200">
          <div className="flex items-center justify-between border-b border-gray-200 p-4 bg-gradient-to-r from-blue-500 to-blue-600 rounded-t-2xl">
            <Dialog.Title className="text-lg font-semibold text-white flex items-center gap-2">
              <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
              Chat with {PERSONAL_INFO.name}'s Assistant
            </Dialog.Title>
            <Dialog.Close asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8 text-white hover:bg-white/20">
                <X className="h-4 w-4" />
              </Button>
            </Dialog.Close>
          </div>

          <div className="h-[400px] overflow-y-auto p-4 space-y-4">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 shadow-sm ${
                    message.type === 'user' 
                      ? 'bg-blue-500 text-white rounded-br-md' 
                      : 'bg-gray-50 text-gray-800 rounded-bl-md border border-gray-200'
                  }`}
                >
                  {message.type === 'bot' ? (
                    <div 
                      className="prose prose-sm max-w-none text-sm leading-relaxed"
                      dangerouslySetInnerHTML={{ 
                        __html: message.content
                          .replace(/\n/g, '<br>')
                          .replace(/•/g, '&#8226;')
                      }}
                      style={{
                        '--tw-prose-body': 'rgb(55 65 81)',
                        '--tw-prose-headings': 'rgb(17 24 39)',
                        '--tw-prose-links': 'rgb(59 130 246)',
                        '--tw-prose-bold': 'rgb(17 24 39)',
                        '--tw-prose-counters': 'rgb(107 114 128)',
                        '--tw-prose-bullets': 'rgb(107 114 128)',
                        '--tw-prose-hr': 'rgb(229 231 235)',
                        '--tw-prose-quotes': 'rgb(17 24 39)',
                        '--tw-prose-quote-borders': 'rgb(229 231 235)',
                        '--tw-prose-captions': 'rgb(107 114 128)',
                        '--tw-prose-code': 'rgb(17 24 39)',
                        '--tw-prose-pre-code': 'rgb(229 231 235)',
                        '--tw-prose-pre-bg': 'rgb(17 24 39)',
                        '--tw-prose-th-borders': 'rgb(209 213 219)',
                        '--tw-prose-td-borders': 'rgb(229 231 235)',
                      } as React.CSSProperties}
                    />
                  ) : (
                    <div className="text-sm font-medium">
                      {message.content}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-gray-50 text-gray-800 rounded-2xl rounded-bl-md px-4 py-3 border border-gray-200">
                  <div className="flex items-center space-x-2">
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    </div>
                    <span className="text-sm text-gray-500">Typing...</span>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="border-t p-4 bg-gray-50">
            <div className="flex gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ask me anything..."
                disabled={loading}
                className="flex-1 rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-50"
              />
              <Button 
                onClick={handleSend} 
                size="icon"
                disabled={loading || !input.trim()}
                className="rounded-xl bg-blue-500 hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </div>
          {/* AI Disclaimer */}
          <div className="text-xs text-gray-500 text-center py-2 border-t bg-gray-50">
            <span>Disclaimer: This assistant is powered by AI and may make mistakes. Please verify important information independently.</span>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}