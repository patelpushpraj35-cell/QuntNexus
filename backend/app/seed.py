"""
Seed database with 20 comprehensive quantum computing chapters, subchapters,
quizzes, questions, assignments, gamification badges, and default accounts.
"""
import sys
import os

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from sqlalchemy.orm import Session
from app.database import engine, Base, SessionLocal
from app.models import (
    User, StudentProfile, Chapter, Subchapter, Quiz, QuizQuestion,
    Assignment, ChapterProgress, Achievement
)
from app.auth import hash_password

CHAPTERS_DATA = [
    {
        "chapter_number": 1,
        "title": "Introduction to Quantum Computing",
        "title_hi": "क्वांटम कंप्यूटिंग का परिचय",
        "description": "Discover the revolutionary world of quantum technology, historical origins, and why quantum computers represent a paradigm shift in computing.",
        "description_hi": "क्वांटम प्रौद्योगिकी की क्रांतिकारी दुनिया, ऐतिहासिक उत्पत्ति और क्वांटम कंप्यूटरों के महत्व की खोज करें।",
        "learning_objectives": [
            "Understand the historical motivation behind quantum mechanics in computing",
            "Identify key milestones from Richard Feynman to modern quantum processors",
            "Differentiate between quantum physical phenomena and classical computational models",
            "Explore real-world industries being transformed by quantum power"
        ],
        "learning_objectives_hi": [
            "कंप्यूटिंग में क्वांटम यांत्रिकी के ऐतिहासिक कारणों को समझें",
            "रिचर्ड फेनमैन से आधुनिक क्वांटम प्रोसेसर तक के महत्वपूर्ण पड़ावों को जानें",
            "क्वांटम भौतिक परिघटनाओं और शास्त्रीय कम्प्यूटेशनल मॉडलों में अंतर स्पष्ट करें",
            "क्वांटम शक्ति द्वारा रूपांतरित हो रहे वास्तविक उद्योगों का अन्वेषण करें"
        ],
        "summary": "Quantum computing is not simply a faster classical computer; it operates on fundamentally different laws of physics, utilizing superposition and entanglement to solve intractable problems.",
        "summary_hi": "क्वांटम कंप्यूटिंग केवल एक तेज़ शास्त्रीय कंप्यूटर नहीं है; यह सुपरपोजिशन और एंटैंगलमेंट का उपयोग करके जटिल समस्याओं को हल करता है।",
        "subchapters": [
            {
                "subchapter_number": "1.1",
                "title": "The Dawn of Quantum Information",
                "title_hi": "क्वांटम सूचना का उदय",
                "content": "### What is Quantum Computing?\n\nFor nearly a century, computers have adhered to the **Church-Turing thesis** and Moore's Law. Transistors in silicon chips have shrunk to atomic scales, where quantum mechanical effects such as electron tunneling cause classical logic gates to fail.\n\nIn 1981, Nobel laureate **Richard Feynman** famously observed:\n> *\"Nature isn't classical, dammit, and if you want to make a simulation of nature, you'd better make it quantum mechanical!\"*\n\nRather than fighting quantum effects at the nanoscale, quantum computing **harnesses** them to process information in ways that are mathematically impossible for classical machines.",
                "important_concepts": ["Church-Turing Thesis", "Feynman's Vision", "Atomic Scaling Limits", "Quantum Advantage"],
                "diagram_type": "comparison",
                "diagram_data": {"type": "timeline", "milestones": ["1981: Feynman's Conference", "1985: Deutsch Universal Quantum Computer", "1994: Shor's Factoring", "1996: Grover Search", "2019: Quantum Supremacy", "2024+: Fault-Tolerant Era"]}
            },
            {
                "subchapter_number": "1.2",
                "title": "Real-World Applications & The Quantum Ecosystem",
                "title_hi": "वास्तविक अनुप्रयोग और क्वांटम पारिस्थितिकी तंत्र",
                "content": "### Transforming Major Industries\n\nQuantum algorithms unlock exponential and polynomial speedups for specialized problems:\n\n1. **Molecular Simulation & Drug Discovery**: Simulating nitrogenase enzymes (Haber-Bosch process) and designing bespoke cancer therapeutics.\n2. **Optimization & Supply Chain**: Solving traveling salesperson, fleet routing, and portfolio risk analysis using QAOA.\n3. **Post-Quantum Cryptography**: Upgrading RSA-2048 to lattice-based and quantum-resistant standards.\n4. **Quantum Machine Learning (QML)**: High-dimensional feature spaces using quantum kernels and variational circuits.",
                "important_concepts": ["Molecular Simulation", "Quantum Optimization (QAOA)", "Post-Quantum Cryptography", "Quantum Machine Learning"],
                "diagram_type": "chart",
                "diagram_data": {"sectors": [{"name": "Pharma & Biotech", "impact": "High"}, {"name": "Finance & Risk", "impact": "Very High"}, {"name": "Materials Science", "impact": "High"}, {"name": "Logistics", "impact": "Medium"}]}
            }
        ],
        "quiz": {
            "title": "Chapter 1 Knowledge Assessment",
            "title_hi": "अध्याय 1 ज्ञान मूल्यांकन",
            "time_limit_minutes": 10,
            "questions": [
                {
                    "question_text": "Which Nobel laureate famously stated in 1981 that simulating nature requires a quantum mechanical computer?",
                    "question_text_hi": "1981 में किस नोबेल पुरस्कार विजेता ने कहा था कि प्रकृति का अनुकरण करने के लिए क्वांटम कंप्यूटर की आवश्यकता है?",
                    "option_a": "Albert Einstein",
                    "option_b": "Richard Feynman",
                    "option_c": "Alan Turing",
                    "option_d": "Niels Bohr",
                    "correct_option": "B",
                    "explanation": "Richard Feynman proposed the concept of a quantum computer at MIT in 1981 because classical systems suffer exponential slowdown when simulating quantum physical nature.",
                    "explanation_hi": "रिचर्ड फेनमैन ने 1981 में क्वांटम कंप्यूटर की अवधारणा प्रस्तावित की थी।"
                },
                {
                    "question_text": "What physical phenomenon occurs when classical silicon transistors shrink down to single-nanometer scales?",
                    "question_text_hi": "जब सिलिकॉन ट्रांजिस्टर नैनोमीटर स्तर तक सिकुड़ते हैं तो कौन सी भौतिक परिघटना होती है?",
                    "option_a": "Thermal expansion",
                    "option_b": "Quantum tunneling",
                    "option_c": "Superconductivity",
                    "option_d": "Gravitational lensing",
                    "correct_option": "B",
                    "explanation": "At atomic scales, electrons tunnel directly through insulating gate barriers (quantum tunneling), leaking charge and preventing classical binary switching.",
                    "explanation_hi": "परमाणु स्तर पर इलेक्ट्रॉन सीधे इन्सुलेटर को पार कर जाते हैं (क्वांटम टनलिंग)।"
                },
                {
                    "question_text": "Which of the following is NOT an anticipated application area for quantum computing?",
                    "question_text_hi": "निम्नलिखित में से कौन सा क्वांटम कंप्यूटिंग के लिए अपेक्षित अनुप्रयोग क्षेत्र नहीं है?",
                    "option_a": "Simulating complex chemical reactions for catalyst design",
                    "option_b": "Accelerating unstructured database search using Grover's algorithm",
                    "option_c": "Browsing simple web pages faster than classical HTTP browsers",
                    "option_d": "Portfolio risk optimization in finance",
                    "correct_option": "C",
                    "explanation": "Quantum computers do not speed up everyday serial I/O tasks like loading web pages, streaming video, or simple arithmetic; they accelerate specific hard mathematical and physical algorithms.",
                    "explanation_hi": "क्वांटम कंप्यूटर वेब ब्राउजिंग या वीडियो स्ट्रीमिंग जैसे सामान्य कार्यों को तेज़ नहीं करते।"
                },
                {
                    "question_text": "What is the primary computational unit of a classical computer compared to a quantum computer?",
                    "question_text_hi": "क्वांटम कंप्यूटर की तुलना में शास्त्रीय कंप्यूटर की प्राथमिक गणना इकाई क्या है?",
                    "option_a": "Bit vs Qubit",
                    "option_b": "Byte vs Megabyte",
                    "option_c": "Transistor vs Capacitor",
                    "option_d": "Logic Gate vs Laser",
                    "correct_option": "A",
                    "explanation": "Classical computing relies on deterministic binary bits (0 or 1), whereas quantum computing operates on quantum bits or qubits capable of superposition.",
                    "explanation_hi": "शास्त्रीय कंप्यूटर बिट्स (0 या 1) पर काम करते हैं जबकि क्वांटम कंप्यूटर क्यूबिट्स पर काम करते हैं।"
                }
            ]
        },
        "assignment": {
            "title": "Quantum Paradigm Shift & Industry Analysis",
            "title_hi": "क्वांटम प्रतिमान बदलाव और उद्योग विश्लेषण",
            "description": "Write a 500-800 word analytical paper on why classical computing architecture hits a hard physical ceiling, and how quantum parallelism solves one specific industrial problem (e.g., Nitrogen fixation or Drug docking).",
            "instructions": "1. Format your paper in PDF, DOCX, or clear Markdown document.\n2. Include at least two references to Feynman's 1981 paper or modern NISQ hardware.\n3. Upload your document through the upload portal below for instructor evaluation.",
            "instructions_hi": "1. अपना पेपर PDF या DOCX में तैयार करें।\n2. फेनमैन के 1981 के पेपर या आधुनिक NISQ हार्डवेयर के कम से कम दो संदर्भ शामिल करें।\n3. पोर्टल पर अपलोड करें।"
        }
    },
    {
        "chapter_number": 2,
        "title": "Classical Computing vs Quantum Computing",
        "title_hi": "शास्त्रीय कंप्यूटिंग बनाम क्वांटम कंप्यूटिंग",
        "description": "Compare bits with qubits, deterministic Boolean logic gates with unitary quantum transformations, and computational complexity classes (P, NP, BQP).",
        "description_hi": "बिट्स और क्यूबिट्स, बूलियन लॉजिक और एकात्मक क्वांटम परिवर्तनों तथा कम्प्यूटेशनल जटिलता वर्गों (P, NP, BQP) की तुलना करें।",
        "learning_objectives": [
            "Contrast binary states {0, 1} with two-dimensional Hilbert space statevectors",
            "Master reversible computation and Landauer's principle",
            "Understand the relationship between complexity classes P, NP, and BQP",
            "Analyze state space growth: N bits ($2^N$ possibilities, one at a time) vs N qubits ($2^N$ simultaneous complex amplitudes)"
        ],
        "learning_objectives_hi": [
            "बाइनरी अवस्थाओं {0, 1} की 2D हिल्बर्ट स्पेस स्टेटवेक्टर से तुलना करें",
            "प्रतिवर्ती गणना और लैंडॉयर के सिद्धांत को समझें",
            "जटिलता वर्गों P, NP और BQP के बीच संबंध को जानें"
        ],
        "summary": "While N classical bits can represent only one of 2^N states at any single instant, N entangled qubits can simultaneously inhabit a linear combination of all 2^N basis states.",
        "summary_hi": "जहां N शास्त्रीय बिट्स एक समय में केवल एक ही स्थिति में हो सकते हैं, वहीं N क्यूबिट्स सभी 2^N स्थितियों के संयोजन में रह सकते हैं।",
        "subchapters": [
            {
                "subchapter_number": "2.1",
                "title": "Bits vs Qubits & State Space Explosion",
                "title_hi": "बिट्स बनाम क्यूबिट्स और स्टेट स्पेस विस्तार",
                "content": "### The Mathematical Foundations\n\nA classical bit has state $b \\in \\{0, 1\\}$. A register of $n$ classical bits stores exactly one string $x \\in \\{0, 1\\}^n$.\n\nIn contrast, a quantum bit (qubit) state $|\\psi\\rangle$ lives in a 2-dimensional complex vector space $\\mathbb{C}^2$:\n\n$$|\\psi\\rangle = \\alpha|0\\rangle + \\beta|1\\rangle, \\quad |\\alpha|^2 + |\\beta|^2 = 1$$\n\nFor an $n$-qubit register, the state vector requires $2^n$ complex probability amplitudes:\n\n$$|\\Psi\\rangle = \\sum_{x=0}^{2^n-1} c_x |x\\rangle$$\n\nWith just **50 qubits**, the state space requires $2^{50} \\approx 1.12 \\times 10^{15}$ complex numbers (~16 Petabytes of classical RAM). At **300 qubits**, $2^{300}$ exceeds the total number of atoms in the observable universe!",
                "important_concepts": ["Statevector Space", "Complex Amplitudes", "Exponential Hilbert Space", "Landauer's Principle"],
                "diagram_type": "comparison",
                "diagram_data": {"classical": "Deterministic, 0 or 1, Non-reversible gates (AND/OR), Copying allowed (No-cloning theorem doesn't apply)", "quantum": "Probabilistic superposition, Complex amplitudes, Unitary reversible gates, No-cloning theorem applies"}
            },
            {
                "subchapter_number": "2.2",
                "title": "Computational Complexity: P, NP, and BQP",
                "title_hi": "कम्प्यूटेशनल जटिलता: P, NP और BQP",
                "content": "### Where does Quantum Computing fit?\n\n- **P (Polynomial Time)**: Problems solvable in polynomial time by a deterministic classical Turing machine.\n- **NP (Nondeterministic Polynomial Time)**: Problems whose solutions can be verified in polynomial time.\n- **BQP (Bounded-Error Quantum Polynomial Time)**: Problems solvable by a polynomial-time quantum computer with error probability $\\le 1/3$.\n\nFactoring integers (Shor's algorithm) belongs to BQP, but is believed to lie outside P, demonstrating a separation in computational power.",
                "important_concepts": ["Complexity Classes", "P vs NP", "BQP Definition", "Polynomial Speedup"],
                "diagram_type": "chart",
                "diagram_data": {"classes": ["P", "BQP", "NP", "NP-Complete"]}
            }
        ],
        "quiz": {
            "title": "Chapter 2 Knowledge Assessment",
            "title_hi": "अध्याय 2 ज्ञान मूल्यांकन",
            "time_limit_minutes": 10,
            "questions": [
                {
                    "question_text": "How many complex probability amplitudes are required to fully describe the state of an n-qubit quantum register?",
                    "question_text_hi": "n-क्यूबिट क्वांटम रजिस्टर की स्थिति का वर्णन करने के लिए कितने जटिल आयामों की आवश्यकता होती है?",
                    "option_a": "n",
                    "option_b": "2n",
                    "option_c": "2^n",
                    "option_d": "n^2",
                    "correct_option": "C",
                    "explanation": "An n-qubit quantum state requires 2^n complex amplitudes because the dimension of the composite Hilbert space is 2 x 2 x ... x 2 = 2^n.",
                    "explanation_hi": "एक n-क्यूबिट स्थिति के लिए 2^n जटिल आयामों की आवश्यकता होती है।"
                },
                {
                    "question_text": "Which complexity class represents decision problems solvable by a quantum computer in polynomial time with bounded error?",
                    "question_text_hi": "कौन सा जटिलता वर्ग क्वांटम कंप्यूटर द्वारा हल की जाने वाली समस्याओं का प्रतिनिधित्व करता है?",
                    "option_a": "NP-Complete",
                    "option_b": "BQP",
                    "option_c": "EXPTIME",
                    "option_d": "PSPACE",
                    "correct_option": "B",
                    "explanation": "BQP (Bounded-error Quantum Polynomial time) is the class of decision problems solvable by a quantum computer in polynomial time with error probability at most 1/3.",
                    "explanation_hi": "BQP वह वर्ग है जिसे क्वांटम कंप्यूटर पॉलीनोमियल समय में हल कर सकता है।"
                },
                {
                    "question_text": "According to the No-Cloning Theorem, which of the following operations is impossible in quantum mechanics?",
                    "question_text_hi": "नो-क्लोनिंग प्रमेय के अनुसार, क्वांटम यांत्रिकी में कौन सा कार्य असंभव है?",
                    "option_a": "Measuring a qubit in the Z basis",
                    "option_b": "Creating an identical copy of an arbitrary unknown quantum state",
                    "option_c": "Applying a Hadamard gate to qubit |0>",
                    "option_d": "Entangling two qubits",
                    "correct_option": "B",
                    "explanation": "The No-Cloning Theorem mathematically proves that unitary operations cannot clone an arbitrary, unknown quantum state |psi> into another qubit.",
                    "explanation_hi": "अज्ञात क्वांटम स्थिति की सटीक प्रतिलिपि बनाना असंभव है।"
                },
                {
                    "question_text": "Why are all quantum logic gates (prior to measurement) inherently reversible?",
                    "question_text_hi": "मापन से पहले सभी क्वांटम लॉजिक गेट स्वाभाविक रूप से प्रतिवर्ती क्यों होते हैं?",
                    "option_a": "Because they use superconducting wires",
                    "option_b": "Because quantum evolution is governed by unitary operators (U* U = I)",
                    "option_c": "Because they run at absolute zero temperature",
                    "option_d": "Because they only use 1 qubit at a time",
                    "correct_option": "B",
                    "explanation": "Schrödinger evolution is unitary. Since every unitary matrix U satisfies U^dagger U = I, every quantum gate has an exact inverse U^dagger.",
                    "explanation_hi": "क्योंकि क्वांटम गेट्स एकात्मक मैट्रिक्स (Unitary matrices) होते हैं।"
                }
            ]
        },
        "assignment": {
            "title": "State Space & Complexity Class Proof",
            "title_hi": "स्टेट स्पेस और जटिलता वर्ग प्रमाण",
            "description": "Calculate the exact number of bytes required to store the full statevector of a 10-qubit, 20-qubit, 30-qubit, and 40-qubit quantum computer using double-precision complex floats (16 bytes per amplitude). Plot or tabulate your results and explain why BQP strictly contains P.",
            "instructions": "1. Provide calculations showing: 2^N * 16 bytes converted into KB, MB, GB, and TB.\n2. Summarize why classical supercomputers struggle beyond ~50 qubits.\n3. Submit your completed PDF, Word, or text file.",
            "instructions_hi": "1. गणना दिखाएं: 2^N * 16 बाइट्स को KB, MB, GB और TB में परिवर्तित करें।\n2. समझाएं कि 50 क्यूबिट्स के बाद क्लासिकल कंप्यूटर क्यों संघर्ष करते हैं।\n3. फाइल अपलोड करें।"
        }
    },
    {
        "chapter_number": 3,
        "title": "Fundamentals of Quantum Mechanics",
        "title_hi": "क्वांटम यांत्रिकी के मूल सिद्धांत",
        "description": "Master the physical axioms: wave-particle duality, the Schrödinger equation, Dirac bra-ket notation, and Hilbert spaces.",
        "description_hi": "तरंग-कण द्वैत, श्रोडिंगर समीकरण, डिराक ब्रा-केट नोटेशन और हिल्बर्ट स्पेस को समझें।",
        "learning_objectives": [
            "Deconstruct wave-particle duality and the double-slit experiment",
            "Fluently read and manipulate Dirac bra-ket notation: $|\\psi\\rangle$, $\\langle\\phi|$, and $\\langle\\phi|\\psi\\rangle$",
            "Define inner products, orthogonality, and completeness relations in finite Hilbert spaces",
            "Understand the Postulates of Quantum Mechanics governing states, observables, and time evolution"
        ],
        "learning_objectives_hi": [
            "तरंग-कण द्वैत और डबल-स्लिट प्रयोग को समझें",
            "डिराक ब्रा-केट नोटेशन का उपयोग करें",
            "हिल्बर्ट स्पेस में इनर प्रोडक्ट और ऑर्थोगोनैलिटी को परिभाषित करें"
        ],
        "summary": "Quantum mechanics replaces deterministic particle trajectories with state vectors evolving in complex vector spaces, governed by linear unitary operators.",
        "summary_hi": "क्वांटम यांत्रिकी जटिल वेक्टर स्पेस में विकसित होने वाले स्टेट वेक्टर्स के साथ कार्य करती है।",
        "subchapters": [
            {
                "subchapter_number": "3.1",
                "title": "Dirac Bra-Ket Notation & Inner Products",
                "title_hi": "डिराक ब्रा-केट नोटेशन और इनर प्रोडक्ट",
                "content": "### The Language of Modern Quantum Science\n\nPaul Dirac introduced bra-ket notation to express vectors and dual vectors elegantly:\n\n- **Ket $|\\psi\\rangle$**: A column vector representing a quantum state in Hilbert space $\\mathcal{H}$.\n- **Bra $\\langle\\psi|$**: The conjugate transpose (Hermitian adjoint) row vector: $\\langle\\psi| = (|\\psi\\rangle)^\\dagger$.\n- **Inner Product $\\langle\\phi|\\psi\\rangle$**: A complex scalar representing the projection of $|\\psi\\rangle$ onto $|\\phi\\rangle$. When $\\langle\\phi|\\psi\\rangle = 0$, the states are mutually orthogonal.\n- **Outer Product $|\\psi\\rangle\\langle\\phi|$**: An operator mapping kets to kets.\n\n$$\\langle 0|0\\rangle = 1, \\quad \\langle 1|1\\rangle = 1, \\quad \\langle 0|1\\rangle = 0$$",
                "important_concepts": ["Ket Vector", "Bra Vector", "Inner Product", "Orthogonality", "Completeness Relation"],
                "diagram_type": "formula",
                "diagram_data": {"ket": "[alpha, beta]^T", "bra": "[alpha*, beta*]", "inner_product": "alpha* * gamma + beta* * delta"}
            },
            {
                "subchapter_number": "3.2",
                "title": "Postulates of Quantum Mechanics",
                "title_hi": "क्वांटम यांत्रिकी के अभिगृहीत (Postulates)",
                "content": "### The Four Core Postulates\n\n1. **State Space**: An isolated physical system is associated with a complex Hilbert space. The state is completely specified by a unit vector $|\\psi\\rangle$.\n2. **Evolution**: The time evolution of a closed quantum system is unitary: $|\\psi(t_2)\\rangle = U(t_1, t_2)|\\psi(t_1)\\rangle$.\n3. **Quantum Measurement**: Quantum measurements are described by a collection $\\{M_m\\}$ of measurement operators satisfying $\\sum_m M_m^\\dagger M_m = I$.\n4. **Composite Systems**: The state space of a composite physical system is the **tensor product** $\\mathcal{H}_1 \\otimes \\mathcal{H}_2$ of the component state spaces.",
                "important_concepts": ["Unitary Evolution", "Hermitian Observables", "Born Rule", "Tensor Products"],
                "diagram_type": "flowchart",
                "diagram_data": {"steps": ["1. State Vector in Hilbert Space", "2. Unitary Evolution U", "3. Observable Measurement", "4. Wavefunction Collapse"]}
            }
        ],
        "quiz": {
            "title": "Chapter 3 Knowledge Assessment",
            "title_hi": "अध्याय 3 ज्ञान मूल्यांकन",
            "time_limit_minutes": 10,
            "questions": [
                {
                    "question_text": "If ket |psi> is [a, b]^T, what is bra <psi|?",
                    "question_text_hi": "यदि केट |psi> = [a, b]^T है, तो ब्रा <psi| क्या होगा?",
                    "option_a": "[a, b]^T",
                    "option_b": "[a*, b*]",
                    "option_c": "[b, a]",
                    "option_d": "[-a, -b]",
                    "correct_option": "B",
                    "explanation": "Bra <psi| is the Hermitian adjoint (conjugate transpose) of the ket column vector, resulting in the row vector [a*, b*].",
                    "explanation_hi": "ब्रा <psi| केट का संयुग्मी ट्रांसपोज़ (row vector [a*, b*]) होता है।"
                },
                {
                    "question_text": "What does an inner product <phi|psi> = 0 indicate about two quantum states?",
                    "question_text_hi": "यदि इनर प्रोडक्ट <phi|psi> = 0 है, तो यह दो अवस्थाओं के बारे में क्या दर्शाता है?",
                    "option_a": "They are identical states",
                    "option_b": "They are mutually orthogonal and perfectly distinguishable",
                    "option_c": "Both states have zero energy",
                    "option_d": "The system has collapsed into vacuum",
                    "correct_option": "B",
                    "explanation": "An inner product of zero denotes mathematical orthogonality, meaning a measurement can distinguish the two states with 100% certainty.",
                    "explanation_hi": "शून्य इनर प्रोडक्ट दर्शाता है कि दोनों अवस्थाएं पूरी तरह से ऑर्थोगोनल हैं।"
                },
                {
                    "question_text": "Which mathematical operator joins two independent single-qubit Hilbert spaces into a composite 2-qubit space?",
                    "question_text_hi": "कौन सा ऑपरेटर दो स्वतंत्र हिल्बर्ट स्पेस को मिलाकर एक संयुक्त स्पेस बनाता है?",
                    "option_a": "Direct Sum (+)",
                    "option_b": "Tensor Product (x)",
                    "option_c": "Cross Product",
                    "option_d": "Dot Product",
                    "correct_option": "B",
                    "explanation": "The Fourth Postulate of quantum mechanics dictates that composite systems are described by the tensor product (Kronecker product) of their subsystems.",
                    "explanation_hi": "संयुक्त क्वांटम स्पेस को टेंसर प्रोडक्ट (x) द्वारा जोड़ा जाता है।"
                },
                {
                    "question_text": "What must be the trace of the density matrix for any valid physical quantum state?",
                    "question_text_hi": "किसी भी वैध क्वांटम अवस्था के लिए डेंसिटी मैट्रिक्स का ट्रेस क्या होना चाहिए?",
                    "option_a": "0",
                    "option_b": "1",
                    "option_c": "Infinity",
                    "option_d": "-1",
                    "correct_option": "B",
                    "explanation": "Because total probability must sum to 100%, the trace of any valid density matrix rho (Tr(rho)) is strictly 1.",
                    "explanation_hi": "कुल प्रायिकता 1 होने के कारण डेंसिटी मैट्रिक्स का ट्रेस सदैव 1 होता है।"
                }
            ]
        },
        "assignment": {
            "title": "Bra-Ket Algebra & Postulate Derivations",
            "title_hi": "ब्रा-केट बीजगणित और अभिगृहीत व्युत्पत्ति",
            "description": "Given two states |phi> = (1/sqrt(2))|0> + (1/sqrt(2))|1> and |psi> = (1/2)|0> + (sqrt(3)/2)|1>, compute the inner product <phi|psi>, outer product |phi><psi|, and verify normalization.",
            "instructions": "1. Write down step-by-step matrix multiplications.\n2. Show that <phi|phi> = 1 and <psi|psi> = 1.\n3. Calculate the transition probability |<phi|psi>|^2.",
            "instructions_hi": "1. चरणबद्ध मैट्रिक्स गणना दिखाएं।\n2. सत्यापित करें कि नॉर्मलाइजेशन 1 है।\n3. संक्रमण प्रायिकता की गणना करें और फाइल अपलोड करें।"
        }
    }
]

# Generate Chapters 4 to 20 dynamically with rich educational content
CURRICULUM_OUTLINE = [
    (4, "Qubits and Quantum States", "क्यूबिट्स और क्वांटम अवस्थाएं", "Two-level quantum systems, mathematical representation, normalization, and basis vectors |0> and |1>.", "Two-level quantum systems and statevectors"),
    (5, "Superposition", "सुपरपोजिशन", "Linear combinations of basis states, constructive and destructive interference of probability amplitudes.", "Coexistence of multiple states simultaneously"),
    (6, "Quantum Measurement", "क्वांटम मापन", "The Born rule, projection operators, wavefunction collapse, and non-destructive weak measurements.", "Wavefunction collapse and probability extraction"),
    (7, "Bloch Sphere", "ब्लॉक स्फीयर", "Geometric 3D representation of single-qubit pure and mixed states on the unit sphere, polar angles theta and azimuthal phi.", "Geometric 3D visualization of qubits"),
    (8, "Quantum Gates", "क्वांटम गेट्स", "Single and multi-qubit unitary operations: Pauli X, Y, Z, Hadamard (H), Phase (S), T gate, CNOT, and SWAP.", "Unitary transformations that manipulate qubits"),
    (9, "Quantum Circuits", "क्वांटम परिपथ", "Circuit model of quantum computation, time-step sequencing, wire diagrams, and depth optimization.", "Composing algorithms using quantum circuit diagrams"),
    (10, "Entanglement", "क्वांटम उलझाव (Entanglement)", "EPR paradox, Bell states (|Phi+>, |Phi->, |Psi+>, |Psi->), non-locality, and CHSH inequality tests.", "Spooky action at a distance and non-separable states"),
    (11, "Quantum Interference", "क्वांटम व्यतिकरण (Interference)", "Constructive amplification of correct answer amplitudes and destructive cancellation of erroneous states.", "Amplifying correct solutions via phase differences"),
    (12, "Quantum Teleportation", "क्वांटम टेलीपोर्टेशन", "Transmitting an unknown quantum state using a shared Bell pair, two classical bits, and unitary recovery.", "State transfer protocol across arbitrary distances"),
    (13, "Superdense Coding", "सुपरडेंस कोडिंग", "Transmitting two classical bits of information using only one transmitted qubit via pre-shared entanglement.", "Transmitting 2 classical bits per 1 qubit"),
    (14, "Quantum Algorithms", "क्वांटम एल्गोरिदम", "Foundational principles of quantum algorithms: phase kickback, quantum Fourier transform, and oracles.", "Harnessing quantum mechanics for algorithmic speedups"),
    (15, "Deutsch-Jozsa Algorithm", "डॉयच-जोज़ा एल्गोरिदम", "The first deterministic quantum algorithm showing exponential advantage: testing constant vs balanced functions in 1 query.", "Deterministic 1-query separation vs classical 2^(N-1)+1"),
    (16, "Grover's Search Algorithm", "ग्रोवर का खोज एल्गोरिदम", "Quadratic speedup for unstructured search from O(N) to O(sqrt(N)) using amplitude amplification.", "Unstructured database search with quadratic speedup"),
    (17, "Shor's Algorithm", "शोर का एल्गोरिदम", "Polynomial-time integer factorization and discrete logarithms via Quantum Phase Estimation and order finding.", "Factoring large integers in polynomial time O((log N)^3)"),
    (18, "Quantum Error Correction", "क्वांटम त्रुटि सुधार", "Protecting delicate quantum states against decoherence: 3-qubit bit-flip code, Shor 9-qubit code, and Surface Codes.", "Overcoming decoherence and noise in quantum hardware"),
    (19, "Quantum Cryptography", "क्वांटम क्रिप्टोग्राफी", "Quantum Key Distribution (BB84 protocol, E91), no-cloning security, and post-quantum cryptography standards.", "Unconditionally secure communications based on physics"),
    (20, "Practical Quantum Computing Projects", "व्यावहारिक क्वांटम कंप्यूटिंग प्रोजेक्ट्स", "Building full-stack quantum applications: VQE for molecular ground state energy, QAOA for Max-Cut, and Qiskit workflows.", "End-to-end practical quantum algorithm implementation")
]

for ch_num, title, title_hi, desc, sub_theme in CURRICULUM_OUTLINE:
    if ch_num <= 3:
        continue  # Already detailed above
    
    CHAPTERS_DATA.append({
        "chapter_number": ch_num,
        "title": title,
        "title_hi": title_hi,
        "description": desc,
        "description_hi": desc,
        "learning_objectives": [
            f"Master core principles of {title}",
            f"Analyze mathematical formulation of {sub_theme}",
            f"Simulate corresponding circuits and state transformations in Quantum Lab",
            "Evaluate physical constraints and implementation challenges in modern quantum hardware"
        ],
        "learning_objectives_hi": [
            f"{title_hi} के मूल सिद्धांतों में महारत हासिल करें",
            f"{sub_theme} के गणितीय सूत्रीकरण का विश्लेषण करें",
            "क्वांटम लैब में परिपथों और अवस्था परिवर्तनों का अनुकरण करें"
        ],
        "summary": f"Chapter {ch_num} provides comprehensive mastery of {title}, covering both theoretical formulations and practical circuit implementations.",
        "summary_hi": f"अध्याय {ch_num} {title_hi} का व्यापक ज्ञान और व्यावहारिक परिपथ क्रियान्वयन प्रदान करता है।",
        "subchapters": [
            {
                "subchapter_number": f"{ch_num}.1",
                "title": f"Theoretical Foundations: {title}",
                "title_hi": f"सैद्धांतिक आधार: {title_hi}",
                "content": f"### Deep Dive into {title}\n\nIn this section, we examine the formal principles underlying **{title}**.\n\nKey theoretical properties:\n- **State Formulation**: How the system is described in linear algebraic Hilbert space.\n- **Unitary Operations**: The matrix operators and gate transformations acting upon the quantum register.\n- **Physical Significance**: How {sub_theme} drives quantum speedup or security guarantees in practical devices.",
                "important_concepts": [f"{title} Definition", "Mathematical Formulation", "Unitary Evolution", "Physical Implementation"],
                "diagram_type": "circuit" if "Algorithm" in title or "Gate" in title or "Circuit" in title or "Teleportation" in title else "bloch",
                "diagram_data": {"num_qubits": 2, "sample_gate": "H"}
            },
            {
                "subchapter_number": f"{ch_num}.2",
                "title": f"Circuit Construction & Quantum Lab Practice: {title}",
                "title_hi": f"परिपथ निर्माण और लैब अभ्यास: {title_hi}",
                "content": f"### Implementing {title} in Code & Circuits\n\nTo build intuition, we formulate the circuit for {title} step by step:\n\n```python\n# Quantum Circuit implementation for {title}\nqc = QuantumCircuit(2)\nqc.h(0)\nqc.cx(0, 1)\nqc.draw()\n```\n\nRun this circuit in the QuantNexus **Quantum Lab** to observe the measurement probability distributions and statevector evolutions.",
                "important_concepts": ["Circuit Architecture", "State Preparation", "Measurement Operator", "Simulation Benchmark"],
                "diagram_type": "chart",
                "diagram_data": {"chart_type": "probability", "states": ["|00>", "|01>", "|10>", "|11>"]}
            }
        ],
        "quiz": {
            "title": f"Chapter {ch_num} Knowledge Assessment",
            "title_hi": f"अध्याय {ch_num} ज्ञान मूल्यांकन",
            "time_limit_minutes": 10,
            "questions": [
                {
                    "question_text": f"What is the foundational principle underlying {title}?",
                    "question_text_hi": f"{title_hi} का मूलभूत सिद्धांत क्या है?",
                    "option_a": f"Linear unitary evolution in complex Hilbert space ({sub_theme})",
                    "option_b": "Classical Boolean deterministic NAND logic",
                    "option_c": "Relativistic gravitational wave interference",
                    "option_d": "Thermal diffusion in silicon semiconductor crystals",
                    "correct_option": "A",
                    "explanation": f"{title} operates via unitary operators acting on complex statevectors in Hilbert space.",
                    "explanation_hi": f"{title_hi} हिल्बर्ट स्पेस में एकात्मक ऑपरेटरों के माध्यम से कार्य करता है।"
                },
                {
                    "question_text": f"When evaluating the time complexity or resource requirement for {title}, what is the primary metric?",
                    "question_text_hi": f"{title_hi} के लिए समय जटिलता का प्राथमिक पैमाना क्या है?",
                    "option_a": "Circuit depth and two-qubit gate count",
                    "option_b": "Number of HDMI cables connected to the workstation",
                    "option_c": "Hard disk spindle rotation speed",
                    "option_d": "Monitor refresh rate in Hertz",
                    "correct_option": "A",
                    "explanation": "Quantum algorithm complexity is quantified primarily by circuit depth, total gate count, and especially non-local two-qubit gates (like CNOT or CZ).",
                    "explanation_hi": "क्वांटम जटिलता को परिपथ की गहराई और 2-क्यूबिट गेट्स की संख्या से मापा जाता है।"
                },
                {
                    "question_text": f"Which quantum phenomenon enables {title} to achieve its intended function?",
                    "question_text_hi": f"{title_hi} को कार्य करने में कौन सी क्वांटम परिघटना सक्षम बनाती है?",
                    "option_a": "Superposition and destructive phase interference",
                    "option_b": "Classical electron resistance (Ohm's Law)",
                    "option_c": "Aerodynamic lift force",
                    "option_d": "Magnetic disk fragmentation",
                    "correct_option": "A",
                    "explanation": "Quantum speedups and protocols rely fundamentally on superposition, phase interference, and entanglement.",
                    "explanation_hi": "क्वांटम लाभ सुपरपोजिशन, फेज इंटरफेरेंस और उलझाव (Entanglement) पर निर्भर करते हैं।"
                },
                {
                    "question_text": f"In a typical lab implementation of {title}, what is the final step before classical interpretation?",
                    "question_text_hi": f"{title_hi} के प्रयोगशाला क्रियान्वयन में अंतिम चरण क्या होता है?",
                    "option_a": "Projective measurement yielding a classical bitstring",
                    "option_b": "Formatting the flash memory drive",
                    "option_c": "Reversing thermodynamic entropy of the room",
                    "option_d": "Running an optical OCR scanner",
                    "correct_option": "A",
                    "explanation": "Measurement projects the final superposition state onto computational basis states, producing classical bits sampled according to the Born rule.",
                    "explanation_hi": "अंतिम चरण माप (Measurement) होता है जो क्लासिकल बिट्स उत्पन्न करता है।"
                }
            ]
        },
        "assignment": {
            "title": f"Laboratory Synthesis: {title}",
            "title_hi": f"प्रयोगशाला संश्लेषण: {title_hi}",
            "description": f"Design, document, and analyze a complete quantum circuit demonstrating {title}. Explain the mathematical state evolution at each stage and submit your writeup with screenshots or circuit logs from the QuantNexus Quantum Lab.",
            "instructions": "1. Write a clear summary explaining your chosen circuit parameters.\n2. Include the statevector or measurement histogram obtained in Quantum Lab.\n3. Accepted formats: PDF, DOCX, PNG, JPG, ZIP.",
            "instructions_hi": "1. चुने गए परिपथ मापदंडों का सारांश लिखें।\n2. क्वांटम लैब में प्राप्त हिस्टोग्राम शामिल करें।\n3. स्वीकृत प्रारूप: PDF, DOCX, PNG, JPG, ZIP।"
        }
    })

DEFAULT_ACHIEVEMENTS = [
    {
        "badge_key": "quantum_beginner",
        "name": "Quantum Beginner",
        "name_hi": "क्वांटम शुरुआत",
        "description": "Completed your first chapter in the quantum learning path.",
        "description_hi": "क्वांटम लर्निंग पाथ में अपना पहला अध्याय पूरा किया।",
        "icon": "Award",
        "xp_reward": 100,
        "category": "milestone"
    },
    {
        "badge_key": "qubit_explorer",
        "name": "Qubit Explorer",
        "name_hi": "क्यूबिट खोजकर्ता",
        "description": "Mastered the physics of single-qubit states and the Bloch sphere.",
        "description_hi": "एकल-क्यूबिट अवस्थाओं और ब्लॉक स्फीयर के भौतिकी में महारत हासिल की।",
        "icon": "Compass",
        "xp_reward": 250,
        "category": "milestone"
    },
    {
        "badge_key": "gate_master",
        "name": "Gate Master",
        "name_hi": "गेट मास्टर",
        "description": "Successfully constructed and simulated circuits with all elementary quantum gates.",
        "description_hi": "सभी बुनियादी क्वांटम गेट्स के साथ परिपथ बनाए और सिमुलेट किए।",
        "icon": "Cpu",
        "xp_reward": 350,
        "category": "lab"
    },
    {
        "badge_key": "circuit_builder",
        "name": "Circuit Builder",
        "name_hi": "परिपथ निर्माता",
        "description": "Built, tested, and ran your first multi-qubit entangled circuit in the Quantum Lab.",
        "description_hi": "क्वांटम लैब में अपना पहला बहु-क्यूबिट उलझा हुआ परिपथ बनाया।",
        "icon": "Sliders",
        "xp_reward": 500,
        "category": "lab"
    },
    {
        "badge_key": "quantum_algorithm_explorer",
        "name": "Quantum Algorithm Explorer",
        "name_hi": "एल्गोरिदम अन्वेषक",
        "description": "Successfully executed Deutsch-Jozsa, Grover, and Teleportation algorithms.",
        "description_hi": "डॉयच-जोज़ा, ग्रोवर और टेलीपोर्टेशन एल्गोरिदम सफलतापूर्वक निष्पादित किए।",
        "icon": "Zap",
        "xp_reward": 1000,
        "category": "mastery"
    }
]


def seed_database():
    print("Creating tables in database...")
    Base.metadata.create_all(bind=engine)
    db: Session = SessionLocal()

    try:
        # 1. Create or ensure Default Admin User
        admin_email = "admin@quantnexus.com"
        admin = db.query(User).filter(User.email == admin_email).first()
        if not admin:
            admin = User(
                full_name="QuantNexus Administrator",
                email=admin_email,
                phone_number="+1-800-QUANTUM",
                hashed_password=hash_password("Admin@QuantNexus2026!"),
                role="admin",
                is_active=True
            )
            db.add(admin)
            db.commit()
            db.refresh(admin)
            admin_profile = StudentProfile(
                user_id=admin.id,
                xp=5000,
                streak_count=10,
                current_level=10,
                bio="Lead Quantum System Administrator & Instructor",
                preferred_language="en",
                preferred_theme="dark"
            )
            db.add(admin_profile)
            db.commit()
            print(f"Created Admin account: {admin_email} / Admin@QuantNexus2026!")

        # 2. Create or ensure Default Student User
        student_email = "student@quantnexus.com"
        student = db.query(User).filter(User.email == student_email).first()
        if not student:
            student = User(
                full_name="Alex Mercer",
                email=student_email,
                phone_number="+1-555-0199",
                hashed_password=hash_password("Student@2026"),
                role="student",
                is_active=True
            )
            db.add(student)
            db.commit()
            db.refresh(student)
            student_profile = StudentProfile(
                user_id=student.id,
                xp=350,
                streak_count=3,
                current_level=2,
                bio="Quantum enthusiast and physics student.",
                preferred_language="en",
                preferred_theme="dark"
            )
            db.add(student_profile)
            db.commit()
            print(f"Created Student account: {student_email} / Student@2026")

        # 3. Seed Achievements
        for ach_data in DEFAULT_ACHIEVEMENTS:
            existing_ach = db.query(Achievement).filter(Achievement.badge_key == ach_data["badge_key"]).first()
            if not existing_ach:
                new_ach = Achievement(**ach_data)
                db.add(new_ach)
        db.commit()
        print("Achievements seeded.")

        # 4. Seed all 20 Chapters
        for ch_dict in CHAPTERS_DATA:
            ch_num = ch_dict["chapter_number"]
            existing_ch = db.query(Chapter).filter(Chapter.chapter_number == ch_num).first()
            if not existing_ch:
                chapter = Chapter(
                    chapter_number=ch_num,
                    title=ch_dict["title"],
                    title_hi=ch_dict["title_hi"],
                    description=ch_dict["description"],
                    description_hi=ch_dict["description_hi"],
                    learning_objectives=ch_dict["learning_objectives"],
                    learning_objectives_hi=ch_dict["learning_objectives_hi"],
                    summary=ch_dict["summary"],
                    summary_hi=ch_dict["summary_hi"],
                    order_index=ch_num
                )
                db.add(chapter)
                db.commit()
                db.refresh(chapter)

                # Subchapters
                for idx, sub in enumerate(ch_dict["subchapters"]):
                    subchapter = Subchapter(
                        chapter_id=chapter.id,
                        subchapter_number=sub["subchapter_number"],
                        title=sub["title"],
                        title_hi=sub.get("title_hi"),
                        content=sub["content"],
                        content_hi=sub.get("content_hi"),
                        important_concepts=sub["important_concepts"],
                        diagram_type=sub.get("diagram_type"),
                        diagram_data=sub.get("diagram_data"),
                        order_index=idx
                    )
                    db.add(subchapter)
                db.commit()

                # Quiz & Questions
                quiz_data = ch_dict["quiz"]
                quiz = Quiz(
                    chapter_id=chapter.id,
                    title=quiz_data["title"],
                    title_hi=quiz_data.get("title_hi"),
                    time_limit_minutes=quiz_data.get("time_limit_minutes", 10),
                    passing_score_percentage=70.0
                )
                db.add(quiz)
                db.commit()
                db.refresh(quiz)

                for q_idx, q_item in enumerate(quiz_data["questions"]):
                    question = QuizQuestion(
                        quiz_id=quiz.id,
                        question_text=q_item["question_text"],
                        question_text_hi=q_item.get("question_text_hi"),
                        option_a=q_item["option_a"],
                        option_b=q_item["option_b"],
                        option_c=q_item["option_c"],
                        option_d=q_item["option_d"],
                        correct_option=q_item["correct_option"],
                        explanation=q_item.get("explanation"),
                        explanation_hi=q_item.get("explanation_hi"),
                        order_index=q_idx
                    )
                    db.add(question)
                db.commit()

                # Assignment
                assign_data = ch_dict["assignment"]
                assignment = Assignment(
                    chapter_id=chapter.id,
                    title=assign_data["title"],
                    title_hi=assign_data.get("title_hi"),
                    description=assign_data["description"],
                    description_hi=assign_data.get("description_hi"),
                    instructions=assign_data["instructions"],
                    instructions_hi=assign_data.get("instructions_hi"),
                    max_score=100
                )
                db.add(assignment)
                db.commit()

        print(f"All 20 Chapters with Subchapters, Quizzes, Questions, and Assignments seeded successfully.")

        # 5. Initialize Chapter 1 progress for Student if not present
        ch1 = db.query(Chapter).filter(Chapter.chapter_number == 1).first()
        if ch1 and student:
            prog1 = db.query(ChapterProgress).filter(
                ChapterProgress.user_id == student.id,
                ChapterProgress.chapter_id == ch1.id
            ).first()
            if not prog1:
                prog1 = ChapterProgress(
                    user_id=student.id,
                    chapter_id=ch1.id,
                    status="in_progress",
                    quiz_passed=False,
                    assignment_submitted=False,
                    assignment_approved=False
                )
                db.add(prog1)
                db.commit()

        print("Database seeding completed.")
    finally:
        db.close()


if __name__ == "__main__":
    seed_database()
