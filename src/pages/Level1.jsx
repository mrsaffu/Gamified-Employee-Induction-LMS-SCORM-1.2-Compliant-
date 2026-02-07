import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { MdCheckCircle, MdCancel, MdEmojiEvents } from "react-icons/md";
import { useLearning } from "../contexts/LearningContext";
import content from "../data/content.json";
import "../styles/levels.css";

const Level1 = () => {
  const navigate = useNavigate();
  const { addScore, completeLevel, saveLevelProgress, level1Progress } =
    useLearning();
  const { level1 } = content;

  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [showFeedback, setShowFeedback] = useState(false);
  const [levelScore, setLevelScore] = useState(0);
  const [isComplete, setIsComplete] = useState(false);

  const questions = level1.quiz || [];

  useEffect(() => {
    if (level1Progress) {
      setCurrentQuestion(level1Progress.currentQuestion || 0);
      setSelectedAnswers(level1Progress.selectedAnswers || {});
      setLevelScore(level1Progress.levelScore || 0);
      setIsComplete(level1Progress.isComplete || false);
    }
  }, []);

  const handleAnswerSelect = (questionId, answerIndex) => {
    if (showFeedback || isComplete) return;
    setSelectedAnswers({ ...selectedAnswers, [questionId]: answerIndex });

    saveLevelProgress("level1Progress", {
      currentQuestion,
      selectedAnswers: { ...selectedAnswers, [questionId]: answerIndex },
      levelScore,
      isComplete: false,
    });
  };

  const handleSubmitAnswer = () => {
    if (selectedAnswers[questions[currentQuestion]?.id] === undefined) {
      alert("Please select an answer");
      return;
    }

    const question = questions[currentQuestion];
    const selected = selectedAnswers[question.id];
    const correct = selected === question.correct;

    setShowFeedback(true);

    if (correct) {
      const points = question.points || 50;
      setLevelScore(levelScore + points);
      addScore(points);
    }

    saveLevelProgress("level1Progress", {
      currentQuestion,
      selectedAnswers,
      levelScore: correct ? levelScore + (question.points || 50) : levelScore,
      isComplete: false,
    });

    setTimeout(() => {
      if (currentQuestion < questions.length - 1) {
        setCurrentQuestion(currentQuestion + 1);
        setShowFeedback(false);
      } else {
        setIsComplete(true);
        completeLevel(1);

        saveLevelProgress("level1Progress", {
          currentQuestion,
          selectedAnswers,
          levelScore: correct
            ? levelScore + (question.points || 50)
            : levelScore,
          isComplete: true,
        });

        setTimeout(() => navigate("/level2"), 2000);
      }
    }, 2000);
  };

  const question = questions[currentQuestion];
  const selectedAnswer = question ? selectedAnswers[question.id] : undefined;

  return (
    <motion.div
      className="content-wrapper level-page"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      {/* ================= HEADER ================= */}
      <section className="level-section level-header">
        <h1>{level1.title}</h1>
        <p className="text-muted">{level1.description}</p>
      </section>

      {/* ================= INSTRUCTION ================= */}
      <section className="level-section level-instruction">
        Read the “About Intellismith” section carefully and select the correct
        answer from the options below.
      </section>

      {/* ================= ABOUT INTELLISMITH ================= */}
      <section className="level-section level-about">
        <h2>{level1.overview.heading}</h2>
        <p>{level1.overview.content}</p>
      </section>

      {/* ================= QUIZ ================= */}
      <section className="level-section level-quiz">
        <h3>Quiz: Test Your Understanding</h3>

        <div className="badge badge-primary mb-lg">
          Question {currentQuestion + 1} of {questions.length}
        </div>

        <AnimatePresence mode="wait">
          {question && (
            <motion.div
              key={currentQuestion}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              <div className="quiz-container">
                <h2 className="quiz-question">{question.question}</h2>

                <div className="quiz-options quiz-options-grid">
                  {question.options.map((option, index) => {
                    const isSelected = selectedAnswer === index;
                    const isCorrectOption = index === question.correct;
                    const showResult = showFeedback;

                    return (
                      <motion.button
                        key={index}
                        className={`quiz-option ${isSelected ? "selected" : ""} ${
                          showResult && isCorrectOption ? "correct" : ""
                        } ${
                          showResult && isSelected && !isCorrectOption
                            ? "incorrect"
                            : ""
                        }`}
                        onClick={() => handleAnswerSelect(question.id, index)}
                        disabled={showFeedback || isComplete}
                        whileHover={!showFeedback ? { scale: 1.02, x: 6 } : {}}
                        whileTap={!showFeedback ? { scale: 0.98 } : {}}
                      >
                        {option}
                      </motion.button>
                    );
                  })}
                </div>

                <AnimatePresence>
                  {showFeedback && (
                    <motion.div
                      className={`quiz-feedback ${
                        selectedAnswer === question.correct
                          ? "correct"
                          : "incorrect"
                      }`}
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                    >
                      {selectedAnswer === question.correct ? (
                        <>
                          <MdCheckCircle /> Correct! +{question.points || 50}{" "}
                          points
                        </>
                      ) : (
                        <>
                          <MdCancel /> Incorrect. Correct answer:{" "}
                          {question.options[question.correct]}
                        </>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>

                {isComplete && (
                  <motion.div
                    className="quiz-feedback correct"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                  >
                    <MdEmojiEvents /> Level 1 Complete! Total: {levelScore}{" "}
                    points
                  </motion.div>
                )}

                {!isComplete && (
                  <div className="quiz-action">
                    <button
                      className="btn btn-primary btn-large"
                      onClick={handleSubmitAnswer}
                      disabled={selectedAnswer === undefined || showFeedback}
                    >
                      {showFeedback
                        ? currentQuestion < questions.length - 1
                          ? "Next →"
                          : "Complete"
                        : "Submit Answer"}
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>
    </motion.div>
  );
};

export default Level1;
