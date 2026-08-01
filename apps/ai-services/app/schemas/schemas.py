from pydantic import BaseModel, Field
from typing import List, Optional, Any

class SymptomItem(BaseModel):
    symptom: str
    confidence: float = Field(..., ge=0.0, le=1.0)

class ExtractSymptomsRequest(BaseModel):
    text: str

class ExtractSymptomsResponse(BaseModel):
    symptoms: List[SymptomItem]

class PredictCategoryRequest(BaseModel):
    symptoms: List[SymptomItem]

class CategoryPrediction(BaseModel):
    categoryId: str
    categoryName: str
    confidence: float = Field(..., ge=0.0, le=1.0)

class PredictCategoryResponse(BaseModel):
    predictions: List[CategoryPrediction]

class CalculateScoreRequest(BaseModel):
    answers: List[dict]
    scoringMethod: str = "sum"

class CalculateScoreResponse(BaseModel):
    rawScore: float
    totalScore: float
    maxPossibleScore: float
    subscaleScores: Optional[List[dict]] = None

class EvaluateSeverityRequest(BaseModel):
    totalScore: float
    questionnaireSlug: str
    severityRanges: List[dict]

class EvaluateSeverityResponse(BaseModel):
    level: str
    label: str
    color: Optional[str] = None
    interpretation: str
    recommendation: Optional[str] = None
    requiresProfessionalReferral: bool = False

class EvaluateRiskRequest(BaseModel):
    content: str
    scores: Optional[dict] = None

class RiskFlag(BaseModel):
    type: str
    severity: str
    actionTaken: Optional[str] = None

class EvaluateRiskResponse(BaseModel):
    hasHighRisk: bool
    riskFlags: List[RiskFlag]
