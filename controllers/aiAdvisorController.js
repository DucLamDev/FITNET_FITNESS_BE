import dotenv from 'dotenv';

dotenv.config();

// Gemini API Configuration
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent';

/**
 * @desc    Get AI advice based on BMI and health info
 * @route   POST /api/ai-advisor
 * @access  Public
 */
export const getAiAdvice = async (req, res) => {
  try {
    const { message, bmi, status, height, weight, history } = req.body;

    // Validate required fields
    if (!message) {
      return res.status(400).json({
        success: false,
        message: 'Message is required'
      });
    }

    // Check API key
    if (!GEMINI_API_KEY) {
      console.error('❌ GEMINI_API_KEY is not configured');
      return res.status(500).json({
        success: false,
        message: 'AI service is not configured. Please contact administrator.'
      });
    }

    // Build context for AI
    const context = `
You are a professional fitness and nutrition advisor AI assistant for FitNet Fitness gym in Hanoi, Vietnam.

User's Health Information:
${height ? `- Height: ${height} cm` : ''}
${weight ? `- Weight: ${weight} kg` : ''}
${bmi ? `- BMI: ${bmi}` : ''}
${status ? `- BMI Status: ${status}` : ''}

Your role:
1. Provide personalized fitness and nutrition advice based on the user's BMI
2. Answer questions about exercises, diet, and health
3. Be supportive, motivating, and professional
4. Keep responses concise (2-3 paragraphs maximum)
5. Use Vietnamese language naturally when user asks in Vietnamese, English when user asks in English
6. Reference the gym's services when appropriate
7. If the user's health information suggests any health risks, recommend consulting with a doctor

User's question: ${message}

Please provide helpful, professional, and encouraging advice.
`;

    // Prepare conversation history (last 4 messages)
    const conversationHistory = (history || []).slice(-4).map(msg => ({
      role: msg.role === 'user' ? 'user' : 'model',
      parts: [{ text: msg.content }]
    }));

    // Prepare Gemini API request
    const geminiRequest = {
      contents: [
        ...conversationHistory,
        {
          role: 'user',
          parts: [{ text: context }]
        }
      ],
      generationConfig: {
        temperature: 0.7,
        topK: 40,
        topP: 0.95,
        maxOutputTokens: 500,
      },
      safetySettings: [
        {
          category: 'HARM_CATEGORY_HARASSMENT',
          threshold: 'BLOCK_MEDIUM_AND_ABOVE'
        },
        {
          category: 'HARM_CATEGORY_HATE_SPEECH',
          threshold: 'BLOCK_MEDIUM_AND_ABOVE'
        },
        {
          category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT',
          threshold: 'BLOCK_MEDIUM_AND_ABOVE'
        },
        {
          category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
          threshold: 'BLOCK_MEDIUM_AND_ABOVE'
        }
      ]
    };

    console.log('🤖 Calling Gemini AI API...');

    // Call Gemini AI API
    const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(geminiRequest)
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('❌ Gemini API Error:', response.status, errorData);
      
      return res.status(500).json({
        success: false,
        message: 'AI service is temporarily unavailable. Please try again later.'
      });
    }

    const data = await response.json();
    
    // Extract AI response
    const aiResponse = data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!aiResponse) {
      console.error('❌ No response from Gemini AI');
      return res.status(500).json({
        success: false,
        message: 'Unable to get AI response. Please try again.'
      });
    }

    console.log('✅ AI response received successfully');

    // Return success response
    res.json({
      success: true,
      response: aiResponse
    });

  } catch (error) {
    console.error('❌ AI Advisor Error:', error.message);
    res.status(500).json({
      success: false,
      message: 'An error occurred while processing your request. Please try again.'
    });
  }
};
