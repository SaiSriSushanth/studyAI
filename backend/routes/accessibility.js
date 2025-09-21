const express = require('express');
const OpenAI = require('openai');
const router = express.Router();

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

// Text-to-Speech endpoint (using browser's built-in TTS for now)
router.post('/text-to-speech', async (req, res) => {
  try {
    const { text, voice = 'default', speed = 1.0, language = 'en-US' } = req.body;
    
    if (!text || text.trim().length === 0) {
      return res.status(400).json({ error: 'Text is required for text-to-speech conversion' });
    }

    // For now, we'll return configuration for client-side TTS
    // In production, you might want to integrate with services like AWS Polly, Google TTS, etc.
    res.json({
      success: true,
      message: 'TTS configuration ready',
      config: {
        text: text,
        voice: voice,
        speed: speed,
        language: language,
        chunks: text.length > 200 ? text.match(/.{1,200}(\s|$)/g) : [text]
      },
      instructions: 'Use browser Speech Synthesis API with provided configuration'
    });

  } catch (error) {
    console.error('TTS error:', error);
    res.status(500).json({
      error: 'Text-to-speech processing failed',
      message: error.message
    });
  }
});

// Language translation endpoint
router.post('/translate', async (req, res) => {
  try {
    const { text, targetLanguage, sourceLanguage = 'auto' } = req.body;
    
    if (!text || text.trim().length === 0) {
      return res.status(400).json({ error: 'Text is required for translation' });
    }

    if (!targetLanguage) {
      return res.status(400).json({ error: 'Target language is required' });
    }

    const translationPrompt = `Translate the following educational content from ${sourceLanguage === 'auto' ? 'detected language' : sourceLanguage} to ${targetLanguage}. Maintain the educational context and formatting:

${text}

Provide only the translation without additional commentary.`;

    const completion = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: `You are a professional translator specializing in educational content. Provide accurate translations that preserve the meaning, context, and educational value of the original text. Translate to ${targetLanguage}.`
        },
        {
          role: 'user',
          content: translationPrompt
        }
      ],
      max_tokens: 2000,
      temperature: 0.1
    });

    const translatedText = completion.choices[0].message.content;

    res.json({
      success: true,
      originalText: text,
      translatedText: translatedText,
      sourceLanguage: sourceLanguage,
      targetLanguage: targetLanguage,
      wordCount: {
        original: text.split(/\s+/).length,
        translated: translatedText.split(/\s+/).length
      },
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Translation error:', error);
    res.status(500).json({
      error: 'Translation failed',
      message: error.message
    });
  }
});

// Simplify language for accessibility
router.post('/simplify', async (req, res) => {
  try {
    const { text, simplificationLevel = 'moderate', targetAudience = 'general' } = req.body;
    
    if (!text || text.trim().length === 0) {
      return res.status(400).json({ error: 'Text is required for simplification' });
    }

    const simplificationPrompts = {
      basic: `Simplify the following educational content for basic understanding:
- Use simple words and short sentences
- Explain complex terms
- Break down difficult concepts
- Make it accessible for beginners

Text: ${text}`,
      
      moderate: `Simplify the following educational content while maintaining accuracy:
- Use clearer language
- Explain technical terms when first used
- Improve readability
- Keep essential details

Text: ${text}`,
      
      advanced: `Refine the following educational content for better clarity:
- Improve sentence structure
- Clarify ambiguous points
- Maintain technical accuracy
- Enhance flow and readability

Text: ${text}`
    };

    const selectedPrompt = simplificationPrompts[simplificationLevel] || simplificationPrompts.moderate;

    const completion = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: `You are an expert in making educational content accessible. Simplify content for ${targetAudience} audience while preserving accuracy and educational value.`
        },
        {
          role: 'user',
          content: selectedPrompt
        }
      ],
      max_tokens: 2000,
      temperature: 0.2
    });

    const simplifiedText = completion.choices[0].message.content;

    res.json({
      success: true,
      originalText: text,
      simplifiedText: simplifiedText,
      simplificationLevel: simplificationLevel,
      targetAudience: targetAudience,
      readabilityImprovement: 'Estimated improvement in accessibility',
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Simplification error:', error);
    res.status(500).json({
      error: 'Text simplification failed',
      message: error.message
    });
  }
});

// Generate audio-friendly content
router.post('/audio-friendly', async (req, res) => {
  try {
    const { text, includeBreaks = true } = req.body;
    
    if (!text || text.trim().length === 0) {
      return res.status(400).json({ error: 'Text is required for audio-friendly conversion' });
    }

    const audioPrompt = `Convert the following educational content to be audio-friendly:
- Add natural pauses and breaks
- Spell out abbreviations and acronyms
- Convert symbols to words
- Add pronunciation guides for difficult terms
- Structure for listening comprehension
- Include verbal cues for organization

Text: ${text}`;

    const completion = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: 'You are an expert in creating audio-friendly educational content. Optimize text for text-to-speech systems and audio learning.'
        },
        {
          role: 'user',
          content: audioPrompt
        }
      ],
      max_tokens: 2000,
      temperature: 0.2
    });

    const audioFriendlyText = completion.choices[0].message.content;

    res.json({
      success: true,
      originalText: text,
      audioFriendlyText: audioFriendlyText,
      estimatedDuration: Math.ceil(audioFriendlyText.split(/\s+/).length / 150) + ' minutes',
      includeBreaks: includeBreaks,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Audio-friendly conversion error:', error);
    res.status(500).json({
      error: 'Audio-friendly conversion failed',
      message: error.message
    });
  }
});

// Get accessibility options
router.get('/options', (req, res) => {
  res.json({
    features: [
      {
        id: 'tts',
        name: 'Text-to-Speech',
        description: 'Convert text to audio',
        supported: true
      },
      {
        id: 'translation',
        name: 'Language Translation',
        description: 'Translate content to different languages',
        supported: true
      },
      {
        id: 'simplification',
        name: 'Text Simplification',
        description: 'Simplify complex content for better understanding',
        supported: true
      },
      {
        id: 'audio_friendly',
        name: 'Audio-Friendly Format',
        description: 'Optimize content for audio consumption',
        supported: true
      }
    ],
    supportedLanguages: [
      { code: 'en', name: 'English' },
      { code: 'es', name: 'Spanish' },
      { code: 'fr', name: 'French' },
      { code: 'de', name: 'German' },
      { code: 'it', name: 'Italian' },
      { code: 'pt', name: 'Portuguese' },
      { code: 'ru', name: 'Russian' },
      { code: 'ja', name: 'Japanese' },
      { code: 'ko', name: 'Korean' },
      { code: 'zh', name: 'Chinese' },
      { code: 'ar', name: 'Arabic' },
      { code: 'hi', name: 'Hindi' }
    ],
    simplificationLevels: [
      { id: 'basic', name: 'Basic', description: 'Maximum simplification for beginners' },
      { id: 'moderate', name: 'Moderate', description: 'Balanced simplification' },
      { id: 'advanced', name: 'Advanced', description: 'Minimal simplification for clarity' }
    ]
  });
});

module.exports = router;