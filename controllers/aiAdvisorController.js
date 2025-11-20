import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

// AI Service Class
class FitnessAIService {
  constructor() {
    this.gemini = null;
    this.initialize();
  }

  initialize() {
    try {
      const geminiKey = process.env.GEMINI_API_KEY;
      if (geminiKey) {
        this.gemini = new GoogleGenerativeAI(geminiKey);
        console.log('✅ Gemini AI service initialized for FitNet Fitness');
      } else {
        console.warn('⚠️ Gemini API key not configured');
      }
    } catch (error) {
      console.error('❌ AI initialization error:', error.message);
    }
  }

  includesKeywords(message, keywords) {
    return keywords.some(keyword => message.toLowerCase().includes(keyword.toLowerCase()));
  }

  async getResponse(message, bmi, status, height, weight, history) {
    const normalized = message.toLowerCase();

    // Try rule-based responses first for common fitness questions
    const ruleBasedResponse = this.getRuleBasedResponse(normalized, bmi, status);
    if (ruleBasedResponse) {
      return ruleBasedResponse;
    }

    // Fall back to Gemini AI for complex questions
    if (this.gemini) {
      const aiResponse = await this.getGeminiResponse(message, bmi, status, height, weight, history);
      if (aiResponse) return aiResponse;
    }

    // Final fallback
    return this.getFallbackResponse(status);
  }

  getRuleBasedResponse(message, bmi, status) {
    // Greeting responses
    if (this.includesKeywords(message, ['xin chào', 'chào', 'hello', 'hi'])) {
      return `Xin chào! Tôi là AI Advisor của FitNet Fitness. ${bmi ? `Với BMI ${bmi} (${this.getStatusText(status)}), ` : ''}tôi có thể tư vấn về dinh dưỡng, tập luyện và sức khỏe. Bạn cần hỗ trợ gì?`;
    }

    // BMI specific questions
    if (this.includesKeywords(message, ['bmi', 'chỉ số', 'cân nặng', 'béo', 'gầy'])) {
      if (!bmi) return 'Hãy tính BMI trước để tôi có thể tư vấn chính xác nhất cho bạn!';
      return this.getBMIAdvice(bmi, status);
    }

    // Diet questions
    if (this.includesKeywords(message, ['ăn gì', 'dinh dưỡng', 'thức ăn', 'món ăn', 'chế độ ăn'])) {
      return this.getDietAdvice(status);
    }

    // Exercise questions
    if (this.includesKeywords(message, ['tập gì', 'bài tập', 'vận động', 'gym', 'cardio', 'tạ'])) {
      return this.getExerciseAdvice(status);
    }

    // Weight goals
    if (this.includesKeywords(message, ['tăng cân', 'giảm cân', 'tăng cơ', 'giảm mỡ'])) {
      return this.getWeightGoalAdvice(message, status);
    }

    // Gym services
    if (this.includesKeywords(message, ['phòng gym', 'dịch vụ', 'giá', 'gói tập', 'huấn luyện viên'])) {
      return 'FitNet Fitness cung cấp đầy đủ trang thiết bị hiện đại, các lớp group fitness, huấn luyện viên cá nhân và chương trình dinh dưỡng. Bạn có thể đến trực tiếp để trải nghiệm hoặc đăng ký gói tập phù hợp!';
    }

    return null; // No rule-based response found
  }

  getBMIAdvice(bmi, status) {
    const statusText = this.getStatusText(status);
    const advice = {
      'underweight': `BMI ${bmi} cho thấy bạn đang thiếu cân. Nên tăng cường dinh dưỡng với protein, carb phức hợp và tập tạ để tăng khối lượng cơ.`,
      'normal': `BMI ${bmi} rất tốt! Hãy duy trì chế độ ăn cân bằng và tập luyện đều đặn để giữ form.`,
      'overweight': `BMI ${bmi} cho thấy bạn đang thừa cân. Nên giảm calo, tăng cardio và kết hợp tập tạ để đốt mỡ hiệu quả.`,
      'obese': `BMI ${bmi} ở mức cao. Khuyến nghị tham khảo bác sĩ và bắt đầu với vận động nhẹ, điều chỉnh chế độ ăn từ từ.`
    };
    return advice[status] || `BMI của bạn là ${bmi}. Hãy duy trì lối sống lành mạnh!`;
  }

  getDietAdvice(status) {
    const advice = {
      'underweight': 'Nên ăn nhiều protein (thịt, cá, trứng), carb phức hợp (yến mạch, khoai lang), healthy fats (avocado, hạt). Ăn 5-6 bữa nhỏ/ngày.',
      'normal': 'Duy trì chế độ ăn cân bằng: protein lean, rau xanh, trái cây, ngũ cốc nguyên hạt. Uống đủ nước 2-3L/ngày.',
      'overweight': 'Giảm calo 300-500 calo/ngày. Tập trung protein lean, rau xanh, hạn chế đường và thực phẩm chế biến sẵn.',
      'obese': 'Chế độ ăn ít calo nhưng đủ dinh dưỡng. Khuyến nghị tham khảo chuyên gia dinh dưỡng để có kế hoạch phù hợp.'
    };
    return advice[status] || 'Hãy ăn đa dạng, cân bằng và đủ chất dinh dưỡng!';
  }

  getExerciseAdvice(status) {
    const advice = {
      'underweight': 'Tập tạ 3-4 lần/tuần để tăng cơ. Hạn chế cardio quá nhiều. Tập compound exercises: squat, deadlift, bench press.',
      'normal': 'Kết hợp cardio (150 phút/tuần) và tập tạ (2-3 lần/tuần). Đa dạng bài tập để duy trì hứng thú.',
      'overweight': 'Ưu tiên cardio 4-5 lần/tuần + tập tạ 2-3 lần. HIIT rất hiệu quả cho đốt mỡ.',
      'obese': 'Bắt đầu với đi bộ, bơi lội, yoga. Tăng cường độ từ từ. Tránh tập quá sức gây chấn thương.'
    };
    return advice[status] || 'Tập luyện đều đặn 150 phút/tuần với cường độ vừa phải!';
  }

  getWeightGoalAdvice(message, status) {
    if (this.includesKeywords(message, ['tăng cân', 'tăng cơ'])) {
      return 'Để tăng cân/cơ: Ăn thặng dư calo 300-500, protein 1.6-2.2g/kg cân nặng, tập tạ nặng với ít reps, nghỉ ngơi đầy đủ.';
    }
    if (this.includesKeywords(message, ['giảm cân', 'giảm mỡ'])) {
      return 'Để giảm cân/mỡ: Tạo thâm hụt calo 300-500, tăng protein, kết hợp cardio + tập tạ, uống đủ nước, ngủ đủ giấc.';
    }
    return 'Mục tiêu cân nặng cần phù hợp với BMI và sức khỏe tổng thể. Hãy đặt mục tiêu thực tế và kiên trì!';
  }

  async getGeminiResponse(message, bmi, status, height, weight, history) {
    try {
      const model = this.gemini.getGenerativeModel({ model: 'gemini-1.5-flash' });
      
      const context = this.buildFitnessContext(bmi, status, height, weight);
      const conversationHistory = this.formatHistory(history);
      
      const prompt = `Bạn là AI Advisor chuyên nghiệp của FitNet Fitness gym tại Hà Nội.

${context}

Lịch sử hội thoại gần đây:
${conversationHistory}

Hãy trả lời câu hỏi sau một cách:
- Chuyên nghiệp và thân thiện
- Dựa trên thông tin BMI của user
- Súc tích (không quá 200 từ)
- Khuyến khích và tích cực
- Sử dụng tiếng Việt tự nhiên

Câu hỏi: ${message}`;

      const result = await model.generateContent(prompt);
      const response = await result.response;
      return response.text().trim();
    } catch (error) {
      console.error('❌ Gemini API error:', error.message);
      return null;
    }
  }

  buildFitnessContext(bmi, status, height, weight) {
    let context = 'Thông tin người dùng:\n';
    if (height) context += `- Chiều cao: ${height} cm\n`;
    if (weight) context += `- Cân nặng: ${weight} kg\n`;
    if (bmi) context += `- BMI: ${bmi} (${this.getStatusText(status)})\n`;
    
    context += `
Vai trò của bạn:
- Tư vấn dinh dưỡng và tập luyện dựa trên BMI
- Đưa ra lời khuyên thực tế và khoa học
- Khuyến khích người dùng đến FitNet Fitness
- Không thay thế ý kiến bác sĩ cho vấn đề sức khỏe nghiêm trọng`;

    return context;
  }

  formatHistory(history) {
    if (!history || history.length === 0) return 'Chưa có lịch sử hội thoại.';
    
    return history.slice(-3).map(msg => 
      `${msg.role === 'user' ? 'User' : 'AI'}: ${msg.content}`
    ).join('\n');
  }

  getStatusText(status) {
    const statusMap = {
      'underweight': 'Thiếu cân',
      'normal': 'Bình thường',
      'overweight': 'Thừa cân',
      'obese': 'Béo phì'
    };
    return statusMap[status] || status;
  }

  getFallbackResponse(status) {
    return `Cảm ơn bạn đã sử dụng AI Advisor! ${status ? `Với trạng thái BMI ${this.getStatusText(status)}, ` : ''}tôi khuyến nghị bạn duy trì lối sống lành mạnh với chế độ ăn cân bằng và tập luyện đều đặn. Đến FitNet Fitness để được hỗ trợ chuyên nghiệp nhé!`;
  }
}

// Initialize service
const fitnessAI = new FitnessAIService();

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

    console.log('🤖 Processing AI request...');

    // Use the FitnessAIService to get response
    const aiResponse = await fitnessAI.getResponse(message, bmi, status, height, weight, history);

    if (!aiResponse) {
      console.error('❌ No response from AI service');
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
    
    // Handle specific errors
    if (error.message.includes('429')) {
      return res.status(429).json({
        success: false,
        message: 'AI service is busy. Please wait a moment and try again.',
        retryAfter: 60
      });
    }

    res.status(500).json({
      success: false,
      message: 'An error occurred while processing your request. Please try again.'
    });
  }
};
