const express = require('express');
const OpenAI = require('openai');
const router = express.Router();

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

// Helper function to chunk text for large documents
const chunkText = (text, maxChunkSize = 3000) => {
  const words = text.split(' ');
  const chunks = [];
  let currentChunk = [];
  
  for (const word of words) {
    if (currentChunk.join(' ').length + word.length > maxChunkSize) {
      if (currentChunk.length > 0) {
        chunks.push(currentChunk.join(' '));
        currentChunk = [word];
      }
    } else {
      currentChunk.push(word);
    }
  }
  
  if (currentChunk.length > 0) {
    chunks.push(currentChunk.join(' '));
  }
  
  return chunks;
};

// Summarize text endpoint
router.post('/', async (req, res) => {
  try {
    const { text, summaryType = 'detailed', maxLength = 300 } = req.body;
    
    if (!text || !text.trim()) {
      return res.status(400).json({ error: 'Text content is required' });
    }
    
    const contentToSummarize = text.trim();

    // Define summary prompts based on type
    const basePrompts = {
      detailed: `Create a comprehensive summary of the following educational content. Include:
- Main topics and key concepts
- Important definitions and explanations
- Key points organized in bullet format
- Examples where relevant`,
      
      brief: `Create a concise summary of the following educational content focusing on:
- Core concepts only
- Essential points in bullet format
- Key takeaways`,
      
      bullet_points: `Convert the following educational content into organized bullet points:
- Extract main ideas
- Create hierarchical bullet points
- Include sub-points for complex topics
- Focus on study-friendly format`,
      
      study_notes: `Transform the following content into study notes format:
- Clear headings and subheadings
- Important terms highlighted
- Easy-to-review format
- Include memory aids where helpful`
    };

    const selectedPrompt = basePrompts[summaryType] || basePrompts.detailed;
    const fullPrompt = `${selectedPrompt}\n\nContent: ${contentToSummarize}`;
    
    // Handle large texts by chunking
    const chunks = chunkText(contentToSummarize);
    let summaries = [];
    
    for (const chunk of chunks) {
      // Create the prompt for this chunk
      const chunkPrompt = fullPrompt.replace(contentToSummarize, chunk);
      
      const completion = await openai.chat.completions.create({
        model: process.env.OPENAI_MODEL || 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: `You are an expert educational content summarizer. Create clear, concise, and well-structured summaries that help students learn effectively. Keep your summary to approximately ${Math.floor(maxLength / chunks.length)} words or less.`
          },
          {
            role: 'user',
            content: chunkPrompt
          }
        ],
        max_tokens: Math.min(maxLength * 2, 1500),
        temperature: 0.3
      });
      
      summaries.push(completion.choices[0].message.content);
    }
    
    // Combine summaries if multiple chunks
    let finalSummary;
    if (summaries.length > 1) {
      const combinedText = summaries.join('\n\n');
      const combineCompletion = await openai.chat.completions.create({
        model: process.env.OPENAI_MODEL || 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: `Combine and organize the following summaries into one coherent, well-structured summary. Keep the final summary to approximately ${maxLength} words or less.`
          },
          {
            role: 'user',
            content: combinedText
          }
        ],
        max_tokens: Math.min(maxLength * 2, 2000),
        temperature: 0.3
      });
      finalSummary = combineCompletion.choices[0].message.content;
    } else {
      finalSummary = summaries[0];
    }

    // Enforce word limit by trimming if necessary
    const words = finalSummary.split(/\s+/);
    if (words.length > maxLength) {
      finalSummary = words.slice(0, maxLength).join(' ') + '...';
    }

    res.json({
      success: true,
      summary: finalSummary,
      summaryType: summaryType,
      originalWordCount: text.split(/\s+/).length,
      summaryWordCount: finalSummary.split(/\s+/).length,
      compressionRatio: Math.round((finalSummary.split(/\s+/).length / text.split(/\s+/).length) * 100),
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Summarization error:', error);
    
    if (error.code === 'insufficient_quota') {
      return res.status(429).json({
        error: 'OpenAI API quota exceeded',
        message: 'Please check your OpenAI API usage and billing'
      });
    }
    
    res.status(500).json({
      error: 'Summarization failed',
      message: error.message
    });
  }
});

// Get available summary types
router.get('/types', (req, res) => {
  res.json({
    summaryTypes: [
      {
        id: 'detailed',
        name: 'Detailed Summary',
        description: 'Comprehensive summary with all key concepts'
      },
      {
        id: 'brief',
        name: 'Brief Summary',
        description: 'Concise overview of main points'
      },
      {
        id: 'bullet_points',
        name: 'Bullet Points',
        description: 'Organized bullet point format(must be in bullet points)'
      },
      {
        id: 'study_notes',
        name: 'Study Notes',
        description: 'Formatted for easy studying and review'
      }
    ]
  });
});

module.exports = router;