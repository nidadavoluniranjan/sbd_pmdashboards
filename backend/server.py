from fastapi import FastAPI, APIRouter, HTTPException, Query
from fastapi.responses import StreamingResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
import io
import csv
import random
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone, timedelta, date

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI(title="PM Reporting API")
api_router = APIRouter(prefix="/api")


# ============== Models ==============
class Feature(BaseModel):
    model_config = ConfigDict(extra="ignore")
    feature_id: int
    feature_name: str
    description: Optional[str] = ""
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


class Stakeholder(BaseModel):
    model_config = ConfigDict(extra="ignore")
    stakeholder_id: int
    stakeholder_name: str
    department: str
    email: str
    phone: str
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


class Resource(BaseModel):
    model_config = ConfigDict(extra="ignore")
    employee_id: int
    employee_name: str
    role: str
    salary: float
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


class Task(BaseModel):
    model_config = ConfigDict(extra="ignore")
    task_id: int
    task_name: str
    description: Optional[str] = ""
    status: str  # Todo, In Progress, Done, Blocked
    priority: str  # Low, Medium, High, Critical
    start_date: str
    end_date: str
    employee_id: int
    stakeholder_id: int
    feature_id: int
    estimated_hours: float
    actual_hours: float
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


class TaskResource(BaseModel):
    model_config = ConfigDict(extra="ignore")
    task_id: int
    employee_id: int


class ProjectTracker(BaseModel):
    model_config = ConfigDict(extra="ignore")
    task_id: int
    project_name: str
    issue_type: str  # Story, Bug, Task, Epic
    issue_key: str
    summary: str
    assignee: str
    reporter: str
    status: str
    created_date: str
    updated_date: str
    story_points: float
    request_count: float
    stakeholder: str
    stakeholder_email_id: str


# ============== Helpers ==============
def clean(doc):
    if doc is None:
        return None
    doc.pop('_id', None)
    return doc


async def fetch_all(coll, query=None):
    docs = await db[coll].find(query or {}, {"_id": 0}).to_list(10000)
    return docs


# ============== Seed Data ==============
FEATURES_DATA = [
    (1, "Authentication & SSO", "User login, OAuth, SSO integration"),
    (2, "Payments & Billing", "Stripe integration, invoices, subscriptions"),
    (3, "Reporting Dashboard", "Analytics dashboards and exports"),
    (4, "Notifications", "Email, SMS, push notification system"),
    (5, "Search & Filters", "Global search, advanced filters"),
    (6, "Admin Console", "Internal admin tools, user management"),
    (7, "Mobile App", "iOS and Android native apps"),
    (8, "API Gateway", "Public REST API and rate limiting"),
    (9, "Data Pipeline", "ETL, warehouse sync, data quality"),
    (10, "AI Assistant", "LLM-powered suggestions and chat"),
]

STAKEHOLDERS_DATA = [
    (1, "Priya Sharma", "Product", "priya.sharma@acme.com", "+91-9810011001"),
    (2, "John Carter", "Engineering", "john.carter@acme.com", "+1-415-555-0101"),
    (3, "Emily Zhang", "Design", "emily.zhang@acme.com", "+1-415-555-0102"),
    (4, "Rahul Verma", "Finance", "rahul.verma@acme.com", "+91-9810011003"),
    (5, "Sara Müller", "Marketing", "sara.muller@acme.com", "+49-30-555-0104"),
    (6, "David Kim", "Operations", "david.kim@acme.com", "+1-415-555-0105"),
    (7, "Aisha Khan", "Customer Success", "aisha.khan@acme.com", "+971-555-0106"),
]

RESOURCES_DATA = [
    (101, "Anita Desai", "Senior Backend Engineer", 145000),
    (102, "Ben Thompson", "Frontend Engineer", 110000),
    (103, "Carlos Rivera", "DevOps Engineer", 130000),
    (104, "Diana Wu", "Data Engineer", 125000),
    (105, "Ethan Brown", "Mobile Engineer", 115000),
    (106, "Farah Ahmed", "QA Engineer", 90000),
    (107, "Greg Patel", "Tech Lead", 175000),
    (108, "Hana Suzuki", "UX Designer", 105000),
    (109, "Ivan Petrov", "ML Engineer", 155000),
    (110, "Jasmine Lopez", "Product Designer", 100000),
    (111, "Kevin O'Neill", "Junior Backend Engineer", 75000),
    (112, "Lina Costa", "Engineering Manager", 190000),
    (113, "Manish Iyer", "SRE", 135000),
    (114, "Nora Becker", "Frontend Engineer", 108000),
    (115, "Omar Hassan", "Backend Engineer", 120000),
]

STATUSES = ["Todo", "In Progress", "Done", "Blocked"]
PRIORITIES = ["Low", "Medium", "High", "Critical"]
ISSUE_TYPES = ["Story", "Bug", "Task", "Epic"]
PROJECTS = ["ACME-Core", "ACME-Mobile", "ACME-Platform"]


def generate_seed():
    random.seed(42)
    features = [Feature(feature_id=f[0], feature_name=f[1], description=f[2]).model_dump() for f in FEATURES_DATA]
    stakeholders = [Stakeholder(stakeholder_id=s[0], stakeholder_name=s[1], department=s[2], email=s[3], phone=s[4]).model_dump() for s in STAKEHOLDERS_DATA]
    resources = [Resource(employee_id=r[0], employee_name=r[1], role=r[2], salary=r[3]).model_dump() for r in RESOURCES_DATA]

    tasks = []
    task_resources = []
    project_tracker = []

    base = datetime(2025, 1, 1)
    for tid in range(1, 121):  # 120 tasks
        feat = random.choice(features)
        sth = random.choice(stakeholders)
        primary_emp = random.choice(resources)
        start_offset = random.randint(0, 300)
        duration = random.randint(2, 28)
        start = base + timedelta(days=start_offset)
        end = start + timedelta(days=duration)
        est = round(random.uniform(8, 80), 1)
        actual_factor = random.uniform(0.6, 1.5)
        actual = round(est * actual_factor, 1)
        status = random.choices(STATUSES, weights=[20, 25, 45, 10])[0]
        priority = random.choices(PRIORITIES, weights=[20, 40, 30, 10])[0]

        task = Task(
            task_id=tid,
            task_name=f"{feat['feature_name']} - Task #{tid}",
            description=f"Work item for {feat['feature_name']} owned by {sth['stakeholder_name']}",
            status=status,
            priority=priority,
            start_date=start.date().isoformat(),
            end_date=end.date().isoformat(),
            employee_id=primary_emp['employee_id'],
            stakeholder_id=sth['stakeholder_id'],
            feature_id=feat['feature_id'],
            estimated_hours=est,
            actual_hours=actual,
        ).model_dump()
        tasks.append(task)

        # Task resources (1-3 employees)
        assigned = random.sample(resources, k=random.randint(1, 3))
        if primary_emp not in assigned:
            assigned.append(primary_emp)
        for emp in assigned:
            task_resources.append({"task_id": tid, "employee_id": emp['employee_id']})

        # Project tracker (JIRA)
        proj = random.choice(PROJECTS)
        itype = random.choices(ISSUE_TYPES, weights=[40, 25, 30, 5])[0]
        pt = ProjectTracker(
            task_id=tid,
            project_name=proj,
            issue_type=itype,
            issue_key=f"{proj.split('-')[1][:3].upper()}-{1000+tid}",
            summary=task['task_name'],
            assignee=primary_emp['employee_name'],
            reporter=sth['stakeholder_name'],
            status=status,
            created_date=start.date().isoformat(),
            updated_date=end.date().isoformat(),
            story_points=random.choice([1, 2, 3, 5, 8, 13]),
            request_count=random.randint(1, 8),
            stakeholder=sth['stakeholder_name'],
            stakeholder_email_id=sth['email'],
        ).model_dump()
        project_tracker.append(pt)

    return features, stakeholders, resources, tasks, task_resources, project_tracker


@api_router.post("/seed")
async def seed_db(force: bool = True):
    if force:
        await db.features.delete_many({})
        await db.stakeholders.delete_many({})
        await db.resources.delete_many({})
        await db.tasks.delete_many({})
        await db.task_resources.delete_many({})
        await db.project_tracker.delete_many({})

    features, stakeholders, resources, tasks, task_resources, project_tracker = generate_seed()
    await db.features.insert_many(features)
    await db.stakeholders.insert_many(stakeholders)
    await db.resources.insert_many(resources)
    await db.tasks.insert_many(tasks)
    await db.task_resources.insert_many(task_resources)
    await db.project_tracker.insert_many(project_tracker)

    return {
        "ok": True,
        "counts": {
            "features": len(features),
            "stakeholders": len(stakeholders),
            "resources": len(resources),
            "tasks": len(tasks),
            "task_resources": len(task_resources),
            "project_tracker": len(project_tracker),
        }
    }


# ============== Auto-seed on startup if empty ==============
@app.on_event("startup")
async def auto_seed():
    count = await db.tasks.count_documents({})
    if count == 0:
        await seed_db(force=True)
        logging.info("Auto-seeded database")


# ============== CRUD list endpoints ==============
@api_router.get("/features")
async def list_features():
    return await fetch_all("features")


@api_router.get("/stakeholders")
async def list_stakeholders():
    return await fetch_all("stakeholders")


@api_router.get("/resources")
async def list_resources():
    return await fetch_all("resources")


@api_router.get("/tasks")
async def list_tasks(
    feature_id: Optional[int] = None,
    stakeholder_id: Optional[int] = None,
    employee_id: Optional[int] = None,
    status: Optional[str] = None,
    priority: Optional[str] = None,
):
    q: Dict[str, Any] = {}
    if feature_id is not None:
        q["feature_id"] = feature_id
    if stakeholder_id is not None:
        q["stakeholder_id"] = stakeholder_id
    if employee_id is not None:
        q["employee_id"] = employee_id
    if status:
        q["status"] = status
    if priority:
        q["priority"] = priority
    return await fetch_all("tasks", q)


@api_router.get("/project-tracker")
async def list_project_tracker(project_name: Optional[str] = None, issue_type: Optional[str] = None, status: Optional[str] = None):
    q: Dict[str, Any] = {}
    if project_name:
        q["project_name"] = project_name
    if issue_type:
        q["issue_type"] = issue_type
    if status:
        q["status"] = status
    return await fetch_all("project_tracker", q)


@api_router.get("/task-resources")
async def list_task_resources():
    return await fetch_all("task_resources")


# ============== Analytics ==============
def hourly_rate(salary: float) -> float:
    # Assume 2080 working hours/year
    return salary / 2080.0


@api_router.get("/analytics/overview")
async def analytics_overview():
    tasks = await fetch_all("tasks")
    resources = await fetch_all("resources")
    pt = await fetch_all("project_tracker")

    total_tasks = len(tasks)
    done = sum(1 for t in tasks if t["status"] == "Done")
    in_progress = sum(1 for t in tasks if t["status"] == "In Progress")
    blocked = sum(1 for t in tasks if t["status"] == "Blocked")
    todo = sum(1 for t in tasks if t["status"] == "Todo")
    completion_pct = round((done / total_tasks * 100) if total_tasks else 0, 1)

    total_estimated = sum(t["estimated_hours"] for t in tasks)
    total_actual = sum(t["actual_hours"] for t in tasks)

    # Resource lookup
    rmap = {r["employee_id"]: r for r in resources}
    total_cost = 0.0
    for t in tasks:
        emp = rmap.get(t["employee_id"])
        if emp:
            total_cost += hourly_rate(emp["salary"]) * t["actual_hours"]

    total_salary = sum(r["salary"] for r in resources)
    total_story_points = sum(p["story_points"] for p in pt)

    # On-time delivery (Done tasks where actual <= estimated)
    done_tasks = [t for t in tasks if t["status"] == "Done"]
    on_time = sum(1 for t in done_tasks if t["actual_hours"] <= t["estimated_hours"])
    on_time_pct = round((on_time / len(done_tasks) * 100) if done_tasks else 0, 1)

    return {
        "total_tasks": total_tasks,
        "completion_pct": completion_pct,
        "status_breakdown": {"Done": done, "In Progress": in_progress, "Todo": todo, "Blocked": blocked},
        "total_estimated_hours": round(total_estimated, 1),
        "total_actual_hours": round(total_actual, 1),
        "total_project_cost": round(total_cost, 2),
        "total_annual_salary": round(total_salary, 2),
        "total_story_points": int(total_story_points),
        "on_time_delivery_pct": on_time_pct,
        "headcount": len(resources),
    }


@api_router.get("/analytics/status-distribution")
async def analytics_status_distribution():
    tasks = await fetch_all("tasks")
    counts: Dict[str, int] = {}
    for t in tasks:
        counts[t["status"]] = counts.get(t["status"], 0) + 1
    return [{"name": k, "value": v} for k, v in counts.items()]


@api_router.get("/analytics/priority-distribution")
async def analytics_priority_distribution():
    tasks = await fetch_all("tasks")
    counts: Dict[str, int] = {}
    for t in tasks:
        counts[t["priority"]] = counts.get(t["priority"], 0) + 1
    return [{"name": k, "value": v} for k, v in counts.items()]


@api_router.get("/analytics/features")
async def analytics_features():
    features = await fetch_all("features")
    tasks = await fetch_all("tasks")
    pt = await fetch_all("project_tracker")
    pt_by_task = {p["task_id"]: p for p in pt}

    out = []
    for f in features:
        ftasks = [t for t in tasks if t["feature_id"] == f["feature_id"]]
        total = len(ftasks)
        done = sum(1 for t in ftasks if t["status"] == "Done")
        story_pts = sum(pt_by_task.get(t["task_id"], {}).get("story_points", 0) for t in ftasks)
        done_story_pts = sum(pt_by_task.get(t["task_id"], {}).get("story_points", 0) for t in ftasks if t["status"] == "Done")
        est = sum(t["estimated_hours"] for t in ftasks)
        actual = sum(t["actual_hours"] for t in ftasks)
        out.append({
            "feature_id": f["feature_id"],
            "feature_name": f["feature_name"],
            "total_tasks": total,
            "done_tasks": done,
            "completion_pct": round((done / total * 100) if total else 0, 1),
            "story_points": int(story_pts),
            "done_story_points": int(done_story_pts),
            "estimated_hours": round(est, 1),
            "actual_hours": round(actual, 1),
        })
    out.sort(key=lambda x: -x["total_tasks"])
    return out


@api_router.get("/analytics/resources")
async def analytics_resources():
    resources = await fetch_all("resources")
    tasks = await fetch_all("tasks")
    task_resources = await fetch_all("task_resources")

    by_emp = {r["employee_id"]: {
        "employee_id": r["employee_id"],
        "employee_name": r["employee_name"],
        "role": r["role"],
        "salary": r["salary"],
        "assigned_tasks": 0,
        "done_tasks": 0,
        "estimated_hours": 0.0,
        "actual_hours": 0.0,
        "cost": 0.0,
    } for r in resources}

    # primary owner stats
    for t in tasks:
        ent = by_emp.get(t["employee_id"])
        if not ent:
            continue
        ent["assigned_tasks"] += 1
        if t["status"] == "Done":
            ent["done_tasks"] += 1
        ent["estimated_hours"] += t["estimated_hours"]
        ent["actual_hours"] += t["actual_hours"]
        ent["cost"] += hourly_rate(ent["salary"]) * t["actual_hours"]

    # collaboration count (from task_resources)
    collab_count: Dict[int, int] = {}
    for tr in task_resources:
        collab_count[tr["employee_id"]] = collab_count.get(tr["employee_id"], 0) + 1

    out = []
    for v in by_emp.values():
        v["estimated_hours"] = round(v["estimated_hours"], 1)
        v["actual_hours"] = round(v["actual_hours"], 1)
        v["cost"] = round(v["cost"], 2)
        v["collaborations"] = collab_count.get(v["employee_id"], 0)
        v["utilization_pct"] = round((v["actual_hours"] / v["estimated_hours"] * 100) if v["estimated_hours"] else 0, 1)
        out.append(v)
    out.sort(key=lambda x: -x["cost"])
    return out


@api_router.get("/analytics/stakeholders")
async def analytics_stakeholders():
    stakeholders = await fetch_all("stakeholders")
    tasks = await fetch_all("tasks")
    out = []
    for s in stakeholders:
        stasks = [t for t in tasks if t["stakeholder_id"] == s["stakeholder_id"]]
        done = sum(1 for t in stasks if t["status"] == "Done")
        out.append({
            "stakeholder_id": s["stakeholder_id"],
            "stakeholder_name": s["stakeholder_name"],
            "department": s["department"],
            "email": s["email"],
            "total_tasks": len(stasks),
            "done_tasks": done,
            "completion_pct": round((done / len(stasks) * 100) if stasks else 0, 1),
            "estimated_hours": round(sum(t["estimated_hours"] for t in stasks), 1),
            "actual_hours": round(sum(t["actual_hours"] for t in stasks), 1),
        })
    out.sort(key=lambda x: -x["total_tasks"])
    return out


@api_router.get("/analytics/departments")
async def analytics_departments():
    stakeholders = await fetch_all("stakeholders")
    tasks = await fetch_all("tasks")
    dept_map = {s["stakeholder_id"]: s["department"] for s in stakeholders}
    by_dept: Dict[str, Dict[str, Any]] = {}
    for t in tasks:
        dept = dept_map.get(t["stakeholder_id"], "Unknown")
        ent = by_dept.setdefault(dept, {"department": dept, "total_tasks": 0, "done_tasks": 0, "actual_hours": 0.0, "story_points": 0})
        ent["total_tasks"] += 1
        if t["status"] == "Done":
            ent["done_tasks"] += 1
        ent["actual_hours"] += t["actual_hours"]
    return list(by_dept.values())


@api_router.get("/analytics/jira")
async def analytics_jira():
    pt = await fetch_all("project_tracker")

    by_project: Dict[str, Dict[str, Any]] = {}
    by_issue_type: Dict[str, int] = {}
    by_status: Dict[str, int] = {}
    by_assignee: Dict[str, Dict[str, Any]] = {}

    for p in pt:
        proj = p["project_name"]
        bp = by_project.setdefault(proj, {"project_name": proj, "issues": 0, "story_points": 0, "done": 0})
        bp["issues"] += 1
        bp["story_points"] += p["story_points"]
        if p["status"] == "Done":
            bp["done"] += 1

        by_issue_type[p["issue_type"]] = by_issue_type.get(p["issue_type"], 0) + 1
        by_status[p["status"]] = by_status.get(p["status"], 0) + 1

        ba = by_assignee.setdefault(p["assignee"], {"assignee": p["assignee"], "issues": 0, "story_points": 0, "done": 0})
        ba["issues"] += 1
        ba["story_points"] += p["story_points"]
        if p["status"] == "Done":
            ba["done"] += 1

    return {
        "by_project": list(by_project.values()),
        "by_issue_type": [{"name": k, "value": v} for k, v in by_issue_type.items()],
        "by_status": [{"name": k, "value": v} for k, v in by_status.items()],
        "by_assignee": sorted(by_assignee.values(), key=lambda x: -x["issues"])[:15],
    }


@api_router.get("/analytics/timeline")
async def analytics_timeline():
    tasks = await fetch_all("tasks")
    features = await fetch_all("features")
    fmap = {f["feature_id"]: f["feature_name"] for f in features}

    # Monthly completion trend
    by_month: Dict[str, Dict[str, int]] = {}
    for t in tasks:
        m = t["end_date"][:7]  # YYYY-MM
        ent = by_month.setdefault(m, {"month": m, "completed": 0, "started": 0})
        if t["status"] == "Done":
            ent["completed"] += 1
        sm = t["start_date"][:7]
        ent2 = by_month.setdefault(sm, {"month": sm, "completed": 0, "started": 0})
        ent2["started"] += 1

    monthly = sorted(by_month.values(), key=lambda x: x["month"])

    # Gantt-style: per-task spans (limit to recent for performance)
    gantt = []
    for t in sorted(tasks, key=lambda x: x["start_date"])[:60]:
        gantt.append({
            "task_id": t["task_id"],
            "task_name": t["task_name"],
            "feature": fmap.get(t["feature_id"], ""),
            "start": t["start_date"],
            "end": t["end_date"],
            "status": t["status"],
            "priority": t["priority"],
        })

    return {"monthly": monthly, "gantt": gantt}


@api_router.get("/analytics/feature/{feature_id}/drilldown")
async def feature_drilldown(feature_id: int):
    feature = await db.features.find_one({"feature_id": feature_id}, {"_id": 0})
    if not feature:
        raise HTTPException(404, "Feature not found")
    tasks = await fetch_all("tasks", {"feature_id": feature_id})
    resources = await fetch_all("resources")
    stakeholders = await fetch_all("stakeholders")
    pt = await fetch_all("project_tracker")
    rmap = {r["employee_id"]: r for r in resources}
    smap = {s["stakeholder_id"]: s for s in stakeholders}
    ptmap = {p["task_id"]: p for p in pt}

    enriched = []
    for t in tasks:
        emp = rmap.get(t["employee_id"], {})
        s = smap.get(t["stakeholder_id"], {})
        p = ptmap.get(t["task_id"], {})
        cost = hourly_rate(emp.get("salary", 0)) * t["actual_hours"]
        enriched.append({
            **t,
            "employee_name": emp.get("employee_name", ""),
            "employee_role": emp.get("role", ""),
            "stakeholder_name": s.get("stakeholder_name", ""),
            "department": s.get("department", ""),
            "issue_key": p.get("issue_key", ""),
            "issue_type": p.get("issue_type", ""),
            "story_points": p.get("story_points", 0),
            "cost": round(cost, 2),
        })
    return {"feature": feature, "tasks": enriched}


# ============== CSV Export ==============
def to_csv_response(rows: List[Dict[str, Any]], filename: str):
    if not rows:
        rows = [{"info": "no data"}]
    output = io.StringIO()
    writer = csv.DictWriter(output, fieldnames=list(rows[0].keys()))
    writer.writeheader()
    writer.writerows(rows)
    output.seek(0)
    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": f"attachment; filename={filename}.csv"}
    )


@api_router.get("/export/{entity}")
async def export_entity(entity: str):
    valid = {"tasks", "resources", "stakeholders", "features", "project_tracker", "task_resources"}
    if entity not in valid:
        raise HTTPException(400, f"Invalid entity. Use one of {valid}")
    rows = await fetch_all(entity)
    return to_csv_response(rows, entity)


@api_router.get("/")
async def root():
    return {"service": "PM Reporting API", "status": "ok"}


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
