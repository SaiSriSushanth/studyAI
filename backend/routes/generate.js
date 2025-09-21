const express = require('express');
const OpenAI = require('openai');
const router = express.Router();

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

// Generate answers for predicted questions
router.post('/answers', async (req, res) => {
  try {
    const { questions, studyMaterial, answerType = 'detailed', subject, examType } = req.body;
    
    if (!questions || questions.length === 0) {
      return res.status(400).json({ error: 'Questions are required for answer generation' });
    }

    if (!studyMaterial || !studyMaterial.trim()) {
      return res.status(400).json({ error: 'Study material is required for answer generation' });
    }
    
    const materialToUse = studyMaterial.trim();

    const answers = [];

    for (const question of questions) {
      // Define base answer prompts
      const baseAnswerPrompts = {
        detailed: `Based on the following study material, provide a comprehensive answer to this exam question:

Question: ${question}

Provide a detailed answer that:
- Directly addresses the question
- Includes relevant concepts and explanations
- Uses proper academic structure
- Includes examples where appropriate
- Is suitable for exam conditions`,
        
        brief: `Based on the study material, provide a concise but complete answer to this question:

Question: ${question}

Provide a brief answer that:
- Covers key points efficiently
- Is exam-appropriate length
- Includes essential concepts only`,
        
        bullet_points: `Create a bullet-point answer for this exam question:

Question: ${question}

Format the answer as:
- Clear bullet points
- Logical organization
- Key concepts highlighted
- Easy to memorize structure`,
        
        step_by_step: `Provide a step-by-step solution for this question:

Question: ${question}

Structure as:
- Clear numbered steps
- Explanation for each step
- Final conclusion/answer
- Show working where applicable`
      };

      const selectedPrompt = baseAnswerPrompts[answerType] || baseAnswerPrompts.detailed;
      const fullPrompt = `${selectedPrompt}\n\nStudy Material: ${materialToUse}`;

      const completion = await openai.chat.completions.create({
        model: process.env.OPENAI_MODEL || 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: 'You are an expert educational assistant. Generate comprehensive, exam-oriented answers based on the provided study material. Create well-structured, detailed responses suitable for academic examinations.'
          },
          {
            role: 'system',
            content: `You are an expert ${subject || 'academic'} tutor creating exam answers. Provide accurate, well-structured answers that demonstrate deep understanding and are appropriate for ${examType || 'academic'} examinations.`
          },
          {
            role: 'user',
            content: fullPrompt
          }
        ],
        max_tokens: 1500,
        temperature: 0.3
      });

      const answer = completion.choices[0].message.content;
      
      answers.push({
        question: question,
        answer: answer,
        answerType: answerType,
        wordCount: answer.split(/\s+/).length,
        estimatedTime: Math.ceil(answer.split(/\s+/).length / 150) + ' minutes' // Rough estimate
      });
    }

    res.json({
      success: true,
      generatedAnswers: answers,
      totalQuestions: questions.length,
      answerType: answerType,
      subject: subject,
      examType: examType,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Answer generation error:', error);
    res.status(500).json({
      error: 'Answer generation failed',
      message: error.message
    });
  }
});

// Generate practice questions with answers
router.post('/practice', async (req, res) => {
  try {
    const { studyMaterial, subject, difficulty = 'medium', questionCount = 5, questionTypes } = req.body;
    
    if (!studyMaterial || !studyMaterial.trim()) {
      return res.status(400).json({ error: 'Study material is required for practice generation' });
    }
    
    const materialToUse = studyMaterial.trim();

    const practicePrompt = `Create ${questionCount} practice questions with detailed answers based on this study material:\n\nSubject: ${subject || 'General'}\nDifficulty: ${difficulty}\nQuestion Types: ${questionTypes ? questionTypes.join(', ') : 'Mixed'}\n\nFor each question, provide:\n1. Question text\n2. Question type (MCQ/Short Answer/Essay/Problem)\n3. Difficulty level\n4. Detailed answer/solution\n5. Key concepts tested\n6. Marks allocation suggestion\n\nEnsure questions test different aspects of the material and are educationally valuable.\n\nStudy Material:\n${materialToUse}`;

    const completion = await openai.chat.completions.create({
        model: process.env.OPENAI_MODEL || 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: 'You are an expert question setter and educator. Create high-quality practice questions that effectively test student understanding and prepare them for exams.'
          },
          {
            role: 'user',
            content: practicePrompt
          }
        ],
        max_tokens: 2500,
        temperature: 0.4
      });

    const practiceSet = completion.choices[0].message.content;

    res.json({
      success: true,
      practiceQuestions: practiceSet,
      questionCount: questionCount,
      difficulty: difficulty,
      subject: subject,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Practice generation error:', error);
    res.status(500).json({
      error: 'Practice generation failed',
      message: error.message
    });
  }
});

// Generate study plan
router.post('/study-plan', async (req, res) => {
  try {
    const { studyMaterial, examDate, currentDate, studyHoursPerDay, subject, weakAreas } = req.body;
    
    if (!studyMaterial) {
      return res.status(400).json({ error: 'Study material is required for study plan generation' });
    }

    const daysUntilExam = examDate && currentDate ? 
      Math.ceil((new Date(examDate) - new Date(currentDate)) / (1000 * 60 * 60 * 24)) : 30;

    const studyPlanPrompt = `Create a personalized study plan based on the following information:

Study Material:
${studyMaterial}

Exam Details:
- Subject: ${subject || 'General'}
- Days until exam: ${daysUntilExam}
- Available study hours per day: ${studyHoursPerDay || 2}
- Weak areas: ${weakAreas ? weakAreas.join(', ') : 'Not specified'}

Create a detailed study plan that includes:
1. Daily study schedule
2. Topic-wise time allocation
3. Priority areas based on importance
4. Review and practice sessions
5. Milestone checkpoints
6. Tips for effective studying
7. Revision strategy for final days

Make it practical and achievable.`;

    const completion = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: 'You are an expert study planner and educational strategist. Create realistic, effective study plans that maximize learning outcomes within given time constraints.'
        },
        {
          role: 'user',
          content: studyPlanPrompt
        }
      ],
      max_tokens: 2000,
      temperature: 0.3
    });

    const studyPlan = completion.choices[0].message.content;

    res.json({
      success: true,
      studyPlan: studyPlan,
      daysUntilExam: daysUntilExam,
      dailyHours: studyHoursPerDay,
      subject: subject,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Study plan generation error:', error);
    res.status(500).json({
      error: 'Study plan generation failed',
      message: error.message
    });
  }
});

// Get available generation options
router.get('/options', (req, res) => {
  res.json({
    answerTypes: [
      { id: 'detailed', name: 'Detailed Answer', description: 'Comprehensive exam-style answers' },
      { id: 'brief', name: 'Brief Answer', description: 'Concise but complete answers' },
      { id: 'bullet_points', name: 'Bullet Points', description: 'Structured bullet-point format' },
      { id: 'step_by_step', name: 'Step by Step', description: 'Sequential solution approach' }
    ],
    questionTypes: ['MCQ', 'Short Answer', 'Essay', 'Problem Solving', 'Case Study'],
    difficultyLevels: ['easy', 'medium', 'hard'],
    features: ['Answer Generation', 'Practice Questions', 'Study Plans']
  });
});

module.exports = router;