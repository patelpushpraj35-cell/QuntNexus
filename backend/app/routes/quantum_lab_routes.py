from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Dict, Any

from app.database import get_db
from app.models import User, QuantumExperiment, UserAchievement, Achievement
from app.schemas import CircuitRunRequest, CodeRunRequest, CircuitRunResponse
from app.quantum.simulator import (
    run_circuit_simulation, parse_and_simulate_qasm, execute_python_quantum_code, PREBUILT_EXPERIMENTS
)
from app.auth import get_current_user

router = APIRouter(prefix="/api/quantum-lab", tags=["Quantum Lab"])
execute_router = APIRouter(prefix="/api/quantum", tags=["Controlled Quantum Execution"])

@execute_router.post("/execute")
def execute_alias(req: CodeRunRequest, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if req.language.lower() == "qasm":
        result = parse_and_simulate_qasm(req.code, shots=req.shots)
    else:
        result = execute_python_quantum_code(req.code, shots=req.shots)
    return result

@router.post("/run-circuit")
def run_circuit(req: CircuitRunRequest, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    try:
        gates_list = [g.dict() for g in req.gates]
        result = run_circuit_simulation(num_qubits=req.num_qubits, gates=gates_list, shots=req.shots)
        
        # Check if user unlocked Circuit Builder badge (if running a multi-qubit circuit with CNOT)
        has_cnot = any(g.get("type", "").upper() == "CNOT" for g in gates_list)
        if has_cnot and req.num_qubits >= 2:
            badge = db.query(Achievement).filter(Achievement.badge_key == "circuit_builder").first()
            if badge:
                existing = db.query(UserAchievement).filter(
                    UserAchievement.user_id == current_user.id,
                    UserAchievement.achievement_id == badge.id
                ).first()
                if not existing:
                    db.add(UserAchievement(user_id=current_user.id, achievement_id=badge.id))
                    if current_user.profile:
                        current_user.profile.xp += badge.xp_reward
                    db.commit()
                    
        return result
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Circuit execution error: {str(e)}")


@router.post("/run-code")
def run_code(req: CodeRunRequest, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    try:
        if req.language.lower() == "qasm":
            result = parse_and_simulate_qasm(req.code, shots=req.shots)
        else:
            result = execute_python_quantum_code(req.code, shots=req.shots)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Code execution error: {str(e)}")
    if not result.get("success"):
        raise HTTPException(status_code=400, detail=result.get("error", "Code execution failed."))
    if current_user.profile:
        current_user.profile.xp += 10
        db.commit()
    return result


@router.get("/experiments/prebuilt")
def get_prebuilt_experiments():
    return PREBUILT_EXPERIMENTS


@router.get("/experiments/my")
def get_my_experiments(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    exps = db.query(QuantumExperiment).filter(
        QuantumExperiment.user_id == current_user.id
    ).order_by(QuantumExperiment.updated_at.desc()).all()
    
    return [
        {
            "id": e.id,
            "title": e.title,
            "description": e.description,
            "circuit_json": e.circuit_json,
            "qasm_code": e.qasm_code,
            "python_code": e.python_code,
            "updated_at": e.updated_at
        }
        for e in exps
    ]


@router.post("/experiments/save")
def save_experiment(
    data: Dict[str, Any],
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    title = data.get("title", "Untitled Quantum Circuit")
    desc = data.get("description", "")
    circuit_json = data.get("circuit_json")
    qasm_code = data.get("qasm_code")
    python_code = data.get("python_code")
    
    exp = QuantumExperiment(
        user_id=current_user.id,
        title=title,
        description=desc,
        circuit_json=circuit_json,
        qasm_code=qasm_code,
        python_code=python_code
    )
    db.add(exp)
    db.commit()
    db.refresh(exp)
    return {"success": True, "id": exp.id, "message": "Quantum experiment saved to your profile"}
