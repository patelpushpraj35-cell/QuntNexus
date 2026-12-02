import unittest

from app.quantum.simulator import execute_python_quantum_code, parse_and_simulate_qasm, run_circuit_simulation


class QuantumCodeInterpreterTests(unittest.TestCase):
    def test_python_circuit_code_returns_json_safe_results(self):
        result = execute_python_quantum_code(
            "qc = QuantumCircuit(2)\n"
            "qc.h(0)\n"
            "qc.cx(0, 1)\n"
            "qc.measure_all()\n"
            "print('Bell circuit')\n",
            shots=1024,
        )

        self.assertTrue(result["success"])
        self.assertTrue(set(result["counts"]).issubset({"00", "01", "10", "11"}))
        self.assertGreater(result["counts"]["00"], 0)
        self.assertGreater(result["counts"]["11"], 0)
        self.assertTrue(all(type(count) is int for count in result["counts"].values()))
        self.assertEqual(result["output_log"], "Bell circuit")

    def test_python_code_does_not_execute_general_python(self):
        for code in (
            "while True:\n    pass",
            "import os",
            "qc = QuantumCircuit(1)\nqc.__class__",
            "qc = QuantumCircuit(1)\nqc.h(1)",
        ):
            result = execute_python_quantum_code(code)
            self.assertFalse(result["success"])
            self.assertTrue(result["error"])

    def test_print_only_code_does_not_claim_fake_measurements(self):
        result = execute_python_quantum_code("print('hello')")

        self.assertTrue(result["success"])
        self.assertEqual(result["counts"], {})
        self.assertEqual(result["probabilities"], {})
        self.assertEqual(result["output_log"], "hello")

    def test_qasm_rejects_malformed_and_unsupported_instructions(self):
        for code in (
            "OPENQASM 2.0;\nqreg q[2];\nu3(0, 0, 0) q[0];",
            "OPENQASM 2.0;\nqreg q[6];",
            "OPENQASM 3.0;\nqreg q[1];",
        ):
            with self.assertRaises(ValueError):
                parse_and_simulate_qasm(code)

    def test_circuit_runner_rejects_unknown_gates(self):
        with self.assertRaisesRegex(ValueError, "Unsupported gate"):
            run_circuit_simulation(1, [{"type": "UNSUPPORTED", "target": 0, "step": 0}])


if __name__ == "__main__":
    unittest.main()
