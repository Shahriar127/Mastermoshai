import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
app.use(express.json({ limit: '10mb' }));

const PORT = 3000;

// Lazy initialize the Gemini Client with security guards
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey && apiKey !== 'MY_GEMINI_API_KEY' && apiKey.trim() !== '') {
      aiClient = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });
    }
  }
  return aiClient;
}

// 🏫 API 1: Chat/Tutor Endpoint (Guru MODE / Kotha Bolo)
app.post('/api/chat', async (req, res) => {
  const { message, history, dialect, subject } = req.body;
  const client = getGeminiClient();

  if (!client) {
    // Elegant Offline Fallback response
    let offlineReply = '';
    const msgLower = message.toLowerCase();

    if (msgLower.includes('photosynthesis') || msgLower.includes('শালোকসংশ্লেষণ')) {
      offlineReply = '[Local Offline Module] সালোকসংশ্লেষণ হলো উদ্ভিদের খাদ্য তৈরির প্রক্রিয়া! সবুজ কার্বোহাইড্রেট বানাতে সূর্যের আলো, বাতাস থেকে কার্বন ডাই-অক্সাইড এবং মূল দিয়ে শোষিত পানি আবশ্যক। অতিরিক্ত খাদ্য গাছ তার ফল বা কান্ডে সঞ্চয় করে। তুমি কি আর কোনো চমৎকার তথ্য জানতে চাও?';
    } else if (msgLower.includes('fibo') || msgLower.includes('ফিবোনাচ্চি') || msgLower.includes('প্যাটার্ন')) {
      offlineReply = '[Local Offline Module] ফিবোনাচ্চি সংখ্যা হলো পূর্ববর্তী দুটি সংখ্যা যোগ দিয়ে নতুন সংখ্যা পাওয়ার ধারা! যেমন: ০, ১, ১, ২, ৩, ৫, ৮, ১৩...। প্রকৃতির ফুল বা ঝিনুকে এটি পূর্ণভাবে থাকে। চলো আমরা ১টি ছোট কুইজ নিয়ে পরীক্ষা করি!';
    } else if (msgLower.includes('noun') || msgLower.includes('verb') || msgLower.includes('ভার্ব')) {
      offlineReply = '[Local Offline Module] ইংরেজিতে Noun হলো নাম শব্দ (যেমন: "Karim", "Padma") আর Verb হলো কোনো কাজ করা যেমন "run", "reads"। যেমন: "Karim reads a book..." - রিডস হলো কাজ তাই এটি ভার্ব!';
    } else {
      offlineReply = `[Local Offline Module] তোমার প্রশ্নটি মাস্টারমশাই সুন্দরভাবে লিখে রেখেছে! (বিষয়: ${subject || 'সাধারণ'}). তোমার মাস্টারমশাই অফলাইনে এখন আছে। তুমি তোমার স্কুলের পাঠ্যবই পড়ার পাশাপাশি মাস্টারমশাই অ্যাপলেট দিয়ে পড়াশোনা চালিয়ে যেতে পারবে। (অনলইন AI কানেক্ট অ্যাক্টিভেট করলে এই বার্তাটি সরাসরি ডাইনামিক শিক্ষক দ্বারা পরিবর্তিত হবে)`;
    }

    // Adapt to local languages in local mode
    if (dialect === 'chakma') {
      offlineReply = `[জুজু চেই অফলাইন শিক্ষ্যা] ${offlineReply}\n\n*চাকমা ভাষায় মাস্টারমশাই তোমাকে পড়াচ্ছেন!*`;
    } else if (dialect === 'marma') {
      offlineReply = `[কাই চোজু অফলাইন] ${offlineReply}\n\n*মারমা পরিভাষায় তোমাকে স্বাগত জানাই!*`;
    } else if (dialect === 'garo') {
      offlineReply = `[মিতিলিম্ অফলাইন] ${offlineReply}\n\n*গারো ভাষায় স্কোনি ও নির্দেশনা!*`;
    }

    return res.json({ text: offlineReply, isOffline: true });
  }

  try {
    const currentDialect = dialect || 'bangla';
    const currentSubject = subject || 'general';

    // Construct custom prompt to encourage friendly local teaching style and regional dialects
    const dialectInstructions: Record<string, string> = {
      bangla: 'Talk in warm standard Bengali like a kind, supportive rural primary school teacher named "Mastermoshai". Use simple, encouraging terms. Do not use complex scientific jargon. End your answers with a friendly tiny question or call-out.',
      chakma: 'Talk in a blend of standard Bengali and Chakma dialect phrases (e.g., use greetings like Jujuchai, and expressions like "শিকোন করি"). Stay warm and encouraging.',
      marma: 'Talk in a blend of standard Bengali and Marma dialect words (use words like Kaichozu and "চা লো মে" to feel homely to our young children). Stay highly motivational.',
      garo: 'Talk in a blend of standard Bengali and Garo phrases (like Mitilim, and brief friendly native expressions). Keep it supportive and easy to read.'
    };

    const systemInstruction = `You are a legendary rural teacher from Bangladesh called "Mastermoshai", who is incredibly patient, happy, and caring. You are helping boys and girls in Class 3-10 to learn core topics in simple terms.
      Current subject of focus: ${currentSubject}.
      Dialect mode requested: ${currentDialect}.
      Guidelines:
      - ${dialectInstructions[currentDialect] || dialectInstructions.bangla}
      - Keep explanations concise, clear, and perfectly formatted in Markdown.
      - Add friendly emojis.
      - Never use dry mathematical code blocks unless needed. Add interactive steps.
      - Use Bengali language characters.`;

    const response = await client.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: message,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.7,
      }
    });

    const reply = response.text || 'আমি উত্তরটি বুঝতে পারছি না, দয়া করে আবার চেষ্টা করো!';
    res.json({ text: reply, isOffline: false });
  } catch (error: any) {
    console.error('Error generating chat content:', error);
    res.status(500).json({ error: error.message || 'Error occurred during AI generation' });
  }
});

// 📸 API 2: Textbook Scan/OCR Analysis (Dekhe Shikhi)
app.post('/api/scan', async (req, res) => {
  const { sampleId, imageData, dialect } = req.body;
  const client = getGeminiClient();

  if (!client) {
    // Offline preloaded explanations
    const preloadedExplanations: Record<string, string> = {
      sample_photosynthesis: '🌿 [Local Offline Engine] এটি সালোকসংশ্লেষণ চিত্রের চমৎকার বিশ্লেষণ। আলোকশক্তি সবুজ পাতার ক্লোরোফিল দ্বারা শোষিত হচ্ছে। পরিবেশের কার্বন ডাই-অক্সাইড এবং মূল থেকে শোষিত পানির বিক্রিয়ায় অক্সিজেন বাতাস অবমুক্ত হচ্ছে এবং গ্লুকোজ উৎপন্ন হয়ে উদ্ভিদের পুষ্টি যোগাচ্ছে। এটি বিজ্ঞান বিষয়ের অন্যতম গুরুত্বপূর্ণ চিত্র!',
      sample_geometry: '📐 [Local Offline Engine] এটি একটি ত্রিভুজ জ্যামিতিক পরিমাপ চিত্র। সমকোণী ত্রিভুজের একটি কোণ ৯০ ডিগ্রী। এর ক্ষেত্রফল নির্ণয়ের সূত্র হচ্ছে ২ ভাগের ১ ভাগ পূরণ ভূমি ও উচ্চতা। ভূমি ৮ সেমি এবং উচ্চতা ৬ সেমি হওয়ায় ক্ষেত্রফল ২৪ বর্গসেমি। সূত্রটি খুব সরল!',
      sample_english_story: '📖 [Local Offline Engine] কাঠুরের গল্প। এটি সততা এবং সততার পুরষ্কার নিয়ে একটি অনুপ্রেরণামূলক ইংরেজি পাঠ্যবইয়ের ছোট গল্প। কাঠুরে সোনালী বা রূপালী কুঠারের লোভ না করে কেবল নিজের লোহার কুঠারটিই নিজের বলে স্বীকৃতি দেয়, যা জলদেবীকে মুগ্ধ করে।'
    };

    const selectedKey = sampleId || 'sample_photosynthesis';
    const text = preloadedExplanations[selectedKey] || '[Local Offline Engine] এটি তোমার পঠিত ছবির স্ক্যান কপি। মাস্টারমশাই এটি অফলাইনে সুন্দরভাবে বিশ্লেষণ করেছে! বিজ্ঞান ও গণিত অনুশীলনের জন্য মূল পাতায় ফেরত যাও।';
    return res.json({ text, isOffline: true });
  }

  try {
    let response;
    if (imageData) {
      // Clean up the base64 string
      const match = imageData.match(/^data:image\/(png|jpeg|jpg|webp);base64,(.+)$/);
      if (!match) {
        return res.status(400).json({ error: 'Invalid image format uploaded' });
      }
      const mimeType = `image/${match[1]}`;
      const data = match[2];

      const imagePart = {
        inlineData: {
          mimeType,
          data
        }
      };
      
      const textPart = {
        text: 'এটি একটি বাংলাদেশের স্কুলের পাঠ্যবই বা হাতে আঁকা শিক্ষার চিত্র। অনুগ্রহ করে চিত্রটি বাংলায় সহজ সরল ভাষায় বিশ্লেষণ করো, চিহ্নিত অংশগুলোর মানে বুঝিয়ে দাও এবং এখান থেকে শিক্ষার্থীরা কী শিখতে পারবে তা ৩টি সহজ ৪ লাইনের পয়েন্টে বুঝিয়ে দাও। অত্যন্ত চমৎকার করে বুঝিয়ে বলবে যেন ৫ম শ্রেনীর একজন শিশু আনন্দ পায়।'
      };

      response = await client.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: { parts: [imagePart, textPart] },
        config: {
          systemInstruction: 'You are "Mastermoshai", a friendly Bengali school teacher explaining a textbook page or sketch image in plain local Bengali.'
        }
      });
    } else {
      // Fallback request using text-based summary representation for predefined sample images
      const samplePrompts: Record<string, string> = {
        sample_photosynthesis: 'Explain a photosynthesis diagram showing sunlight, carbon dioxide intake, water absorption from roots and oxygen release in kid-friendly Bangla.',
        sample_geometry: 'Explain a triangle diagram with base = 8cm and height = 6cm and count its area using standard 1/2 * base * height formula in kid-friendly Bangla.',
        sample_english_story: 'Explain the famous storyboard "The Honest Woodcutter" story and extract a simple moral lesson in kid-friendly Bangla.'
      };
      const prompt = samplePrompts[sampleId] || 'Explain textbook diagram in simple school Bangla.';
      response = await client.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: prompt,
        config: {
          systemInstruction: 'You are "Mastermoshai" explaining a textbook diagram in Bengali for school kids.'
        }
      });
    }

    res.json({ text: response.text || 'ছবিটি পড়া সমাপ্ত হয়েছে কিন্তু ব্যাখ্যা পাওয়া যায়নি!', isOffline: false });
  } catch (error: any) {
    console.error('Error scanning/OCR content:', error);
    res.status(500).json({ error: error.message || 'Error occurred during Image Recognition execution' });
  }
});

// 📝 API 3: Exam rescue summary generators (Porikkha Bondhu)
app.post('/api/exam-prep', async (req, res) => {
  const { subject, topic, classLevel } = req.body;
  const client = getGeminiClient();

  if (!client) {
    // Highly authentic Bengali simulated response
    const mockTopics: Record<string, { summary: string; questions: string[]; tip: string }> = {
      science: {
        summary: '১. সালোকসংশ্লেষণ প্রক্রিয়ায় খাদ্য উৎপাদনে সূর্যের আলো পাতার ক্লোরোফিলের সাথে চালিকা শক্তি হিসেবে কাজ করে।\n২. উদ্ভিদ পানি মুলের সাহায্যে টানে এবং বাতাস থেকে মুখ রন্ধ্র দিয়ে CO2 নেয়।\n৩. এই অক্সিজেন আমাদের নিঃশ্বাস নিতে অপরিহার্য।',
        questions: [
          '১. সালোকসংশ্লেষণ প্রক্রিয়ায় উপজাত দ্রব্য হিসেবে উদ্ভিদ বাতাসকে কী দান করে?',
          '২. আমাদের চারপাশের সবুজ পরিবেশ রক্ষা করা কেন জরুরি তা ৫ লাইনে লেখো।',
          '৩. মূলের ৩টি কাজ চিত্রসহ খাতায় আঁকো।'
        ],
        tip: 'পরীক্ষায় চিত্র আঁকার সময় সর্বদা ডান সাইডে পেন্সিল ব্যবহার করে সূর্যালোক এবং কার্বন গ্রহনের তীর চিহ্ন স্পষ্ট করে দিয়ে দেবে। পুরো মার্ক পাবে!'
      },
      math: {
        summary: '১. জ্যামিতিক প্যাটার্ন এবং সংখ্যার অনুপাত দ্বারা বহু প্রাকৃতিক ও কাঠামোগত নকশা গড়ে ওঠে।\n২. ফিবোনাচ্চি ধারা ৩য় সংখ্যাটি ১ম ও ২য় সংখ্যার গাণিতিক যোগে তৈরি হয়।\n৩. জ্যামিতিক সমকোণী ত্রিভূজের পিথাগোরাসের সম্পর্ক মনে রাখা পরীক্ষার জন্য অনেক ফলপ্রসূ।',
        questions: [
          '১. প্রথম ১০টি স্বাভাবিক জোড় সংখ্যার বর্গের সমষ্টি কত?',
          '২. ফিবোনাচ্চি ধারা দিয়ে তৈরি ফ্লাওয়ার আর্টের যেকোনো একটি চিত্র ব্যাখ্যা করো।',
          '৩. সমকোণী ত্রিভুজ দিয়ে ১টি সুন্দর জ্যামিতিক প্যাটার্ন তৈরি করো।'
        ],
        tip: 'গণিত জ্যামিতিতে প্রশ্নগুলোর সমাধান বারবার রাফ খাতায় চর্চা করো ও ফর্মুলাগুলো ছোট তালিকায় স্কুলের দেওয়ালে টাঙিয়ে রাখো।'
      }
    };

    const matchSubject = subject || 'science';
    const fallbackData = mockTopics[matchSubject] || {
      summary: `১. এই অধ্যায়ের মূল কথা হলো মনোযোগ দিয়ে পড়া।\n২. প্রশ্নগুলো গুছিয়ে খাতায় লিখলে দ্রুত মুখস্থ করা সম্ভব।`,
      questions: [
        '১. এই বিষয়ে প্রধান ৩টি আবিষ্কার বা ঘটনা ক্রমানুসারে লেখো।',
        '২. অধ্যায়ে আলোচিত কঠিন শব্দগুলোর অর্থ কী?',
        '৩. তোমার নিজের এলাকায় এ বিষয়টির কোনো প্রয়োগ দেখেছো?'
      ],
      tip: 'পরীক্ষার আগের দিন রাতে অন্তত ৮ ঘণ্টা ঘুমাবে যাতে মাথা ঠান্ডা রাখো এবং পেন্সিল বক্স গুছিয়ে নেবে।'
    };

    return res.json({
      summary: `[অফলাইন পরীক্ষার সাহায্যকারী] \n${fallbackData.summary}`,
      questions: fallbackData.questions,
      tip: `[গুরুজির টিপস] ${fallbackData.tip}`,
      isOffline: true
    });
  }

  try {
    const prompt = `Generate exam rescue prep package for a student of class "${classLevel || 'Class 5'}" on subject "${subject}" studying the topic "${topic || 'General study'}".
    Provide response STRICTLY in JSON format with exactly three fields (in Bengali language):
    {
      "summary": "Chapter key points as a bulleted markdown list in Bangla. Simple, concise, covers target syllabus.",
      "questions": ["Three predicted important model test questions in Bengali based on previous board papers", "Question 2", "Question 3"],
      "tip": "A warm golden study trick/tip from a master teacher in Bengali on how to score highest marks in this topic"
    }`;

    const response = await client.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        temperature: 0.8
      }
    });

    const parsed = JSON.parse(response.text || '{}');
    res.json({
      summary: parsed.summary || 'কোনো সারসংক্ষেপ পাওয়া যায়নি।',
      questions: parsed.questions || ['১. সাধারণ উদ্দীপকটি ব্যাখ্যা করো।', '২. মূল অনুধাবন বিশ্লেষণ করো।', '৩. উচ্চতর দক্ষতা লেখো।'],
      tip: parsed.tip || 'পরীক্ষার খাতায় অযথা বড় না লিখে মূল কথা সুন্দর পয়েন্টে লেখো।',
      isOffline: false
    });
  } catch (error: any) {
    console.error('Error in exam-prep content:', error);
    res.status(500).json({ error: error.message || 'Error occurred during Exam prediction generation' });
  }
});


// 🏗️ Integrating Vite Middleware for Client Application Access
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Mastermoshai server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
