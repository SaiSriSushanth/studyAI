const express = require('express');
const OpenAI = require('openai');
const router = express.Router();

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

// Analyze question patterns endpoint
router.post('/patterns', async (req, res) => {
  try {
    const { text, questionPapers, subject, examType } = req.body;
    
    if (!text && (!questionPapers || questionPapers.length === 0)) {
      return res.status(400).json({ error: 'Study material or question papers are required for analysis' });
    }

    const analysisPrompt = `Analyze the following past exam question papers and identify patterns:

Subject: ${subject || 'General'}
Exam Type: ${examType || 'General'}

Content to Analyze:
${text || questionPapers.join('\n\n')}

Provide analysis in the following format:
1. RECURRING TOPICS: List the most frequently appearing topics
2. QUESTION TYPES: Identify common question formats (MCQ, Short Answer, Essay, etc.)
3. DIFFICULTY PATTERNS: Analyze difficulty progression
4. WEIGHTAGE DISTRIBUTION: Topic-wise marks distribution
5. TRENDS: Any observable trends over time
6. IMPORTANT AREAS: High-priority topics for preparation`;

    const completion = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: 'You are an expert educational analyst specializing in exam pattern analysis. Provide detailed, structured analysis that helps students prepare effectively.'
        },
        {
          role: 'user',
          content: analysisPrompt
        }
      ],
      max_tokens: 2000,
      temperature: 0.2
    });

    const analysis = completion.choices[0].message.content;

    res.json({
      success: true,
      analysis: analysis,
      subject: subject,
      examType: examType,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Pattern analysis error:', error);
    res.status(500).json({
      error: 'Failed to analyze patterns',
      details: error.message
    });
  }
});

// Predict questions endpoint
router.post('/predict', async (req, res) => {
  try {
    const { text, studyMaterial, subject, examType } = req.body;
    
    const analysisText = text || studyMaterial;
    
    if (!analysisText) {
      return res.status(400).json({ error: 'Study material is required for question prediction' });
    }

    const predictionPrompt = `Based on the following study material, predict likely exam questions:

Subject: ${subject || 'General'}
Exam Type: ${examType || 'General'}

Study Material:
${analysisText}

Generate:
1. 10 Multiple Choice Questions with 4 options each
2. 5 Short Answer Questions (2-3 marks each)
3. 3 Long Answer Questions (5-10 marks each)
4. 2 Application-based Questions

For each question, indicate:
- Difficulty Level (Easy/Medium/Hard)
- Topic/Chapter
- Expected marks
- Key concepts tested`;

    const completion = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: 'You are an expert question paper setter with deep knowledge of educational assessment. Create realistic, well-structured exam questions that test understanding at appropriate levels.'
        },
        {
          role: 'user',
          content: predictionPrompt
        }
      ],
      max_tokens: 2500,
      temperature: 0.3
    });

    const predictedQuestions = completion.choices[0].message.content;

    res.json({
      success: true,
      predictedQuestions: predictedQuestions,
      subject: subject,
      examType: examType,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Question prediction error:', error);
    res.status(500).json({
      error: 'Failed to predict questions',
      details: error.message
    });
  }
});

// Analyze topic importance endpoint
router.post('/importance', async (req, res) => {
  try {
    const { text, studyMaterial, questionPapers, subject, examType } = req.body;
    
    const analysisText = text || studyMaterial;
    
    if (!analysisText) {
      return res.status(400).json({ error: 'Study material is required for importance analysis' });
    }

    const importancePrompt = `Analyze the importance of different topics in the following study material for exam preparation:

Subject: ${subject || 'General'}

Study Material:
${analysisText}

${questionPapers ? `Past Question Papers:\n${questionPapers.join('\n\n')}` : ''}

Provide a topic importance ranking with:
1. Topic name
2. Importance level (High/Medium/Low)
3. Frequency in exams (if past papers provided)
4. Recommended study time allocation (%)
5. Key concepts to focus on
6. Typical question types from this topic

Rank topics from most important to least important for exam success.`;

    const completion = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: 'You are an expert educational strategist. Analyze content to help students prioritize their study efforts effectively based on exam importance and frequency patterns.'
        },
        {
          role: 'user',
          content: importancePrompt
        }
      ],
      max_tokens: 2000,
      temperature: 0.2
    });

    const topicImportance = completion.choices[0].message.content;

    res.json({
      success: true,
      topicImportance: topicImportance,
      subject: subject,
      examType: examType,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Topic importance analysis error:', error);
    res.status(500).json({
      error: 'Failed to analyze topic importance',
      details: error.message
    });
  }
});

module.exports = router;