from pydantic import BaseModel
from typing import List, Optional

class ReportSummary(BaseModel):
    title: str
    description: str
    standard: str
    total_records: int
    export_format: str = "CSV"

class CODAReportExportResponse(BaseModel):
    report_title: str
    generated_at: str
    csv_data: str
