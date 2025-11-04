from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

invoices = [
    {"vendor": "Shree Traders", "gstin": "27AABCT1234F1Z2", "invoice_no": "INV001", "amount": 5000, "tax": 900, "date": "2025-10-10"},
    {"vendor": "Star Electronics", "gstin": "27AACCE5678H1Z1", "invoice_no": "INV002", "amount": 8000, "tax": 1440, "date": "2025-10-12"},
    {"vendor": "Nova Supplies", "gstin": "27AAJCN9999G1Z5", "invoice_no": "INV003", "amount": 4000, "tax": 720, "date": "2025-10-14"},
]

gstr2b = [
    {"gstin": "27AABCT1234F1Z2", "invoice_no": "INV001", "tax": 900, "status": "filed"},
    {"gstin": "27AACCE5678H1Z1", "invoice_no": "INV002", "tax": 1200, "status": "filed"},
]

def reconcile_data(invoices, gstr2b):
    matched, mismatched, missing = [], [], []
    gstr_map = {(x["gstin"], x["invoice_no"]): x for x in gstr2b}
    for inv in invoices:
        key = (inv["gstin"], inv["invoice_no"])
        if key not in gstr_map:
            missing.append({**inv, "reason": "Vendor has not filed GSTR-1 yet."})
        else:
            g2b = gstr_map[key]
            if inv["tax"] != g2b["tax"]:
                mismatched.append({**inv, "reason": "Mismatch in tax amount between invoice and GSTR-2B."})
            else:
                matched.append({**inv, "reason": "ITC eligible - invoice matched successfully."})
    eligible_itc = sum(i["tax"] for i in matched)
    ineligible_itc = sum(i["tax"] for i in mismatched + missing)
    return {
        "summary": {
            "eligible_itc": eligible_itc,
            "ineligible_itc": ineligible_itc,
            "total_invoices": len(invoices)
        },
        "details": matched + mismatched + missing
    }

@app.get("/reconcile")
def get_reconciliation():
    return reconcile_data(invoices, gstr2b)
