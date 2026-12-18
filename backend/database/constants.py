HR_CATEGORIES = [
    "Employee Handbook",
    "Leave Policy",
    "Workplace Complaints and POSH",
    "Payroll and Tax Information",
    "Holidays",
    "Employee Benefits and Insurance",
    "Working Hours and Attendance",
    "Joining and Resignation",
    "General HR Policies",
]

# Legacy category aliases mapped to canonical 9 categories for backwards compatibility
LEGACY_CATEGORY_ALIASES = {
    "Leave Policies": "Leave Policy",
    "Complaint Procedures": "Workplace Complaints and POSH",
    "Payroll Information": "Payroll and Tax Information",
    "Employee Benefits": "Employee Benefits and Insurance",
    "Working Hours": "Working Hours and Attendance",
    "Joining Procedures": "Joining and Resignation",
    "Resignation Procedures": "Joining and Resignation",
    "Dress Code": "General HR Policies",
    "Company Information": "General HR Policies",
}

JURISDICTION_OPTIONS = [
    "Company Internal",
    "United States (Template)",
    "India (Government Reference)",
    "Global / General",
]

SOURCE_TYPE_OPTIONS = [
    "Internal Company Policy",
    "US Policy Template",
    "Indian Government Reference",
    "Sample Reference",
]


def normalize_category(category: str) -> str:
    cleaned = category.strip()
    if cleaned in HR_CATEGORIES:
        return cleaned
    if cleaned in LEGACY_CATEGORY_ALIASES:
        return LEGACY_CATEGORY_ALIASES[cleaned]
    return cleaned


def infer_jurisdiction_and_source(
    filename: str,
    title: str,
    jurisdiction: str | None = None,
    source_type: str | None = None,
) -> tuple[str, str, bool]:
    """Infer jurisdiction, source_type, and default approval state from metadata/filename."""
    text = f"{filename} {title}".lower()

    resolved_jurisdiction = (jurisdiction or "").strip()
    resolved_source_type = (source_type or "").strip()

    if not resolved_jurisdiction:
        if any(k in text for k in ("usa", "us_", "us-", "united states", "fmla", "ada", "eeoc")):
            resolved_jurisdiction = "United States (Template)"
        elif any(k in text for k in ("india", "posh", "epf", "pf_act", "gratuity", "govt", "ministry", "labour")):
            resolved_jurisdiction = "India (Government Reference)"
        else:
            resolved_jurisdiction = "Company Internal"

    if not resolved_source_type:
        if "united states" in resolved_jurisdiction.lower():
            resolved_source_type = "US Policy Template"
        elif "india" in resolved_jurisdiction.lower():
            resolved_source_type = "Indian Government Reference"
        elif "global" in resolved_jurisdiction.lower():
            resolved_source_type = "Sample Reference"
        else:
            resolved_source_type = "Internal Company Policy"

    # External templates and government references are NEVER approved as company internal policy by default
    default_approved = resolved_source_type == "Internal Company Policy" and resolved_jurisdiction == "Company Internal"
    return resolved_jurisdiction, resolved_source_type, default_approved
