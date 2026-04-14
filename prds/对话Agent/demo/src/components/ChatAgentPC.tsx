import React, { useState, useRef, useEffect } from 'react';

// --- Mock Data & Types ---
interface TemplateItem {
  icon: string;
  title: string;
  desc?: string;
  prompt: string;
}

interface TemplateCategory {
  category: string;
  items: TemplateItem[];
}

interface Agent {
  id: string;
  name: string;
  avatar: string;
  greeting: string;
  subtitle: string;
  desc?: string;
  templateCategories: TemplateCategory[];
  templates?: string[];
}

interface Thread {
  id: string;
  agentId: string;
  title: string;
  updatedAt: string;
  agentName?: string;
}

interface Message {
  id: string;
  role: 'user' | 'agent';
  type: 'text' | 'image_gen';
  content: string;
  status: 'success' | 'loading' | 'error';
  attachment?: string; // image url or file name
  progress?: number; // image gen progress
}

const MOCK_AGENTS: Agent[] = [
  {
    id: 'a1',
    name: '智能图片处理',
    avatar: '🎨',
    greeting: '晚上好，我是彬匠 AI 小助手～',
    subtitle: '选择下方任意场景模板，或直接发挥你的创意。',
    templateCategories: [
      {
        category: '图片优化',
        items: [
          { icon: '🪄', title: '换背景', desc: '一键更换主体的背景', prompt: '帮我把这张图片换成户外草地背景，光线明亮一些。' },
          { icon: '🎨', title: '换风格', desc: '转换图片艺术风格', prompt: '将图片转换为赛博朋克风格。' },
          { icon: '🖼️', title: '生成场景图', desc: '自动生成背景素材', prompt: '请将主体抠图，放到一张木质办公桌上，配一杯咖啡。' },
          { icon: '✨', title: '移除元素', desc: '移除图片中指定元素', prompt: '帮我移除图片背景里的杂物。' },
          { icon: '🎭', title: '添加模特', desc: '给产品添加真人模特', prompt: '为这个商品添加一个气质相符的外籍女模特。' },
          { icon: '💡', title: '草图生成渲染图', desc: '草图秒变精美渲染图', prompt: '根据我上传的草图，生成一张带有高光阴影的3D工业渲染图。' }
        ]
      }
    ]
  },
  {
    id: 'a2',
    name: '智能文案设计',
    avatar: '✍️',
    greeting: '你好，我是你的专属文案优化师～',
    subtitle: '点击下方模板快速生成带货文案，或直接告诉我你的需求。',
    templateCategories: [
      {
        category: '爆款文案',
        items: [
          { icon: '📕', title: '小红书种草', desc: '网感好，带emoji', prompt: '写一段适合小红书风格的种草文案，带上emoji，字数200字左右。' },
          { icon: '🔥', title: '直播口播', desc: '促单感强，通俗易懂', prompt: '帮我写一段直播带货的口播稿，要突出价格优势和限时限量。' },
          { icon: '🛒', title: '电商详情页', desc: '提炼卖点，专业客观', prompt: '请帮我把这段商品介绍润色得更有吸引力，突出它的轻薄透气特点。' }
        ]
      }
    ]
  },
  {
    id: 'a3',
    name: '自定义对话',
    avatar: '🤖',
    desc: '你的全能 AI 助理，解答各类问题',
    greeting: '你好呀，我是彬匠自定义 AI 小助手～',
    subtitle: '你可以问我任何问题，或者直接输入你想了解的内容。',
    templateCategories: [
      {
        category: '创意与办公',
        items: [
          { icon: '📊', title: '数据分析分析', desc: '上传报表获得见解', prompt: '帮我分析这份最近的商品销售报表，指出核心增长点。' },
          { icon: '📧', title: '商务邮件润色', desc: '提升职场沟通效率', prompt: '帮我把这封催促供应商发货的邮件写得更委婉专业一些。' },
          { icon: '翻译', title: '出海多语种', desc: '多国语言地道翻译', prompt: '请帮我将以下产品介绍翻译成地道的留学生英语。' }
        ]
      }
    ],
    templates: [
      '帮我总结一下今天电商行业的新闻。',
      '写一段关于人工智能未来的简短演讲稿。'
    ]
  },
];

const MOCK_THREADS: Thread[] = [
  { id: 't1', agentId: 'a1', title: '给生成一张适用于电商广告的...', updatedAt: '7天外', agentName: '美图' },
  { id: 't2', agentId: 'a2', title: '订单的收货地址需要去掉+86', updatedAt: '7天外', agentName: '客服' },
  { id: 't3', agentId: 'a2', title: '哪些商品上架时间较久但销售...', updatedAt: '7天外', agentName: '数据' },
];

export default function ChatAgentPC() {
  const [activeAgent, setActiveAgent] = useState<Agent>(MOCK_AGENTS[0]);
  const [activeThreadId, setActiveThreadId] = useState<string>('new');
  const [messages, setMessages] = useState<Message[]>([]); // Empty means "Landing Page" view

  const [inputText, setInputText] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [attachment, setAttachment] = useState<string | null>(null);
  const [attachmentBase64, setAttachmentBase64] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Create new thread for agent
  const handleAgentSelect = (agent: Agent) => {
    setActiveAgent(agent);
    setActiveThreadId('new_' + Date.now());
    setMessages([]); // Clear to show landing
    setAttachment(null);
    setAttachmentBase64(null);
    setInputText('');
  };

  // Switch to existing historical thread
  const handleThreadSelect = (thread: Thread) => {
    setActiveThreadId(thread.id);
    const agent = MOCK_AGENTS.find(a => a.id === thread.agentId);
    if (agent) setActiveAgent(agent);

    // Mock loading history
    setMessages([
      { id: Date.now().toString(), role: 'user', type: 'text', content: '之前我让你处理过这个需求', status: 'success' },
      { id: (Date.now() + 1).toString(), role: 'agent', type: 'text', content: `[拉取历史记录] 已恢复会话: ${thread.title}`, status: 'success' }
    ]);
    setAttachment(null);
    setAttachmentBase64(null);
  };

  // File Upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setIsUploading(true);

      const reader = new FileReader();
      reader.onload = (event) => {
        setAttachmentBase64(event.target?.result as string);
        setAttachment(URL.createObjectURL(file));
        setIsUploading(false);
      };
      reader.readAsDataURL(file);
    }
  };

  // Handle Send 
  const handleSend = async () => {
    if (!inputText.trim() && !attachment) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      type: 'text',
      content: inputText,
      attachment: attachment || undefined,
      status: 'success'
    };

    const loadingMsgId = (Date.now() + 1).toString();
    const loadingMsg: Message = {
      id: loadingMsgId,
      role: 'agent',
      type: activeAgent.id === 'a1' ? 'image_gen' : 'text',
      content: '',
      status: 'loading',
      progress: 0
    };

    setMessages(prev => [...prev, userMsg, loadingMsg]);

    // Save current values for API call
    const promptToSend = inputText;
    const urlsToSend = attachmentBase64 ? [attachmentBase64] : [];

    setInputText('');
    setAttachment(null);
    setAttachmentBase64(null);

    if (activeAgent.id === 'a1') {
      try {
        const apiKey = import.meta.env.VITE_GRSAI_API_KEY;
        const submitResponse = await fetch('/v1/draw/nano-banana', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': apiKey ? `Bearer ${apiKey}` : ''
          },
          body: JSON.stringify({
            model: 'nano-banana-fast',
            prompt: promptToSend,
            urls: urlsToSend.length > 0 ? urlsToSend : undefined,
            webHook: '-1',
            shutProgress: false
          })
        });

        const submitData = await submitResponse.json();
        if (submitData.code !== 0) {
          throw new Error(submitData.msg || '提交任务失败');
        }

        const taskId = submitData.data.id;

        // Poll for result
        const pollInterval = setInterval(async () => {
          try {
            const resultResponse = await fetch('/v1/draw/result', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': apiKey ? `Bearer ${apiKey}` : ''
              },
              body: JSON.stringify({ id: taskId })
            });
            const resultData = await resultResponse.json();

            if (resultData.code === 0) {
              const { status, progress, results, error, failure_reason } = resultData.data;

              setMessages(prev => prev.map(m => {
                if (m.id === loadingMsgId) {
                  if (status === 'succeeded') {
                    clearInterval(pollInterval);
                    return {
                      ...m,
                      status: 'success',
                      content: results?.[0]?.url || ''
                    };
                  } else if (status === 'failed') {
                    clearInterval(pollInterval);
                    return {
                      ...m,
                      status: 'error',
                      content: failure_reason || error || '生成失败'
                    };
                  } else {
                    return {
                      ...m,
                      progress: progress || 0
                    };
                  }
                }
                return m;
              }));
            }
          } catch (e) {
            console.error('Polling error', e);
          }
        }, 2000);

      } catch (err: any) {
        setMessages(prev => prev.map(m => m.id === loadingMsgId ? { ...m, status: 'error', content: err.message } : m));
      }
    } else {
      // Mock Process for other agents
      setTimeout(() => {
        setMessages(prev => prev.map(m => {
          if (m.id === loadingMsgId) {
            return {
              ...m,
              status: 'success',
              content: '🌟 **全新升级商品文案** 🌟\n\n这款商品采用顶尖材质，为您带来前所未有的质感体验...'
            };
          }
          return m;
        }));
      }, 2500);
    }
  };

  const isGenerating = messages.some(m => m.status === 'loading');

  return (
    <div className="flex h-screen bg-[#eef4ff] text-gray-800 font-sans">

      {/* LEFT PANEL: Sidebar */}
      <div className="w-[260px] bg-[#f8fafc] border-r border-[#e5e7eb] flex flex-col shadow-[2px_0_8px_rgba(0,0,0,0.02)] z-10 flex-shrink-0">

        {/* App Logo */}
        <div className="p-5 font-bold text-lg text-gray-800 flex items-center gap-2">
          彬匠 AI
        </div>

        {/* Global Agent Navigation */}
        <div className="px-3 pb-4">
          <div className="space-y-1">
            {MOCK_AGENTS.map(agent => (
              <button
                key={agent.id}
                onClick={() => handleAgentSelect(agent)}
                className={`w-full flex items-center gap-3 p-2.5 rounded-lg transition-colors text-sm font-medium ${activeAgent.id === agent.id ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-600 hover:bg-gray-100'}`}
              >
                <span className="text-lg">{agent.avatar}</span>
                {agent.name}
              </button>
            ))}
          </div>
        </div>

        {/* Global Thread History */}
        <div className="flex-1 overflow-y-auto px-3 border-t border-gray-100 pt-4 scrollbar-hide">
          <div className="flex justify-between items-center mb-3 px-1">
            <h2 className="text-xs font-semibold text-gray-500">最近对话</h2>
            <button className="text-gray-400 hover:text-gray-600">
              <svg stroke="currentColor" fill="none" viewBox="0 0 24 24" className="w-4 h-4"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"></path></svg>
            </button>
          </div>
          <div className="text-[11px] text-gray-400 font-medium px-1 mb-2">7天外</div>

          <div className="space-y-1">
            {MOCK_THREADS.map(thread => (
              <button
                key={thread.id}
                onClick={() => handleThreadSelect(thread)}
                className={`w-full text-left py-2 px-2.5 rounded-md flex items-center justify-between group transition-colors ${activeThreadId === thread.id ? 'bg-blue-50/50' : 'hover:bg-gray-100'}`}
              >
                <span className={`text-xs truncate max-w-[130px] ${activeThreadId === thread.id ? 'text-blue-700 font-medium' : 'text-gray-600 group-hover:text-gray-800'}`}>
                  {thread.title}
                </span>
                <span className="bg-gray-200 text-gray-500 text-[10px] px-1.5 py-0.5 rounded-sm">
                  {thread.agentName || '通用'}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Bottom AI Points */}
        <div className="p-4 border-t border-gray-100 text-xs font-medium text-gray-600 flex items-center gap-1.5">
          <span className="text-orange-400">🟡</span> AI 金币： <span className="text-gray-900 font-bold">664</span>
        </div>
      </div>

      {/* RIGHT PANEL: Main Chat View */}
      <div className="flex-1 flex flex-col relative w-full h-full">

        {/* Chat / Landing Scroll Area */}
        <div className="flex-1 overflow-y-auto px-6 pt-10 pb-[160px] flex flex-col items-center">

          <div className="w-full max-w-4xl">
            {messages.length === 0 ? (
              // --- LANDING PAGE (Templates) ---
              <div className="w-full animation-fade-in flex flex-col items-center pt-8">
                {/* Greeting Header */}
                <div className="flex items-center gap-4 mb-8 self-start ml-2">
                  <div className="w-14 h-14 bg-orange-100 rounded-full flex items-center justify-center text-3xl shadow-sm border border-orange-200">
                    {activeAgent.avatar}
                  </div>
                  <div>
                    <h1 className="text-xl text-gray-800 font-medium mb-1 tracking-tight">
                      <span className="font-bold text-blue-600">{activeAgent.greeting.split('，')[0]}</span>，{activeAgent.greeting.split('，')[1]}
                    </h1>
                    <p className="text-sm text-gray-500">{activeAgent.subtitle} <a href="#" className="text-blue-500 hover:underline">教程说明👆</a></p>
                  </div>
                </div>

                {/* Templates Grid Categories */}
                <div className="w-full flex flex-col gap-6">
                  {activeAgent.templateCategories.map((cat, i) => (
                    <div key={i} className="bg-[#f0f5ff]/60 rounded-2xl p-5 border border-white shadow-[0_2px_10px_rgba(0,0,0,0.02)]">
                      <h3 className="text-sm font-bold text-gray-800 mb-4 ml-1">{cat.category}</h3>
                      <div className="grid grid-cols-4 gap-4">
                        {cat.items.map((item, j) => (
                          <button
                            key={j}
                            onClick={() => setInputText(item.prompt)}
                            className="bg-white rounded-xl p-4 text-left border border-transparent shadow-[0_2px_8px_rgba(0,0,0,0.04)] hover:shadow-md hover:-translate-y-0.5 transition-all text-blue-900 focus:ring-2 focus:ring-blue-400 group relative"
                          >
                            <div className="text-xl mb-2">{item.icon}</div>
                            <h4 className="text-sm font-semibold mb-1 group-hover:text-blue-600 transition-colors">{item.title}</h4>
                            <p className="text-xs text-gray-500 leading-snug">{item.desc}</p>
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              // --- CHAT MESSAGES ---
              <div className="w-full space-y-6">
                {messages.map(msg => (
                  <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>

                    {msg.role === 'agent' && (
                      <div className="w-9 h-9 bg-orange-100 shadow-sm rounded-full flex items-center justify-center text-lg mr-3 mt-1 flex-shrink-0 border border-orange-200">
                        {activeAgent.avatar}
                      </div>
                    )}

                    <div className={`max-w-[75%] rounded-[20px] p-4 ${msg.role === 'user' ? 'bg-blue-600 text-white rounded-tr-sm shadow-md' : 'bg-white text-gray-800 rounded-tl-sm shadow-[0_2px_10px_rgba(0,0,0,0.04)] border border-gray-100'}`}>
                      {msg.attachment && msg.role === 'user' && (
                        <div className="mb-3">
                          <img src={msg.attachment} alt="upload" className="w-40 h-40 object-cover rounded-xl border border-blue-400/30" />
                        </div>
                      )}

                      {msg.status === 'loading' ? (
                        <div className="flex items-center gap-2 text-gray-400 py-1">
                          <span className="w-2 h-2 rounded-full bg-blue-300 animate-bounce"></span>
                          <span className="w-2 h-2 rounded-full bg-blue-400 animate-bounce" style={{ animationDelay: '0.1s' }}></span>
                          <span className="w-2 h-2 rounded-full bg-blue-500 animate-bounce" style={{ animationDelay: '0.2s' }}></span>
                          {msg.type === 'image_gen' && <span className="text-xs ml-2">生成中... {msg.progress || 0}%</span>}
                        </div>
                      ) : msg.status === 'error' ? (
                        <div className="text-[15px] leading-relaxed whitespace-pre-wrap text-red-500">
                          {msg.content}
                        </div>
                      ) : (
                        <div className="text-[15px] leading-relaxed whitespace-pre-wrap">
                          {msg.type === 'image_gen' && msg.role === 'agent' ? (
                            <div className="flex flex-col gap-2">
                              <img src={msg.content} alt="generated" className="rounded-xl w-64 shadow-sm border border-gray-100 hover:shadow-md transition-shadow cursor-pointer" />
                            </div>
                          ) : (
                            msg.content
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} className="h-4" />
              </div>
            )}
          </div>
        </div>

        {/* INPUT AREA (Floating Bottom Sticky) */}
        <div className="absolute bottom-6 left-0 right-0 px-6 flex justify-center pointer-events-none">
          <div className="w-full max-w-4xl flex flex-col items-center pointer-events-auto">

            {/* Input Container Box */}
            <div className="w-full bg-white rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.06)] border border-gray-200/60 p-1 relative flex flex-col transition-all focus-within:ring-4 focus-within:ring-blue-100 focus-within:border-blue-300">

              {/* Preview Thumbnail Above text */}
              {attachment && (
                <div className="px-3 pt-3 pb-1">
                  <div className="relative inline-block group">
                    <img src={attachment} alt="preview" className="w-14 h-14 object-cover rounded-lg border border-gray-200 shadow-sm" />
                    <button
                      onClick={() => { setAttachment(null); setAttachmentBase64(null); }}
                      className="absolute -top-2 -right-2 bg-gray-800 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                    >×</button>
                  </div>
                </div>
              )}

              {/* Textarea */}
              <textarea
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                disabled={isGenerating}
                placeholder={isGenerating ? "正在处理中..." : "上传商品图片，并输入修改提示词"}
                className="w-full bg-transparent border-none outline-none resize-none px-4 pt-4 pb-2 text-[15px] text-gray-800 placeholder-gray-400 max-h-40 min-h-[64px]"
                rows={2}
              />

              {/* Bottom Toolbar inside input block */}
              <div className="flex items-center justify-between px-3 pb-3 pt-1">
                {/* Left Tools */}
                <div className="flex items-center gap-2">
                  {/* Model Selector */}
                  <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-blue-100 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 cursor-pointer transition-colors">
                    <span className="text-blue-500">✨</span>
                    {activeAgent.id === 'a1' ? 'Nano Banana' : activeAgent.id === 'a2' ? 'GeminiPro3.1' : 'GPT-4o'}
                    <span className="text-[10px] ml-1 text-blue-400">▼</span>
                  </div>

                  <label className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-gray-200 text-xs font-medium text-gray-600 hover:bg-gray-50 cursor-pointer transition-colors ${isGenerating || isUploading ? 'opacity-50 pointer-events-none' : ''}`}>
                    <span className="text-gray-400 text-lg">+</span> 添加图片
                    <input type="file" className="hidden" accept="image/*" onChange={handleFileUpload} />
                  </label>

                  {activeAgent.id === 'a1' && (
                    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-gray-200 text-xs font-medium text-gray-600 hover:bg-gray-50 cursor-pointer transition-colors">
                      <span className="text-gray-400">🖼️</span> 比例 1:1 <span className="text-[10px] ml-1">▼</span>
                    </div>
                  )}
                </div>

                {/* Right Send Button */}
                <button
                  onClick={handleSend}
                  disabled={(!inputText.trim() && !attachment) || isGenerating}
                  className="w-9 h-9 rounded-full bg-[#588ff2] text-white flex items-center justify-center hover:bg-blue-600 disabled:bg-gray-200 disabled:text-gray-400 transition-colors shadow-sm"
                >
                  <svg className="w-4 h-4 translate-x-[-1px] translate-y-[1px]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
                </button>
              </div>
            </div>

            {/* Footer Legal text */}
            <div className="text-[11px] text-gray-400 mt-3 text-center">
              内容由AI生成，仅供参考
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}
