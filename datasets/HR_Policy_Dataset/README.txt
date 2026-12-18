HR POLICY DATASET - README

Included:
1. Payroll and Overtime policy (.txt)
2. Employee Benefits policy (.txt)
3. Working Hours and Attendance policy (.txt)
4. Holidays and Sick Leave policy (.txt)
5. HR FAQ dataset (.json)
6. Dataset metadata (.json)

Suggested RAG ingestion:
- Treat each document as a separate source.
- Split by headings/sections, keeping section titles with each chunk.
- Suggested chunk size: 400-700 tokens with 50-100 token overlap (tune for your embedding model).
- Store metadata: document_id, title, category, jurisdiction, document_type, status, version, section, and page/section reference.
- Keep sample_fictional_policy clearly marked in metadata.
- Do not merge these sample policies with the US handbook as if they were one employer's approved policy.
- If policies conflict, prefer the latest admin-approved company policy; otherwise tell the user the source is unclear and refer to HR.

Before real deployment:
- Replace illustrative values with the actual employer's approved policy.
- Have qualified HR/legal/payroll reviewers verify current Indian and Tamil Nadu requirements.
- Never use this demo data to decide individual salary, leave balance, statutory eligibility, or legal rights.
