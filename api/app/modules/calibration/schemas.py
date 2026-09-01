from pydantic import BaseModel
from typing import List, Dict

class CalibrationSummary(BaseModel):
    cohens_kappa: float # e.g. 0.84
    agreement_level: str # e.g. "Strong Agreement"
    total_paired_evaluations: int
    observed_agreement_po: float # Observed agreement proportion
    expected_agreement_pe: float # Chance agreement proportion
    status: str

class DiscrepancyItem(BaseModel):
    procedure: str
    total_evals: int
    exact_matches: int
    variance_rate: str
    status: str
