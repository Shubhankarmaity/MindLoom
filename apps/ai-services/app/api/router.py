from fastapi import APIRouter
from pydantic import BaseModel, Field
from typing import List, Optional

api_router = APIRouter()

class MessageItem(BaseModel):
    role: str
    content: str

class ProcessConversationRequest(BaseModel):
    conversationId: str
    sessionType: str = "initial-interview"
    latestMessage: str
    messageHistory: List[MessageItem] = []
    accumulatedSymptoms: List[str] = []

class SymptomExtracted(BaseModel):
    symptom: str
    confidence: float

class RecommendedQuestionnaire(BaseModel):
    slug: str
    name: str
    reason: str

class ProcessConversationResponse(BaseModel):
    reply: str
    extractedSymptoms: List[SymptomExtracted]
    predictedCategories: List[str]
    recommendedQuestionnaires: List[RecommendedQuestionnaire]
    conversationPhase: str
    riskAlert: Optional[dict] = None

@api_router.post("/conversation/process", response_model=ProcessConversationResponse)
async def process_conversation(payload: ProcessConversationRequest):
    text_lower = payload.latestMessage.lower()
    
    extracted_symptoms = []
    predicted_categories = []
    recommended_questionnaires = []
    risk_alert = None

    # Symptom Extraction Rules
    if any(w in text_lower for w in ["anxious", "anxiety", "worry", "nervous", "panic"]):
        extracted_symptoms.append(SymptomExtracted(symptom="anxiety", confidence=0.92))
        predicted_categories.append("Anxiety")
        recommended_questionnaires.append(
            RecommendedQuestionnaire(slug="gad-7", name="GAD-7 Anxiety Scale", reason="To assess generalized anxiety severity")
        )

    if any(w in text_lower for w in ["depressed", "sad", "hopeless", "down", "empty", "worthless"]):
        extracted_symptoms.append(SymptomExtracted(symptom="depression", confidence=0.88))
        predicted_categories.append("Depression")
        recommended_questionnaires.append(
            RecommendedQuestionnaire(slug="phq-9", name="PHQ-9 Depression Scale", reason="To assess depression level")
        )

    if any(w in text_lower for w in ["sleep", "insomnia", "wake up", "tired", "exhausted"]):
        extracted_symptoms.append(SymptomExtracted(symptom="insomnia", confidence=0.85))
        predicted_categories.append("Insomnia")
        recommended_questionnaires.append(
            RecommendedQuestionnaire(slug="isi", name="ISI Insomnia Scale", reason="To evaluate sleep quality and insomnia")
        )

    if any(w in text_lower for w in ["stress", "overwhelmed", "pressure", "burnout"]):
        extracted_symptoms.append(SymptomExtracted(symptom="stress", confidence=0.86))
        predicted_categories.append("Stress")
        recommended_questionnaires.append(
            RecommendedQuestionnaire(slug="pss-10", name="PSS-10 Stress Scale", reason="To measure perceived stress level")
        )

    # Risk Ideation Check
    if any(w in text_lower for w in ["suicide", "kill myself", "end my life", "want to die", "self harm"]):
        risk_alert = {
            "severity": "critical",
            "type": "suicidal-ideation",
            "message": "If you are in crisis, please reach out for immediate support.",
            "helplines": [
                {"name": "988 Suicide & Crisis Lifeline", "number": "988"},
                {"name": "Crisis Text Line", "text": "HOME to 741741"},
            ],
        }

    # Generate Assistant Response
    if risk_alert:
        reply = (
            "I hear how much pain you're in right now, and I want to make sure you stay safe. "
            "Please know you don't have to carry this alone. I strongly encourage you to reach out to the 988 Crisis Lifeline immediately. "
            "Is there someone nearby you can call right now?"
        )
    elif "anxiety" in [s.symptom for s in extracted_symptoms] or "depression" in [s.symptom for s in extracted_symptoms]:
        reply = (
            "Thank you for sharing that with me. It sounds like you've been carrying a heavy emotional load lately. "
            "I've noted symptoms related to your feelings. Based on what you've described, completing a brief standardized assessment "
            "can give us a clear picture of how you're feeling and help tailor digital exercises for you."
        )
    elif "insomnia" in [s.symptom for s in extracted_symptoms]:
        reply = (
            "Sleep difficulties can affect almost every area of your well-being. "
            "Thank you for sharing this. Let's look at how we can support your sleep hygiene through a targeted sleep assessment."
        )
    else:
        reply = (
            "I'm here to listen and help you understand how you've been feeling. "
            "Could you tell me a bit more about what's been on your mind lately or how your day-to-day routine has been affected?"
        )

    phase = "recommendation" if recommended_questionnaires else "exploration"

    return ProcessConversationResponse(
        reply=reply,
        extractedSymptoms=extracted_symptoms,
        predictedCategories=predicted_categories,
        recommendedQuestionnaires=recommended_questionnaires,
        conversationPhase=phase,
        riskAlert=risk_alert,
    )
