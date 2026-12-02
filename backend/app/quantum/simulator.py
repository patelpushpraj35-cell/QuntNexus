import cmath
import math
import numpy as np
import time
import io
import sys
import ast
import re
from typing import Dict, List, Any, Optional, Tuple

class QuantumSimulator:
    """
    High-fidelity Quantum Circuit and Statevector Simulator.
    Supports unitary matrix evolution, multi-qubit tensor products, and measurement sampling.
    """

    # Single-qubit standard unitary matrices
    GATES = {
        'I': np.array([[1, 0], [0, 1]], dtype=complex),
        'X': np.array([[0, 1], [1, 0]], dtype=complex),
        'Y': np.array([[0, -1j], [1j, 0]], dtype=complex),
        'Z': np.array([[1, 0], [0, -1]], dtype=complex),
        'H': (1.0 / np.sqrt(2)) * np.array([[1, 1], [1, -1]], dtype=complex),
        'S': np.array([[1, 0], [0, 1j]], dtype=complex),
        'T': np.array([[1, 0], [0, np.exp(1j * np.pi / 4)]], dtype=complex),
    }

    def __init__(self, num_qubits: int = 2):
        self.num_qubits = max(1, min(6, num_qubits))
        self.dim = 1 << self.num_qubits
        self.state = np.zeros(self.dim, dtype=complex)
        self.state[0] = 1.0  # Initialized to |00...0>
        self.measured_qubits: List[int] = []

    def reset(self):
        self.state = np.zeros(self.dim, dtype=complex)
        self.state[0] = 1.0
        self.measured_qubits = []

    def apply_single_gate(self, gate_name: str, target: int):
        if target < 0 or target >= self.num_qubits:
            raise ValueError(f"Invalid target qubit {target} for {self.num_qubits}-qubit circuit")
        
        gate_matrix = self.GATES.get(gate_name.upper())
        if gate_matrix is None:
            raise ValueError(f"Unsupported single-qubit gate: {gate_name}")

        # Construct full 2^N x 2^N operator using Kronecker products
        # Convention: Qubit 0 is MSB or LSB. Let's use Qubit 0 = LSB
        op = np.array([[1]], dtype=complex)
        for q in range(self.num_qubits - 1, -1, -1):
            if q == target:
                op = np.kron(op, gate_matrix)
            else:
                op = np.kron(op, self.GATES['I'])
        self.state = op @ self.state

    def apply_cnot(self, control: int, target: int):
        if control == target or control < 0 or control >= self.num_qubits or target < 0 or target >= self.num_qubits:
            raise ValueError(f"Invalid CNOT control {control} and target {target}")
        
        # Build CNOT operator
        # |0><0|_c (x) I_t + |1><1|_c (x) X_t
        p0 = np.array([[1, 0], [0, 0]], dtype=complex)
        p1 = np.array([[0, 0], [0, 1]], dtype=complex)

        op0 = np.array([[1]], dtype=complex)
        op1 = np.array([[1]], dtype=complex)
        for q in range(self.num_qubits - 1, -1, -1):
            if q == control:
                op0 = np.kron(op0, p0)
                op1 = np.kron(op1, p1)
            elif q == target:
                op0 = np.kron(op0, self.GATES['I'])
                op1 = np.kron(op1, self.GATES['X'])
            else:
                op0 = np.kron(op0, self.GATES['I'])
                op1 = np.kron(op1, self.GATES['I'])
        
        cnot_op = op0 + op1
        self.state = cnot_op @ self.state

    def apply_swap(self, q1: int, q2: int):
        # SWAP = CNOT(q1, q2) * CNOT(q2, q1) * CNOT(q1, q2)
        self.apply_cnot(q1, q2)
        self.apply_cnot(q2, q1)
        self.apply_cnot(q1, q2)

    def calculate_bloch_vectors(self) -> List[Dict[str, float]]:
        """Compute the Bloch vector (x, y, z) for each individual qubit by tracing out others."""
        bloch_vectors = []
        for q in range(self.num_qubits):
            # Compute reduced density matrix rho_q for qubit q
            # Reshape state vector into tensor of rank num_qubits
            psi = self.state.reshape([2] * self.num_qubits)
            # Axes to trace out: all except (num_qubits - 1 - q)
            axis = self.num_qubits - 1 - q
            trace_axes = [i for i in range(self.num_qubits) if i != axis]
            
            # Density matrix rho = |psi><psi|
            rho = np.outer(self.state, np.conj(self.state))
            rho_tensor = rho.reshape([2] * (2 * self.num_qubits))
            
            # Partial trace
            rho_q = rho_tensor
            # Stepwise trace out each pair of indices
            # For small N <= 5, trace directly:
            reduced = np.zeros((2, 2), dtype=complex)
            for i in range(2):
                for j in range(2):
                    val = 0.0 + 0.0j
                    for idx in range(self.dim):
                        # check if bit q in idx is i
                        if ((idx >> q) & 1) == i:
                            # pair with idx where bit q is j
                            idx_j = (idx & ~(1 << q)) | (j << q)
                            val += self.state[idx] * np.conj(self.state[idx_j])
                    reduced[i, j] = val

            # Expectation values <X> = Tr(rho * X), <Y> = Tr(rho * Y), <Z> = Tr(rho * Z)
            x_val = float(np.real(np.trace(reduced @ self.GATES['X'])))
            y_val = float(np.real(np.trace(reduced @ self.GATES['Y'])))
            z_val = float(np.real(np.trace(reduced @ self.GATES['Z'])))
            
            # Round for clean display
            bloch_vectors.append({
                "qubit": q,
                "x": round(x_val, 4),
                "y": round(y_val, 4),
                "z": round(z_val, 4),
                "theta": round(float(math.acos(max(-1.0, min(1.0, z_val)))), 4),
                "phi": round(float(math.atan2(y_val, x_val if abs(x_val) > 1e-6 else 1e-6)), 4)
            })
        return bloch_vectors

    def get_probabilities(self) -> Dict[str, float]:
        probs = np.abs(self.state) ** 2
        result = {}
        for idx in range(self.dim):
            # Binary string representation, e.g. "01" (q1 q0)
            bit_str = format(idx, f'0{self.num_qubits}b')
            if probs[idx] > 1e-6:
                result[bit_str] = round(float(probs[idx]), 4)
            else:
                result[bit_str] = 0.0
        return result

    def sample_counts(self, shots: int = 1024) -> Dict[str, int]:
        probs = np.abs(self.state) ** 2
        # Normalize in case of tiny numerical drift
        probs = probs / np.sum(probs)
        samples = np.random.choice(self.dim, size=shots, p=probs)
        unique, counts = np.unique(samples, return_counts=True)
        counts_dict = {format(i, f'0{self.num_qubits}b'): 0 for i in range(self.dim)}
        for val, count in zip(unique, counts):
            counts_dict[format(val, f'0{self.num_qubits}b')] = int(count)
        # Filter to states with >0 counts for cleaner display
        return {k: v for k, v in counts_dict.items() if v > 0}

    def get_statevector_data(self) -> List[Dict[str, Any]]:
        data = []
        for idx in range(self.dim):
            amp = self.state[idx]
            mag = float(np.abs(amp))
            phase = float(np.angle(amp))
            data.append({
                "basis_state": f"|{format(idx, f'0{self.num_qubits}b')}>",
                "real": round(float(np.real(amp)), 4),
                "imag": round(float(np.imag(amp)), 4),
                "magnitude": round(mag, 4),
                "phase_rad": round(phase, 4),
                "probability": round(mag ** 2, 4)
            })
        return data

    def generate_ascii_circuit(self, gates: List[Dict[str, Any]]) -> str:
        """Render a clean text-based circuit wire diagram."""
        wires = [f"q_{i}: ──" for i in range(self.num_qubits)]
        
        # Sort gates by step
        sorted_gates = sorted(gates, key=lambda g: (g.get('step', 0), g.get('target', 0)))
        
        steps: Dict[int, List[Dict[str, Any]]] = {}
        for g in sorted_gates:
            s = g.get('step', 0)
            if s not in steps:
                steps[s] = []
            steps[s].append(g)
            
        for s in sorted(steps.keys()):
            step_gates = steps[s]
            col_width = 7
            for q in range(self.num_qubits):
                # Check what is happening on qubit q at this step
                g_on_q = next((g for g in step_gates if g.get('target') == q or g.get('control') == q), None)
                if not g_on_q:
                    wires[q] += "─" * col_width
                else:
                    g_type = g_on_q.get('type', '').upper()
                    if g_type == 'CNOT':
                        if g_on_q.get('control') == q:
                            wires[q] += "───●───"
                        else:
                            wires[q] += "───⊕───"
                    elif g_type == 'SWAP':
                        wires[q] += "───✕───"
                    elif g_type == 'M':
                        wires[q] += "──[M]──"
                    else:
                        wires[q] += f"──[{g_type}]──"
        
        for q in range(self.num_qubits):
            wires[q] += "── [End]"
        return "\n".join(wires)


def run_circuit_simulation(num_qubits: int, gates: List[Dict[str, Any]], shots: int = 1024) -> Dict[str, Any]:
    t0 = time.time()
    if type(num_qubits) is not int or not 1 <= num_qubits <= 5:
        raise ValueError("Circuit must contain between 1 and 5 qubits.")
    if type(shots) is not int or not 100 <= shots <= 8192:
        raise ValueError("Shots must be an integer between 100 and 8192.")
    if len(gates) > 100:
        raise ValueError("Circuit is limited to 100 gate operations.")

    allowed_gates = {"X", "Y", "Z", "H", "S", "T", "CNOT", "SWAP", "M"}
    for gate in gates:
        gate_type = str(gate.get("type", "")).upper()
        target = gate.get("target")
        step = gate.get("step")
        if gate_type not in allowed_gates:
            raise ValueError(f"Unsupported gate: {gate_type or '(empty)'}")
        if type(target) is not int or not 0 <= target < num_qubits:
            raise ValueError(f"Invalid target qubit for gate {gate_type}.")
        if type(step) is not int or step < 0:
            raise ValueError("Gate step must be a non-negative integer.")
        if gate_type in {"CNOT", "SWAP"}:
            control = gate.get("control")
            if type(control) is not int or not 0 <= control < num_qubits or control == target:
                raise ValueError(f"Invalid control qubit for gate {gate_type}.")

    sim = QuantumSimulator(num_qubits=num_qubits)
    
    # Sort gates by step
    sorted_gates = sorted(gates, key=lambda g: g.get('step', 0))
    for g in sorted_gates:
        g_type = g.get('type', '').upper()
        target = g.get('target', 0)
        control = g.get('control')
        
        if g_type in ['X', 'Y', 'Z', 'H', 'S', 'T']:
            sim.apply_single_gate(g_type, target)
        elif g_type == 'CNOT':
            sim.apply_cnot(control, target)
        elif g_type == 'SWAP':
            sim.apply_swap(control, target)
        elif g_type == 'M':
            sim.measured_qubits.append(target)
            
    probabilities = sim.get_probabilities()
    counts = sim.sample_counts(shots=shots)
    statevector = sim.get_statevector_data()
    bloch = sim.calculate_bloch_vectors()
    circuit_ascii = sim.generate_ascii_circuit(gates)
    
    elapsed = (time.time() - t0) * 1000.0
    return {
        "success": True,
        "counts": counts,
        "probabilities": probabilities,
        "statevector": statevector,
        "bloch_vectors": bloch,
        "circuit_ascii": circuit_ascii,
        "execution_time_ms": round(elapsed, 2)
    }


def parse_and_simulate_qasm(qasm_string: str, shots: int = 1024) -> Dict[str, Any]:
    """Parse and simulate OpenQASM 2.0 quantum programs."""
    t0 = time.time()
    if not isinstance(qasm_string, str) or not qasm_string.strip():
        raise ValueError("Provide OpenQASM 2.0 code.")
    if len(qasm_string) > 20000:
        raise ValueError("QASM code exceeds the 20,000 character limit.")
    if type(shots) is not int or not 100 <= shots <= 8192:
        raise ValueError("Shots must be an integer between 100 and 8192.")

    lines = [
        line.split("//", 1)[0].strip()
        for line in qasm_string.splitlines()
        if line.split("//", 1)[0].strip()
    ]
    num_qubits = None
    quantum_register = None
    gates: List[Dict[str, Any]] = []
    step = 0

    for line in lines:
        if line.upper() == "OPENQASM 2.0;":
            continue
        if line.lower().startswith("include "):
            continue
        qreg_match = re.fullmatch(r"qreg\s+([A-Za-z_]\w*)\[(\d+)\];", line)
        if qreg_match:
            if num_qubits is not None:
                raise ValueError("Only one quantum register is supported.")
            quantum_register = qreg_match.group(1)
            num_qubits = int(qreg_match.group(2))
            if not 1 <= num_qubits <= 5:
                raise ValueError("QASM circuits must contain between 1 and 5 qubits.")
            continue
        if re.fullmatch(r"creg\s+[A-Za-z_]\w*\[\d+\];", line):
            continue

        single_match = re.fullmatch(
            r"(x|y|z|h|s|t)\s+([A-Za-z_]\w*)\[(\d+)\];", line, re.IGNORECASE
        )
        two_match = re.fullmatch(
            r"(cx|cnot|swap)\s+([A-Za-z_]\w*)\[(\d+)\]\s*,\s*([A-Za-z_]\w*)\[(\d+)\];",
            line,
            re.IGNORECASE,
        )
        measure_match = re.fullmatch(
            r"measure\s+([A-Za-z_]\w*)\[(\d+)\]\s*->\s*[A-Za-z_]\w*\[(\d+)\];",
            line,
            re.IGNORECASE,
        )
        if num_qubits is None:
            raise ValueError("Declare a quantum register before applying gates.")
        if single_match:
            op, register, target = single_match.group(1).upper(), single_match.group(2), int(single_match.group(3))
            if register != quantum_register or target >= num_qubits:
                raise ValueError("Gate references an invalid qubit.")
            gates.append({"type": op, "target": target, "step": step})
        elif two_match:
            op, first_reg, first, second_reg, second = two_match.groups()
            control, target = int(first), int(second)
            if first_reg != quantum_register or second_reg != quantum_register or control >= num_qubits or target >= num_qubits or control == target:
                raise ValueError("Two-qubit gate references invalid qubits.")
            gates.append({
                "type": "CNOT" if op.lower() in ("cx", "cnot") else "SWAP",
                "control": control,
                "target": target,
                "step": step,
            })
        elif measure_match:
            register, target, _ = measure_match.groups()
            target = int(target)
            if register != quantum_register or target >= num_qubits:
                raise ValueError("Measurement references an invalid qubit.")
            gates.append({"type": "M", "target": target, "step": step})
        else:
            raise ValueError(f"Unsupported or malformed QASM statement: {line[:80]}")
        step += 1
        if len(gates) > 100:
            raise ValueError("QASM circuits are limited to 100 gate operations.")

    if num_qubits is None:
        raise ValueError("Declare one quantum register, for example `qreg q[2];`.")
    res = run_circuit_simulation(num_qubits=num_qubits, gates=gates, shots=shots)
    res['execution_time_ms'] = round((time.time() - t0) * 1000.0, 2)
    return res


def _legacy_execute_python_quantum_code(code: str, shots: int = 1024) -> Dict[str, Any]:
    """
    Backwards-compatible wrapper for the restricted circuit-command interpreter.
    """
    return execute_python_quantum_code(code, shots)
    t0 = time.time()
    if len(code) > 20000:
        return {"success": False, "counts": {}, "probabilities": {}, "error": "Code exceeds the 20,000 character limit.", "execution_time_ms": 0.0}
    forbidden_names = {"open", "exec", "eval", "compile", "__import__", "input", "globals", "locals", "getattr", "setattr"}
    try:
        tree = ast.parse(code)
    except SyntaxError as exc:
        return {"success": False, "counts": {}, "probabilities": {}, "error": f"Python syntax error: {exc.msg}", "execution_time_ms": 0.0}
    for node in ast.walk(tree):
        if isinstance(node, (ast.Import, ast.ImportFrom)):
            return {"success": False, "counts": {}, "probabilities": {}, "error": "Imports are disabled in the Quantum Lab code sandbox.", "execution_time_ms": 0.0}
        if isinstance(node, ast.Name) and node.id in forbidden_names:
            return {"success": False, "counts": {}, "probabilities": {}, "error": f"Forbidden function or name: {node.id}", "execution_time_ms": 0.0}
        if isinstance(node, ast.Attribute) and (node.attr.startswith("_") or node.attr in forbidden_names):
            return {"success": False, "counts": {}, "probabilities": {}, "error": "Private attributes and file/system access are disabled.", "execution_time_ms": 0.0}
        if isinstance(node, (ast.Lambda, ast.AsyncFunctionDef, ast.Await, ast.Yield, ast.YieldFrom)):
            return {"success": False, "counts": {}, "probabilities": {}, "error": "Async, generator, and lambda constructs are disabled.", "execution_time_ms": 0.0}
        if isinstance(node, ast.Call) and isinstance(node.func, ast.Name) and node.func.id not in {"print", "range", "len", "abs", "round", "min", "max", "sum"}:
            # QuantumCircuit methods and NumPy calls are handled through attribute calls.
            pass
    old_stdout = sys.stdout
    redirected_output = io.StringIO()
    sys.stdout = redirected_output
    
    # Try importing qiskit if available
    qiskit_mod = None
    try:
        import qiskit
        qiskit_mod = qiskit
    except ImportError:
        pass

    # Provide safe custom environment with QuantumCircuit class and QuantumSimulator
    class MockQuantumCircuit:
        def __init__(self, num_qubits=2, num_clbits=None):
            self.num_qubits = num_qubits
            self.gates = []
            self.step = 0

        def h(self, q):
            self.gates.append({'type': 'H', 'target': q, 'step': self.step})
            self.step += 1
            return self

        def x(self, q):
            self.gates.append({'type': 'X', 'target': q, 'step': self.step})
            self.step += 1
            return self

        def y(self, q):
            self.gates.append({'type': 'Y', 'target': q, 'step': self.step})
            self.step += 1
            return self

        def z(self, q):
            self.gates.append({'type': 'Z', 'target': q, 'step': self.step})
            self.step += 1
            return self

        def s(self, q):
            self.gates.append({'type': 'S', 'target': q, 'step': self.step})
            self.step += 1
            return self

        def t(self, q):
            self.gates.append({'type': 'T', 'target': q, 'step': self.step})
            self.step += 1
            return self

        def cx(self, c, t):
            self.gates.append({'type': 'CNOT', 'control': c, 'target': t, 'step': self.step})
            self.step += 1
            return self

        def cnot(self, c, t):
            return self.cx(c, t)

        def swap(self, q1, q2):
            self.gates.append({'type': 'SWAP', 'control': q1, 'target': q2, 'step': self.step})
            self.step += 1
            return self

        def measure(self, q, c=None):
            self.gates.append({'type': 'M', 'target': q, 'step': self.step})
            self.step += 1
            return self

        def measure_all(self):
            for q in range(self.num_qubits):
                self.measure(q)
            return self

        def draw(self, output='text'):
            sim = QuantumSimulator(self.num_qubits)
            diag = sim.generate_ascii_circuit(self.gates)
            print(diag)
            return diag

    global_env = {
        '__builtins__': {},
        'QuantumSimulator': QuantumSimulator,
        'QuantumCircuit': MockQuantumCircuit if not qiskit_mod else qiskit_mod.QuantumCircuit,
        'np': np,
        'numpy': np,
        'math': math,
        'cmath': cmath,
        'print': print,
        'range': range,
        'len': len,
        'abs': abs,
        'round': round,
        'min': min,
        'max': max,
        'sum': sum,
    }
    
    result_data = None
    last_circuit = None
    
    try:
        # Execute the user code in sandbox
        local_env = {}
        raise RuntimeError("Unrestricted Python execution is disabled.")
        
        # Look for QuantumCircuit object in local variables
        for var_name, var_val in local_env.items():
            if isinstance(var_val, MockQuantumCircuit):
                last_circuit = var_val
                break
            elif qiskit_mod and isinstance(var_val, qiskit_mod.QuantumCircuit):
                last_circuit = var_val
                break
                
        output_text = redirected_output.getvalue()
        
        if last_circuit and isinstance(last_circuit, MockQuantumCircuit):
            sim_res = run_circuit_simulation(last_circuit.num_qubits, last_circuit.gates, shots=shots)
            return {
                "success": True,
                "counts": sim_res["counts"],
                "probabilities": sim_res["probabilities"],
                "statevector": sim_res["statevector"],
                "bloch_vectors": sim_res["bloch_vectors"],
                "output_log": output_text or "Code executed successfully.",
                "execution_time_ms": round((time.time() - t0) * 1000.0, 2)
            }
        elif last_circuit and qiskit_mod and isinstance(last_circuit, qiskit_mod.QuantumCircuit):
            # Extract qasm or simulate directly
            from qiskit.quantum_info import Statevector
            sv = Statevector.from_instruction(last_circuit)
            probs_raw = sv.probabilities_dict()
            counts_raw = sv.sample_counts(shots)
            return {
                "success": True,
                "counts": dict(counts_raw),
                "probabilities": {k: round(float(v), 4) for k, v in probs_raw.items()},
                "output_log": output_text or "Circuit simulated successfully.",
                "execution_time_ms": round((time.time() - t0) * 1000.0, 2)
            }
        else:
            # Code ran without explicit circuit assignment (e.g. print statements or calculations)
            return {
                "success": True,
                "counts": {"00": shots},
                "probabilities": {"00": 1.0},
                "output_log": output_text or "Execution completed without circuit definition.",
                "execution_time_ms": round((time.time() - t0) * 1000.0, 2)
            }
            
    except Exception as e:
        output_text = redirected_output.getvalue()
        return {
            "success": False,
            "counts": {},
            "probabilities": {},
            "error": str(e),
            "output_log": output_text,
            "execution_time_ms": round((time.time() - t0) * 1000.0, 2)
        }
    finally:
        sys.stdout = old_stdout


def execute_python_quantum_code(code: str, shots: int = 1024) -> Dict[str, Any]:
    """Interpret a small, non-executable subset of Python for quantum circuits."""
    t0 = time.time()

    def failure(message: str) -> Dict[str, Any]:
        return {
            "success": False,
            "counts": {},
            "probabilities": {},
            "error": message,
            "execution_time_ms": round((time.time() - t0) * 1000.0, 2),
        }

    if not isinstance(code, str) or not code.strip():
        return failure("Provide Python circuit code to run.")
    if len(code) > 20000:
        return failure("Code exceeds the 20,000 character limit.")
    if type(shots) is not int or not 100 <= shots <= 8192:
        return failure("Shots must be an integer between 100 and 8192.")

    try:
        tree = ast.parse(code)
    except SyntaxError as exc:
        return failure(f"Python syntax error: {exc.msg}")

    if len(tree.body) > 150 or sum(1 for _ in ast.walk(tree)) > 1200:
        return failure("Circuit code exceeds the supported complexity limit.")

    gates: List[Dict[str, Any]] = []
    output: List[str] = []
    circuit_name = None
    num_qubits = 0
    step = 0
    single_qubit_gates = {"h": "H", "x": "X", "y": "Y", "z": "Z", "s": "S", "t": "T"}
    two_qubit_gates = {"cx": "CNOT", "cnot": "CNOT", "swap": "SWAP"}

    def constant_value(node: ast.AST):
        if isinstance(node, ast.Constant) and type(node.value) in (str, int, float):
            return node.value
        raise ValueError("Only literal string and numeric values are supported.")

    try:
        for statement in tree.body:
            if isinstance(statement, ast.Assign):
                if circuit_name is not None or len(statement.targets) != 1 or not isinstance(statement.targets[0], ast.Name):
                    raise ValueError("Create one circuit with `qc = QuantumCircuit(number_of_qubits)`.")
                call = statement.value
                if not isinstance(call, ast.Call) or not isinstance(call.func, ast.Name) or call.func.id != "QuantumCircuit":
                    raise ValueError("Only QuantumCircuit creation assignments are supported.")
                if len(call.args) != 1 or call.keywords:
                    raise ValueError("QuantumCircuit requires one literal qubit-count argument.")
                num_qubits = constant_value(call.args[0])
                if type(num_qubits) is not int or not 1 <= num_qubits <= 5:
                    raise ValueError("QuantumCircuit must contain between 1 and 5 qubits.")
                circuit_name = statement.targets[0].id
                continue

            if not isinstance(statement, ast.Expr) or not isinstance(statement.value, ast.Call):
                raise ValueError("Only circuit creation, gate calls, drawing, and print statements are supported.")
            call = statement.value
            if isinstance(call.func, ast.Name) and call.func.id == "print":
                if call.keywords:
                    raise ValueError("print keyword arguments are not supported.")
                output.append(" ".join(str(constant_value(arg)) for arg in call.args))
                continue

            if not isinstance(call.func, ast.Attribute) or not isinstance(call.func.value, ast.Name):
                raise ValueError("Unsupported function call.")
            if circuit_name is None or call.func.value.id != circuit_name:
                raise ValueError("Create a QuantumCircuit before calling its methods.")
            if call.keywords:
                raise ValueError("Keyword arguments are not supported for circuit methods.")

            method = call.func.attr
            args = [constant_value(arg) for arg in call.args]
            if method in single_qubit_gates and len(args) == 1 and type(args[0]) is int:
                target = args[0]
                if not 0 <= target < num_qubits:
                    raise ValueError(f"Invalid target qubit {target}.")
                gates.append({"type": single_qubit_gates[method], "target": target, "step": step})
                step += 1
            elif method in two_qubit_gates and len(args) == 2 and all(type(arg) is int for arg in args):
                control, target = args
                if not 0 <= control < num_qubits or not 0 <= target < num_qubits or control == target:
                    raise ValueError("Two-qubit gate indices must be distinct valid qubits.")
                gates.append({
                    "type": two_qubit_gates[method],
                    "control": control,
                    "target": target,
                    "step": step,
                })
                step += 1
            elif method == "measure" and len(args) in (1, 2) and type(args[0]) is int:
                target = args[0]
                if not 0 <= target < num_qubits:
                    raise ValueError(f"Invalid measurement qubit {target}.")
                gates.append({"type": "M", "target": target, "step": step})
                step += 1
            elif method == "measure_all" and not args:
                for target in range(num_qubits):
                    gates.append({"type": "M", "target": target, "step": step})
                    step += 1
            elif method == "draw" and not args:
                output.append(QuantumSimulator(num_qubits).generate_ascii_circuit(gates))
            else:
                raise ValueError(f"Unsupported circuit method or arguments: {method}.")

            if len(gates) > 100:
                raise ValueError("Circuit is limited to 100 gate operations.")

        if circuit_name is None:
            if not output:
                raise ValueError("Create a circuit or use print() to produce output.")
            return {
                "success": True,
                "counts": {},
                "probabilities": {},
                "output_log": "\n".join(output),
                "execution_time_ms": round((time.time() - t0) * 1000.0, 2),
            }

        result = run_circuit_simulation(num_qubits, gates, shots=shots)
        result["output_log"] = "\n".join(output) if output else "Circuit simulated successfully."
        return result
    except (ValueError, TypeError) as exc:
        return failure(str(exc))


# Prebuilt Experiment Templates
PREBUILT_EXPERIMENTS = {
    "qubit": {
        "title": "1. Create a Single Qubit",
        "description": "Initialize a single qubit in ground state |0> and inspect its state and Bloch sphere.",
        "num_qubits": 1,
        "gates": [],
        "python_code": (
            "# 1. Create a Single Qubit\n"
            "qc = QuantumCircuit(1)\n"
            "print('Single Qubit initialized in state |0>')\n"
            "qc.draw()\n"
        ),
        "qasm_code": "OPENQASM 2.0;\ninclude \"qelib1.inc\";\nqreg q[1];\ncreg c[1];\n"
    },
    "hadamard": {
        "title": "2. Apply Hadamard Gate (Superposition)",
        "description": "Apply the H gate to put a qubit into an equal superposition (|0> + |1>)/sqrt(2).",
        "num_qubits": 1,
        "gates": [{"type": "H", "target": 0, "step": 0}],
        "python_code": (
            "# 2. Apply Hadamard Gate\n"
            "qc = QuantumCircuit(1)\n"
            "qc.h(0)\n"
            "print('Applied Hadamard gate to create 50/50 superposition!')\n"
            "qc.draw()\n"
        ),
        "qasm_code": "OPENQASM 2.0;\ninclude \"qelib1.inc\";\nqreg q[1];\ncreg c[1];\nh q[0];\nmeasure q[0] -> c[0];\n"
    },
    "entanglement": {
        "title": "3. Create Entanglement",
        "description": "Entangle two qubits by applying a Hadamard on qubit 0 followed by a CNOT targeting qubit 1.",
        "num_qubits": 2,
        "gates": [
            {"type": "H", "target": 0, "step": 0},
            {"type": "CNOT", "control": 0, "target": 1, "step": 1}
        ],
        "python_code": (
            "# 3. Create Entanglement\n"
            "qc = QuantumCircuit(2)\n"
            "qc.h(0)           # Put q0 into superposition\n"
            "qc.cx(0, 1)       # Entangle q1 with q0\n"
            "print('Created entangled Bell State (|00> + |11>)/sqrt(2)')\n"
            "qc.draw()\n"
        ),
        "qasm_code": "OPENQASM 2.0;\ninclude \"qelib1.inc\";\nqreg q[2];\ncreg c[2];\nh q[0];\ncx q[0], q[1];\nmeasure q[0] -> c[0];\nmeasure q[1] -> c[1];\n"
    },
    "bell_state": {
        "title": "4. Bell State Experiment (|Phi+>)",
        "description": "Generate the canonical maximally entangled EPR Bell state and measure joint probabilities.",
        "num_qubits": 2,
        "gates": [
            {"type": "H", "target": 0, "step": 0},
            {"type": "CNOT", "control": 0, "target": 1, "step": 1},
            {"type": "M", "target": 0, "step": 2},
            {"type": "M", "target": 1, "step": 2}
        ],
        "python_code": (
            "# 4. Bell State Experiment\n"
            "qc = QuantumCircuit(2)\n"
            "qc.h(0)\n"
            "qc.cx(0, 1)\n"
            "qc.measure_all()\n"
            "qc.draw()\n"
        ),
        "qasm_code": "OPENQASM 2.0;\ninclude \"qelib1.inc\";\nqreg q[2];\ncreg c[2];\nh q[0];\ncx q[0], q[1];\nmeasure q[0] -> c[0];\nmeasure q[1] -> c[1];\n"
    },
    "teleportation": {
        "title": "5. Quantum Teleportation Protocol",
        "description": "Teleport unknown quantum state |psi> from Alice to Bob using an EPR pair and classical feedforward.",
        "num_qubits": 3,
        "gates": [
            # Prepare state |psi> on q0 with X (or H)
            {"type": "X", "target": 0, "step": 0},
            # Create Bell pair between q1 (Alice) and q2 (Bob)
            {"type": "H", "target": 1, "step": 1},
            {"type": "CNOT", "control": 1, "target": 2, "step": 2},
            # Alice Bell measurement on q0 and q1
            {"type": "CNOT", "control": 0, "target": 1, "step": 3},
            {"type": "H", "target": 0, "step": 4},
            # Bob correction
            {"type": "CNOT", "control": 1, "target": 2, "step": 5}
        ],
        "python_code": (
            "# 5. Quantum Teleportation Protocol\n"
            "# q0: State to teleport (|1>)\n"
            "# q1: Alice's half of Bell pair\n"
            "# q2: Bob's half of Bell pair\n"
            "qc = QuantumCircuit(3)\n"
            "qc.x(0)      # Prepare |1> to teleport\n"
            "qc.h(1)      # Create Bell pair between q1 and q2\n"
            "qc.cx(1, 2)\n"
            "qc.cx(0, 1)  # Bell measurement by Alice\n"
            "qc.h(0)\n"
            "qc.cx(1, 2)  # Conditional correction on Bob's qubit\n"
            "print('Teleported state to Bob qubit q2!')\n"
            "qc.draw()\n"
        ),
        "qasm_code": "OPENQASM 2.0;\ninclude \"qelib1.inc\";\nqreg q[3];\ncreg c[3];\nx q[0];\nh q[1];\ncx q[1], q[2];\ncx q[0], q[1];\nh q[0];\ncx q[1], q[2];\n"
    },
    "grover": {
        "title": "6. Grover's Algorithm Demo (2 Qubits)",
        "description": "Search an unsorted database of 4 items for target state |11> with quadratic speedup.",
        "num_qubits": 2,
        "gates": [
            # Superposition
            {"type": "H", "target": 0, "step": 0},
            {"type": "H", "target": 1, "step": 0},
            # Oracle for |11>: CZ (H -> CNOT -> H)
            {"type": "H", "target": 1, "step": 1},
            {"type": "CNOT", "control": 0, "target": 1, "step": 2},
            {"type": "H", "target": 1, "step": 3},
            # Diffusion operator (H -> X -> CZ -> X -> H)
            {"type": "H", "target": 0, "step": 4},
            {"type": "H", "target": 1, "step": 4},
            {"type": "X", "target": 0, "step": 5},
            {"type": "X", "target": 1, "step": 5},
            {"type": "H", "target": 1, "step": 6},
            {"type": "CNOT", "control": 0, "target": 1, "step": 7},
            {"type": "H", "target": 1, "step": 8},
            {"type": "X", "target": 0, "step": 9},
            {"type": "X", "target": 1, "step": 9},
            {"type": "H", "target": 0, "step": 10},
            {"type": "H", "target": 1, "step": 10}
        ],
        "python_code": (
            "# 6. Grover's Search Algorithm (2 Qubits)\n"
            "# Searches for target state |11> in 1 iteration\n"
            "qc = QuantumCircuit(2)\n"
            "# Step 1: Initialize equal superposition\n"
            "qc.h(0)\n"
            "qc.h(1)\n"
            "# Step 2: Phase Oracle for |11>\n"
            "qc.h(1)\n"
            "qc.cx(0, 1)\n"
            "qc.h(1)\n"
            "# Step 3: Diffusion operator\n"
            "qc.h(0)\n"
            "qc.h(1)\n"
            "qc.x(0)\n"
            "qc.x(1)\n"
            "qc.h(1)\n"
            "qc.cx(0, 1)\n"
            "qc.h(1)\n"
            "qc.x(0)\n"
            "qc.x(1)\n"
            "qc.h(0)\n"
            "qc.h(1)\n"
            "print('Grover target state |11> amplified to 100% probability!')\n"
            "qc.draw()\n"
        ),
        "qasm_code": "OPENQASM 2.0;\ninclude \"qelib1.inc\";\nqreg q[2];\ncreg c[2];\nh q[0];\nh q[1];\nh q[1];\ncx q[0], q[1];\nh q[1];\nh q[0];\nh q[1];\nx q[0];\nx q[1];\nh q[1];\ncx q[0], q[1];\nh q[1];\nx q[0];\nx q[1];\nh q[0];\nh q[1];\n"
    }
}
