import { AIConversation, IAIConversationDocument } from '../../models';

export class AIRepository {
  async createConversation(patientId: string, sessionType = 'initial-interview'): Promise<IAIConversationDocument> {
    const greetingMsg = {
      role: 'assistant',
      content:
        "Hello, I'm your PsychoAI Assistant. I'm here to provide a safe, private space to discuss how you've been feeling lately. What's been on your mind?",
      timestamp: new Date(),
    };

    return AIConversation.create({
      patientId,
      sessionType,
      status: 'active',
      messages: [greetingMsg],
      messageCount: 1,
      conversationPhase: 'greeting',
      startedAt: new Date(),
    });
  }

  async getById(conversationId: string): Promise<IAIConversationDocument | null> {
    return AIConversation.findById(conversationId).exec();
  }

  async getPatientConversations(patientId: string, limit = 20) {
    return AIConversation.find({ patientId })
      .sort({ createdAt: -1 })
      .limit(limit)
      .exec();
  }

  async addMessage(
    conversationId: string,
    message: { role: 'user' | 'assistant'; content: string },
  ): Promise<IAIConversationDocument | null> {
    return AIConversation.findByIdAndUpdate(
      conversationId,
      {
        $push: {
          messages: {
            role: message.role,
            content: message.content,
            timestamp: new Date(),
          },
        },
        $inc: { messageCount: 1 },
      },
      { new: true },
    ).exec();
  }

  async updateMetadata(
    conversationId: string,
    data: {
      phase?: string;
      extractedSymptoms?: Array<{ symptom: string; confidence: number }>;
      predictedCategories?: Array<{ categoryName: string; confidence: number }>;
      recommendedQuestionnaires?: Array<{ questionnaireName: string; reason: string }>;
      riskFlags?: Array<{ type: string; severity: string; actionTaken?: string }>;
    },
  ) {
    const update: Record<string, any> = {};
    if (data.phase) update.conversationPhase = data.phase;

    const query: Record<string, any> = {};
    if (Object.keys(update).length) query.$set = update;

    const pushUpdates: Record<string, any> = {};
    if (data.extractedSymptoms?.length) {
      pushUpdates.extractedSymptoms = { $each: data.extractedSymptoms };
    }
    if (data.predictedCategories?.length) {
      pushUpdates.predictedCategories = { $each: data.predictedCategories };
    }
    if (data.recommendedQuestionnaires?.length) {
      pushUpdates.recommendedQuestionnaires = { $each: data.recommendedQuestionnaires };
    }
    if (data.riskFlags?.length) {
      pushUpdates.riskFlags = { $each: data.riskFlags };
    }

    if (Object.keys(pushUpdates).length) query.$push = pushUpdates;

    return AIConversation.findByIdAndUpdate(conversationId, query, { new: true }).exec();
  }
}
