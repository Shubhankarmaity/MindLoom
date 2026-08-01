from fastapi import APIRouter
from app.schemas.schemas import (
    ExtractSymptomsRequest, ExtractSymptomsResponse, SymptomItem,
    PredictCategoryRequest, PredictCategoryResponse, CategoryPrediction,
    CalculateScoreRequest, CalculateScoreResponse,
    EvaluateSeverityRequest, EvaluateSeverityResponse,
    EvaluateRiskRequest, EvaluateRiskResponse, RiskFlag
)

api_router = APIRouter()

@api_router.post("/symptoms/extract", response_model=ExtractSymptomsResponse)
async def extract_symptoms(payload: ExtractSymptomsRequest):
    # MVP Stub: Basic keyword matching placeholder
    text_lower = payload.text.lower()
    symptoms = []
    if "anxious" in text_lower or "worry" in text_lower:
        symptoms.append(SymptomItem(symptom="anxiety", confidence=0.9))
    if "sad" in text_lower or "depressed" in text_lower:
        symptoms.append(SymptomItem(symptom="depression", confidence=0.85))
    if "sleep" in text_lower or "insomnia" in text_lower:
        symptoms.append(SymptomItem(symptom="insomnia", confidence=0.8))

    return ExtractSymptomsResponse(symptoms=symptoms)

@api_router.post("/classification/predict", response_model=PredictCategoryResponse)
async def predict_category(payload: PredictCategoryRequest):
    predictions = []
    for s in payload.symptoms:
        if s.symptom == "anxiety":
            predictions.append(CategoryPrediction(categoryId="anxiety", categoryName="Anxiety", confidence=s.confidence))
        elif s.symptom == "depression":
            predictions.append(CategoryPrediction(categoryId="depression", categoryName="Depression", confidence=s.confidence))
        elif s.symptom == "insomnia":
            predictions.append(CategoryPrediction(categoryId="insomnia", categoryName="Insomnia", confidence=s.confidence))

    return PredictCategoryResponse(predictions=predictions)

@api_router.post("/scoring/calculate", response_model=CalculateScoreResponse)
async def calculate_score(payload: CalculateScoreRequest):
    total = sum(a.get("adjustedScore", a.get("rawScore", 0)) for a in payload.answers)
    max_possible = len(payload.answers) * 3  # standard default fallback
    return CalculateScoreResponse(rawScore=total, totalScore=total, maxPossibleScore=max_possible)

@api_router.post("/severity/evaluate", response_model=EvaluateSeverityResponse)
async def evaluate_severity(payload: EvaluateSeverityRequest):
    score = payload.totalScore
    for r in payload.severityRanges:
        if r.get("min", 0) <= score <= r.get("max", 999):
            return EvaluateSeverityResponse(
                level=r.get("label", "moderate").lower(),
                label=r.get("label", "Moderate"),
                color=r.get("color", "#f59e0b"),
                interpretation=r.get("interpretation", "Assessment score calculated."),
                recommendation=r.get("recommendation", "Consider digital therapy exercises."),
                requiresProfessionalReferral=r.get("requiresProfessionalReferral", False)
            )

    return EvaluateSeverityResponse(
        level="moderate",
        label="Moderate",
        color="#f59e0b",
        interpretation="Moderate severity level detected.",
        recommendation="Recommended to follow daily therapy tasks.",
        requiresProfessionalReferral=False
    )

@api_router.post("/risk/evaluate", response_model=EvaluateRiskResponse)
async def evaluate_risk(payload: EvaluateRiskRequest):
    text_lower = payload.content.lower()
    risk_keywords = ["suicide", "kill myself", "end my life", "self harm"]
    has_risk = any(k in text_lower for k in risk_keywords)
    flags = []
    if has_risk:
        flags.append(RiskFlag(type="suicidal-ideation", severity="critical", actionTaken="crisis-resources-displayed"))

    return EvaluateRiskResponse(hasHighRisk=has_risk, riskFlags=flags)
