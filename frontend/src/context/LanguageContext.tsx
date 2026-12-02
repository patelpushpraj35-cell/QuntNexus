'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

export type Language = 'en' | 'hi' | 'hi-en';

interface TranslationEntry {
  en: string;
  hi: string;
  'hi-en': string;
}

const translations: Record<string, TranslationEntry> = {
  // Navigation
  dashboard: { en: 'Dashboard', hi: 'डैशबोर्ड', 'hi-en': 'Dashboard' },
  myLearning: { en: 'My Learning', hi: 'मेरी शिक्षा', 'hi-en': 'Mera Learning' },
  allChapters: { en: 'All Chapters', hi: 'सभी अध्याय', 'hi-en': 'Saare Chapters' },
  quantumLab: { en: 'Quantum Lab', hi: 'क्वांटम लैब', 'hi-en': 'Quantum Lab' },
  myAssignments: { en: 'My Assignments', hi: 'मेरे असाइनमेंट', 'hi-en': 'Mere Assignments' },
  quizHistory: { en: 'Quiz History', hi: 'क्विज़ इतिहास', 'hi-en': 'Quiz History' },
  myProgress: { en: 'My Progress', hi: 'मेरी प्रगति', 'hi-en': 'Meri Progress' },
  profile: { en: 'Profile', hi: 'प्रोफ़ाइल', 'hi-en': 'Profile' },
  settings: { en: 'Settings', hi: 'सेटिंग्स', 'hi-en': 'Settings' },
  logout: { en: 'Logout', hi: 'लॉग आउट', 'hi-en': 'Logout Karein' },
  adminPanel: { en: 'Admin Panel', hi: 'व्यवस्थापक पैनल', 'hi-en': 'Admin Panel' },

  // Dashboard
  welcomeBack: { en: 'Welcome back', hi: 'वापसी पर स्वागत है', 'hi-en': 'Welcome Back' },
  continueLearning: { en: 'Continue Learning', hi: 'सीखना जारी रखें', 'hi-en': 'Padhai Jaari Rakhein' },
  overallProgress: { en: 'Overall Progress', hi: 'कुल प्रगति', 'hi-en': 'Overall Progress' },
  completedChapters: { en: 'Completed Chapters', hi: 'पूर्ण अध्याय', 'hi-en': 'Completed Chapters' },
  currentChapter: { en: 'Current Chapter', hi: 'वर्तमान अध्याय', 'hi-en': 'Current Chapter' },
  learningStreak: { en: 'Day Streak', hi: 'दिनों का स्ट्रीक', 'hi-en': 'Days Streak' },
  xpPoints: { en: 'XP Points', hi: 'एक्सपी पॉइंट्स', 'hi-en': 'XP Points' },
  currentLevel: { en: 'Level', hi: 'स्तर', 'hi-en': 'Level' },
  avgQuizScore: { en: 'Avg Quiz Score', hi: 'औसत क्विज़ स्कोर', 'hi-en': 'Avg Quiz Score' },
  recommendedLesson: { en: 'Recommended Next Lesson', hi: 'अनुशंसित अगला पाठ', 'hi-en': 'Recommended Agla Lesson' },
  totalLearningTime: { en: 'Total Learning Time', hi: 'कुल सीखने का समय', 'hi-en': 'Total Learning Time' },
  hours: { en: 'hrs', hi: 'घंटे', 'hi-en': 'ghante' },
  minutes: { en: 'mins', hi: 'मिनट', 'hi-en': 'mins' },

  // Statuses
  locked: { en: 'Locked', hi: 'लॉक किया हुआ', 'hi-en': 'Locked Hai' },
  inProgress: { en: 'In Progress', hi: 'प्रगति में', 'hi-en': 'Chalu Hai' },
  quizPending: { en: 'Quiz Pending', hi: 'क्विज़ बाकी है', 'hi-en': 'Quiz Baki Hai' },
  quizFailed: { en: 'Quiz Retake Needed', hi: 'क्विज़ दोबारा दें', 'hi-en': 'Retake Zaruri (Fail)' },
  quizPassed: { en: 'Quiz Passed (≥70%)', hi: 'क्विज़ उत्तीर्ण (≥70%)', 'hi-en': 'Quiz Pass (≥70%)' },
  assignmentPending: { en: 'Assignment Pending', hi: 'असाइनमेंट बाकी है', 'hi-en': 'Assignment Baki Hai' },
  submitted: { en: 'Under Review', hi: 'समीक्षाधीन', 'hi-en': 'Review Me Hai' },
  approved: { en: 'Approved & Completed', hi: 'स्वीकृत और पूर्ण', 'hi-en': 'Approved & Complete' },
  completed: { en: 'Completed', hi: 'पूर्ण', 'hi-en': 'Poora Hua' },

  // Chapter & LMS
  objectives: { en: 'Learning Objectives', hi: 'सीखने के उद्देश्य', 'hi-en': 'Key Objectives' },
  importantConcepts: { en: 'Important Concepts', hi: 'महत्वपूर्ण अवधारणाएं', 'hi-en': 'Zaruri Concepts' },
  markComplete: { en: 'Mark as Completed', hi: 'पूर्ण चिह्नित करें', 'hi-en': 'Complete Mark Karein' },
  completedSubchapter: { en: 'Subchapter Completed', hi: 'उप-अध्याय पूर्ण', 'hi-en': 'Module Ho Gaya' },
  takeQuiz: { en: 'Take Chapter Quiz', hi: 'अध्याय क्विज़ दें', 'hi-en': 'Chapter Quiz Dein' },
  viewAssignment: { en: 'View Assignment', hi: 'असाइनमेंट देखें', 'hi-en': 'Assignment Dekhein' },
  previous: { en: 'Previous', hi: 'पिछला', 'hi-en': 'Peechhe' },
  next: { en: 'Next', hi: 'अगला', 'hi-en': 'Aage' },
  subchaptersNav: { en: 'Course Curriculum', hi: 'पाठ्यक्रम', 'hi-en': 'Course Curriculum' },
  resources: { en: 'Quantum Resources', hi: 'क्वांटम संसाधन', 'hi-en': 'Quantum Resources' },

  // Quiz
  timeRemaining: { en: 'Time Remaining', hi: 'शेष समय', 'hi-en': 'Bacha Hua Time' },
  question: { en: 'Question', hi: 'प्रश्न', 'hi-en': 'Sawaal' },
  of: { en: 'of', hi: 'का', 'hi-en': 'ka' },
  submitQuiz: { en: 'Submit Quiz', hi: 'क्विज़ सबमिट करें', 'hi-en': 'Quiz Submit Karein' },
  quizResults: { en: 'Quiz Results', hi: 'क्विज़ परिणाम', 'hi-en': 'Quiz Result' },
  passingScoreRequired: { en: 'Minimum 70% required to unlock assignment', hi: 'असाइनमेंट अनलॉक करने के लिए कम से कम 70% आवश्यक है', 'hi-en': 'Assignment kholne ke liye kam se kam 70% score chahiye' },
  congratulationsPassed: { en: 'Congratulations! You passed the quiz.', hi: 'बधाई हो! आपने क्विज़ पास कर ली है।', 'hi-en': 'Badhai ho! Aapne quiz pass kar liya.' },
  failedRetakePrompt: { en: 'You scored below 70%. Review the concepts and retake the quiz.', hi: 'आपका स्कोर 70% से कम रहा। अवधारणाओं की समीक्षा करें और दोबारा प्रयास करें।', 'hi-en': 'Aapka score 70% se kam raha. Concepts dobara padhein aur retake karein.' },
  retakeQuiz: { en: 'Retake Quiz', hi: 'क्विज़ दोबारा दें', 'hi-en': 'Dobara Quiz Dein' },
  proceedToAssignment: { en: 'Proceed to Assignment', hi: 'असाइनमेंट पर जाएं', 'hi-en': 'Assignment Par Jayein' },

  // Assignment
  uploadAssignment: { en: 'Upload Assignment', hi: 'असाइनमेंट अपलोड करें', 'hi-en': 'Assignment Upload Karein' },
  dragDropFiles: { en: 'Drag and drop or browse files', hi: 'फ़ाइलें खींचें और छोड़ें या ब्राउज़ करें', 'hi-en': 'Files drag & drop ya browse karein' },
  acceptedFormats: { en: 'Accepted: PDF, DOCX, PNG, JPG, ZIP (Max 15MB)', hi: 'स्वीकृत: PDF, DOCX, PNG, JPG, ZIP (अधिकतम 15MB)', 'hi-en': 'Accepted formats: PDF, DOCX, PNG, JPG, ZIP (Max 15MB)' },
  submissionStatus: { en: 'Submission Status', hi: 'सबमिशन स्थिति', 'hi-en': 'Submission Status' },
  adminFeedback: { en: 'Instructor Feedback', hi: 'प्रशिक्षक की प्रतिक्रिया', 'hi-en': 'Teacher Feedback' },
  resubmit: { en: 'Upload New Revision', hi: 'नया संशोधन अपलोड करें', 'hi-en': 'Nayi Revision Bhejein' },

  // Quantum Lab
  circuitBuilder: { en: 'Circuit Builder', hi: 'सर्किट बिल्डर', 'hi-en': 'Circuit Builder' },
  codeEditor: { en: 'Code Editor', hi: 'कोड संपादक', 'hi-en': 'Code Editor' },
  runCircuit: { en: 'Run Circuit', hi: 'सर्किट चलाएं', 'hi-en': 'Circuit Run Karein' },
  runCode: { en: 'Run Code', hi: 'कोड चलाएं', 'hi-en': 'Code Run Karein' },
  resetCircuit: { en: 'Reset Circuit', hi: 'सर्किट रीसेट करें', 'hi-en': 'Reset Karein' },
  prebuiltExperiments: { en: 'Prebuilt Experiments', hi: 'पहले से तैयार प्रयोग', 'hi-en': 'Ready Experiments' },
  measurementProbabilities: { en: 'Measurement Probabilities', hi: 'माप प्रायिकताएं', 'hi-en': 'Probabilities Graph' },
  statevectorInspection: { en: 'Statevector Amplitudes', hi: 'स्टेटवेक्टर आयाम', 'hi-en': 'Statevector Amplitudes' },
  blochSphere: { en: 'Bloch Sphere Angles', hi: 'ब्लॉक स्फीयर कोण', 'hi-en': 'Bloch Sphere Angles' },
  qubitsCount: { en: 'Number of Qubits', hi: 'क्यूबिट्स की संख्या', 'hi-en': 'Qubits Count' },
  shotsCount: { en: 'Shots', hi: 'शॉट्स', 'hi-en': 'Shots' },

  // Admin
  adminDashboard: { en: 'Admin Management Suite', hi: 'प्रशासक प्रबंधन सुइट', 'hi-en': 'Admin Suite' },
  studentsTab: { en: 'Students', hi: 'छात्र', 'hi-en': 'Students' },
  chaptersTab: { en: 'Chapters', hi: 'अध्याय', 'hi-en': 'Chapters' },
  assignmentsTab: { en: 'Assignment Reviews', hi: 'असाइनमेंट समीक्षा', 'hi-en': 'Assignment Reviews' },
  analyticsTab: { en: 'Analytics', hi: 'एनालिटिक्स', 'hi-en': 'Analytics' },
  approve: { en: 'Approve & Unlock Next Chapter', hi: 'स्वीकृत करें और अगला अध्याय खोलें', 'hi-en': 'Approve Karein & Agla Chapter Kholein' },
  reject: { en: 'Request Revision', hi: 'संशोधन का अनुरोध करें', 'hi-en': 'Revision Ka Request Karein' }
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType>({
  language: 'en',
  setLanguage: () => {},
  t: (key: string) => key,
});

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>('en');

  useEffect(() => {
    const saved = localStorage.getItem('quantnexus_lang') as Language;
    if (saved === 'en' || saved === 'hi' || saved === 'hi-en') {
      setLanguageState(saved);
    }
  }, []);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('quantnexus_lang', lang);
  };

  const t = (key: string): string => {
    const entry = translations[key];
    if (!entry) return key;
    return entry[language] || entry.en || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
