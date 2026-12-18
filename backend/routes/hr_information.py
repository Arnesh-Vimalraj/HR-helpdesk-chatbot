from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from database.constants import normalize_category
from database.db import get_db
from database.models import Document, FAQ

router = APIRouter(prefix="/api/hr-information", tags=["HR Information"])

HR_TOPICS = {
    "working-hours": {
        "slug": "working-hours",
        "title": "Working Hours and Attendance",
        "category": "Working Hours and Attendance",
        "summary": "Standard office hours are Monday–Friday, 9:00 AM to 6:00 PM with core collaboration hours from 10:00 AM to 4:00 PM.",
        "details": {
            "office_hours": "9:00 AM – 6:00 PM",
            "core_hours": "10:00 AM – 4:00 PM",
            "working_days": "Monday – Friday (40 hours / week)",
            "break_timings": "1:00 PM – 2:00 PM + two 15-min wellness breaks",
            "shifts": "General (9–6) & Global Support (12–9)",
        },
    },
    "leave-policies": {
        "slug": "leave-policies",
        "title": "Leave Policy",
        "category": "Leave Policy",
        "summary": "Paid leave entitlements, eligibility criteria, and leave request procedures for full-time and probationary staff.",
        "details": {
            "leave_types": [
                {"name": "Casual Leave", "allowance": "12 Days / Calendar Year"},
                {"name": "Sick Leave", "allowance": "10 Days / Calendar Year"},
                {"name": "Annual Leave", "allowance": "20 Days / Calendar Year"},
                {"name": "Maternity & Paternity Leave", "allowance": "16 Weeks / 4 Weeks Paid"},
            ]
        },
    },
    "holidays": {
        "slug": "holidays",
        "title": "Holidays",
        "category": "Holidays",
        "summary": "Official 2026–2027 corporate holiday calendar, early closures, and floating holidays.",
        "details": {
            "holidays": [
                {"name": "Christmas Day", "date": "Dec 25, 2026", "type": "public"},
                {"name": "New Year’s Day", "date": "Jan 1, 2027", "type": "public"},
                {"name": "Martin Luther King Jr. Day", "date": "Jan 18, 2027", "type": "floating"},
                {"name": "Memorial Day", "date": "May 31, 2027", "type": "public"},
            ]
        },
    },
    "working-hours-holidays": {
        "slug": "working-hours-holidays",
        "title": "Working Hours & Holidays",
        "category": "Working Hours and Attendance",
        "summary": "Combined office timings, break schedule, and official company holidays.",
        "details": {
            "office_hours": "9:00 AM – 6:00 PM",
            "core_hours": "10:00 AM – 4:00 PM",
            "working_days": "Monday – Friday",
            "break_timings": "1:00 PM – 2:00 PM",
            "shifts": "General (9–6) & Global (12–9)",
        },
    },
    "employee-benefits": {
        "slug": "employee-benefits",
        "title": "Employee Benefits and Insurance",
        "category": "Employee Benefits and Insurance",
        "summary": "Group health insurance, commuter and internet allowances, $1,200 annual learning stipend, and wellness support.",
        "details": {
            "benefits": [
                "Health Insurance (employee + up to 3 dependents)",
                "Allowances (commuter $150/mo, internet $60/mo, meal vouchers)",
                "Training Opportunities ($1,200/yr L&D budget)",
                "Career Development & Mentorship",
                "Employee Welfare (24/7 EAP & gym subsidy)",
                "Organizational Benefits (4% retirement match)",
            ]
        },
    },
    "payroll": {
        "slug": "payroll",
        "title": "Payroll and Tax Information",
        "category": "Payroll and Tax Information",
        "summary": "Informational overview of sample salary structure, monthly payroll cycle, payslip guidelines, and statutory deductions.",
        "details": {
            "informational_only": True,
            "payment_cycle": "Last working day of each month; payslips available on the 1st of the next month.",
            "support_email": "payroll-help@company.com",
        },
    },
    "dress-code": {
        "slug": "dress-code",
        "title": "General HR Policies",
        "category": "General HR Policies",
        "summary": "Smart-casual office attire Monday–Friday, business formal for external client meetings, and required safety wear in lab zones.",
        "details": {},
    },
    "joining-procedures": {
        "slug": "joining-procedures",
        "title": "Joining and Resignation",
        "category": "Joining and Resignation",
        "summary": "Day-1 onboarding checklist, Building A reception ID badge pickup, IT setup in Suite 210, and orientation.",
        "details": {},
    },
    "resignation-procedures": {
        "slug": "resignation-procedures",
        "title": "Joining and Resignation",
        "category": "Joining and Resignation",
        "summary": "Notice period requirements, IT asset handover, exit interviews, and final settlement timeline.",
        "details": {},
    },
    "complaint-support": {
        "slug": "complaint-support",
        "title": "Workplace Complaints and POSH",
        "category": "Workplace Complaints and POSH",
        "summary": "Confidential grievance reporting steps and HR escalation channels (never collected via public web forms).",
        "details": {
            "grievance_email": "hr-grievance@company.com",
            "hotline": "+1 (555) 234-8999",
            "office": "Building A, Suite 405",
        },
    },
    "general-policies": {
        "slug": "general-policies",
        "title": "General HR Policies",
        "category": "General HR Policies",
        "summary": "Company HR portal directory, People Operations contacts, and published policy documents.",
        "details": {
            "hr_email": "hr-support@company.com",
            "hr_phone": "+1 (555) 234-8910 · Ext. 400",
            "hr_office": "Building A, Floor 4 · Suite 402",
            "hr_hours": "Mon–Fri, 9:00 AM – 5:30 PM",
        },
    },
}


@router.get("")
def list_hr_information(db: Session = Depends(get_db)):
    docs = db.query(Document).filter(Document.status == "Published").all()
    faqs = db.query(FAQ).all()
    return {
        "categories": list(HR_TOPICS.values()),
        "published_documents": [
            {
                "id": d.id,
                "title": d.title,
                "filename": d.filename,
                "category": d.category,
                "upload_date": d.upload_date.strftime("%b %d, %Y") if d.upload_date else "",
            }
            for d in docs
        ],
        "total_faqs": len(faqs),
    }


@router.get("/{topic_slug}")
def get_hr_topic(topic_slug: str, db: Session = Depends(get_db)):
    topic = HR_TOPICS.get(topic_slug.lower())
    if not topic:
        raise HTTPException(status_code=404, detail="HR information topic not found.")

    category_name = normalize_category(topic["category"])
    related_docs = (
        db.query(Document)
        .filter(Document.category == category_name, Document.status == "Published")
        .all()
    )
    related_faqs = [
        f for f in db.query(FAQ).all() if normalize_category(f.category) == category_name
    ]

    return {
        **topic,
        "documents": [
            {
                "id": d.id,
                "title": d.title,
                "filename": d.filename,
                "description": d.description,
                "upload_date": d.upload_date.strftime("%b %d, %Y") if d.upload_date else "",
            }
            for d in related_docs
        ],
        "faqs": [
            {
                "id": f.id,
                "question": f.question,
                "answer": f.answer,
                "category": f.category,
            }
            for f in related_faqs
        ],
    }
