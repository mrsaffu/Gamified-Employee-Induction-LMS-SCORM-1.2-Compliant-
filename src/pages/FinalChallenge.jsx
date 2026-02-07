import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  MdElectricBolt,
  MdCheckCircle,
  MdCancel,
  MdAccessTime,
  MdVideoLibrary,
  MdHelpOutline,
  MdPlayArrow,
  MdPause,
  MdWarning,
  MdLock,
} from "react-icons/md";
import { useLearning } from "../contexts/LearningContext";
import { useScorm } from "../services/scormService";
import content from "../data/content.json";
import finalVideo from "../../public/video/final.mp4";

const FinalChallenge = () => {
  const navigate = useNavigate();
  const { addScore, completeLevel, earnBadge, setFinalChallengeTimeTaken } =
    useLearning();
  const { setCompletionStatus, setScore: setScormScore } = useScorm();
  const { finalChallenge } = content;
  const videoRef = useRef(null);
  const questionsShown = useRef(new Set());

  const [showRules, setShowRules] = useState(true);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [isComplete, setIsComplete] = useState(false);
  const [finalScore, setFinalScore] = useState(0);
  const [showScorecard, setShowScorecard] = useState(false);
  const [videoTime, setVideoTime] = useState(0);
  const [showQuestion, setShowQuestion] = useState(false);
  const [questionTimeRemaining, setQuestionTimeRemaining] = useState(
    finalChallenge.questionTimeLimit || 5,
  );
  const [isAnswerLocked, setIsAnswerLocked] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [startTime, setStartTime] = useState(null);

  const questionTimeoutRef = useRef(null);

  // HANDLER FUNCTIONS (defined first)
  const handleAutoSubmit = () => {
    setIsAnswerLocked(true);

    if (questionTimeoutRef.current) {
      clearTimeout(questionTimeoutRef.current);
      questionTimeoutRef.current = null;
    }

    const question = finalChallenge.questions[currentQuestion];
    let points = 0;

    if (selectedAnswer !== null && selectedAnswer === question.correct) {
      points = question.points;
      // addScore(points)
    }

    setSelectedAnswers((prev) => ({
      ...prev,
      [question.id]: selectedAnswer !== null ? selectedAnswer : -1,
    }));

    setTimeout(() => {
      if (currentQuestion < finalChallenge.questions.length - 1) {
        if (videoRef.current) {
          videoRef.current.play();
        }
        setCurrentQuestion(currentQuestion + 1);
        setShowQuestion(false);
        setQuestionTimeRemaining(finalChallenge.questionTimeLimit || 5);
        setIsAnswerLocked(false);
        setSelectedAnswer(null);
      } else {
        finishQuiz();
      }
    }, 1500);
  };

  // EFFECTS - All video/timing logic
  useEffect(() => {
    // Only attach listener when quiz screen (video) is visible
    if (showRules) return;
    const video = videoRef.current;
    if (!video) return;

    const handleTimeUpdate = () => {
      const currentTime = video.currentTime;
      setVideoTime(Math.floor(currentTime));
      // Verbose debug: show current time and questions shown state
      try {
        console.debug(
          `timeupdate: ${currentTime.toFixed(2)}s | shown: ${Array.from(questionsShown.current).join(",")}`,
        );
      } catch (e) {
        // ignore
      }

      // Find the current question based on video time
      const nextQuestion = finalChallenge.questions.find(
        (q) =>
          currentTime >= q.videoTimeStart && !questionsShown.current.has(q.id),
      );

      if (nextQuestion) {
        console.log(
          `✓✓✓ QUESTION ${nextQuestion.id} APPEARING AT ${Math.floor(currentTime)}s (target: ${nextQuestion.videoTimeStart}s)`,
        );
        questionsShown.current.add(nextQuestion.id);
        setCurrentQuestion(finalChallenge.questions.indexOf(nextQuestion));

        // Pause video
        video.pause();

        // Show question
        setShowQuestion(true);
        setQuestionTimeRemaining(finalChallenge.questionTimeLimit || 5);
        setSelectedAnswer(null);
        setIsAnswerLocked(false);
      }
    };

    video.addEventListener("timeupdate", handleTimeUpdate, false);

    return () => {
      video.removeEventListener("timeupdate", handleTimeUpdate, false);
    };
  }, [finalChallenge.questions, finalChallenge.questionTimeLimit, showRules]);

  // Timer countdown when question is shown
  useEffect(() => {
    if (!showQuestion || isAnswerLocked || isComplete) return;

    const timer = setInterval(() => {
      setQuestionTimeRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          // Auto-submit
          setTimeout(() => {
            handleAutoSubmit();
          }, 0);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [showQuestion, isAnswerLocked, isComplete]);

  const handleStartQuiz = () => {
    setShowRules(false);
    setStartTime(Date.now());
    console.log(
      "Quiz started, questions available:",
      finalChallenge.questions.length,
    );
    setTimeout(() => {
      if (videoRef.current) {
        console.log("Playing video");
        videoRef.current.play();
      }
    }, 500);
  };

  const handleAnswerSelect = (answerIndex) => {
    if (isAnswerLocked || !showQuestion) return;
    setSelectedAnswer(answerIndex);
  };

  const calculateFinalScore = () => {
    const totalPossible = finalChallenge.questions.reduce(
      (sum, q) => sum + q.points,
      0,
    );

    // Commit FINAL score once (already accumulated per question)
    addScore(finalScore);

    // Sync with SCORM
    setScormScore(finalScore, totalPossible);
    setCompletionStatus("passed");

    // Mark final challenge complete
    completeLevel(4);

    // Time taken
    const timeUsed = startTime
      ? Math.floor((Date.now() - startTime) / 1000)
      : 0;

    setFinalChallengeTimeTaken(timeUsed);

    // Badges
    if (finalScore === totalPossible) {
      earnBadge("perfect-score");
    }

    if (timeUsed < 60) {
      earnBadge("speed-demon");
    }
  };

  const finishQuiz = () => {
    setIsComplete(true);
    calculateFinalScore();
  };

  // Previously auto-redirected after completion. Now require explicit user action.

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const question = finalChallenge.questions[currentQuestion];
  const correctAnswers = finalChallenge.questions.filter(
    (q) => selectedAnswers[q.id] === q.correct,
  ).length;
  const progressPercent = Math.round(
    (currentQuestion / Math.max(1, finalChallenge.questions.length)) * 100,
  );

  // RULES SCREEN
  if (showRules) {
    return (
      <motion.div
        className="content-wrapper"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        <div className="card">
          <div className=" final-title-center">
            <h2
              style={{
                fontSize: "1.75rem",
                fontWeight: 800,
                marginBottom: "0.5rem",
              }}
            >
              <MdElectricBolt
                style={{ display: "inline", marginRight: "0.5rem" }}
              />{" "}
              {finalChallenge.title}
            </h2>
            {finalChallenge.subtitle && (
              <p
                style={{
                  fontSize: "0.95rem",
                  color: "var(--color-text-muted)",
                  marginBottom: "1rem",
                }}
              >
                {finalChallenge.subtitle}
              </p>
            )}
          </div>

          <div className="card-body">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <div className="final-rules-wrapper">
                {/* RULES + OVERVIEW ROW */}
                <div className="final-rules-grid">
                  {/* RULES & REGULATIONS */}
                  <div className="final-rule-card rules-card">
                    <h3 className="final-section-title">
                      <MdWarning /> Rules & Regulations
                    </h3>

                    {finalChallenge.rules &&
                      finalChallenge.rules.map((rule, index) => (
                        <motion.div
                          key={index}
                          className="rule-item"
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.1 * index }}
                        >
                          <MdCheckCircle className="rule-icon" />
                          <span>{rule}</span>
                        </motion.div>
                      ))}
                  </div>

                  {/* CHALLENGE OVERVIEW */}
                  <div className="final-rule-card overview-card">
                    <h4 className="final-section-subtitle">
                      🎯 Challenge Overview
                    </h4>
                    <ul className="overview-list">
                      <li>
                        Total Questions:{" "}
                        <strong>{finalChallenge.questions.length}</strong>
                      </li>
                      <li>
                        Points per Question: <strong>100</strong>
                      </li>
                      <li>
                        Total Points Available:{" "}
                        <strong>{finalChallenge.points}</strong>
                      </li>
                      <li>
                        Time per Question:{" "}
                        <strong>
                          {finalChallenge.questionTimeLimit || 5} seconds
                        </strong>
                      </li>
                    </ul>
                  </div>
                </div>

                {/* IMPORTANT NOTES */}
                <div className="final-rule-card notes-card">
                  <h4 className="final-section-subtitle">⚠️ Important Notes</h4>
                  <ul className="overview-list">
                    <li>
                      Once you start, <strong>you cannot go back</strong> to
                      previous questions
                    </li>
                    <li>
                      The video will <strong>auto-pause</strong> when a question
                      appears
                    </li>
                    <li>You must answer within the time limit</li>
                    <li>
                      <strong>No answer selected = 0 points</strong> for that
                      question
                    </li>
                  </ul>
                </div>

                {/* START BUTTON */}
                <div className="final-start-btn">
                  <motion.button
                    className=" btn-final-start"
                    onClick={handleStartQuiz}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    🚀 Start Challenge
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </motion.div>
    );
  }

  // QUIZ SCREEN
  return (
    <motion.div
      className="content-wrapper"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <div className="card final-challenge-wrapper">
        <div className=" quiz-header">
         <div className="head">
           <h2 
            style={{
              fontSize: "1.5rem",
              fontWeight: 1000,
              marginBottom: "0.25rem",
            }}
          >
            {finalChallenge.title}
          </h2>
          {finalChallenge.subtitle && (
            <p
              style={{
                fontSize: "0.85rem",
                color: "var(--color-text-muted)",
                marginBottom: "1rem",
              }}
            >
              {finalChallenge.subtitle}
            </p>
          )}
         </div>
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              gap: "2rem",
              marginTop: "1rem",
              flexWrap: "wrap",
            }}
          >
            <div className="badge badge-primary">
              📹 {formatTime(videoTime)} /{" "}
              {formatTime(finalChallenge.videoDuration || 90)}
            </div>
            <div className="badge badge-info">
              ❓ Question {currentQuestion + 1} /{" "}
              {finalChallenge.questions.length}
            </div>
            {showQuestion && (
              <motion.div
                className="badge badge-danger"
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ repeat: Infinity, duration: 1 }}
              >
                ⏱️ {questionTimeRemaining}s
              </motion.div>
            )}
          </div>
        </div>

        <div className="card-body" style={{ paddingBottom: "3rem" }}>
          <div className="final-challenge-grid">
            <div className="final-challenge-left">
              <div style={{ textAlign: "center", marginBottom: "1rem" }}>
                <h3
                  style={{
                    fontSize: "1.05rem",
                    fontWeight: 700,
                    color: "var(--color-text-primary)",
                    margin: "0 0 0.5rem 0",
                  }}
                >
                  Watch & Answer
                </h3>
              </div>
              <div className="video-container" style={{ position: "relative" }}>
                <div className="video-top-progress">
                  <div
                    className="video-progress"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
                <video
                  ref={videoRef}
                  width="100%"
                  height="auto"
                  controls
                  style={{
                    borderRadius: "8px",
                    maxHeight: "600px",
                    border: showQuestion
                      ? "3px solid #ff6b6b"
                      : "3px solid #0d6efd",
                  }}
                >
                  <source src={finalVideo} type="video/mp4" />
                  Your browser does not support the video tag.
                </video>
                {isAnswerLocked && showQuestion && (
                  <div className="video-locked-overlay">
                    <div className="lock-inner">
                      <MdLock style={{ marginRight: "0.5rem" }} /> Interaction
                      Locked
                    </div>
                  </div>
                )}
                {showQuestion && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    style={{
                      position: "absolute",
                      top: "10px",
                      right: "10px",
                      backgroundColor: "#ff6b6b",
                      color: "white",
                      padding: "0.5rem 1rem",
                      borderRadius: "20px",
                      fontSize: "0.95rem",
                      fontWeight: "700",
                      display: "flex",
                      alignItems: "center",
                      gap: "0.5rem",
                    }}
                  >
                    <MdPause /> PAUSED
                  </motion.div>
                )}
              </div>

              <div
                style={{
                  marginTop: "0.75rem",
                  display: "flex",
                  justifyContent: "space-between",
                  gap: "0.75rem",
                }}
              >
                <div className="badge badge-primary">
                  <MdVideoLibrary style={{ marginRight: "0.5rem" }} />{" "}
                  {formatTime(videoTime)} /{" "}
                  {formatTime(finalChallenge.videoDuration || 90)}
                </div>
                <div className="badge badge-info">
                  <MdHelpOutline style={{ marginRight: "0.5rem" }} /> Question{" "}
                  {currentQuestion + 1} / {finalChallenge.questions.length}
                </div>
              </div>
            </div>

            <div className="final-challenge-right">
              <div className="fc-meta">
                {showQuestion ? (
                  <div className="badge badge-danger">
                    <MdAccessTime style={{ marginRight: "0.5rem" }} />{" "}
                    {questionTimeRemaining}s
                  </div>
                ) : (
                  <div
                    style={{
                      color: "var(--color-text-muted)",
                      fontSize: "0.95rem",
                    }}
                  >
                    Next question at{" "}
                    {formatTime(
                      finalChallenge.questions[currentQuestion]
                        ?.videoTimeStart || 0,
                    )}
                  </div>
                )}
                <div
                  style={{
                    fontSize: "0.95rem",
                    color: "var(--color-text-muted)",
                  }}
                >
                  Total: {finalChallenge.points} pts
                </div>
              </div>

              {!isComplete ? (
                <>
                  <AnimatePresence mode="wait">
                    {showQuestion && question && (
                      <motion.div
                        key={currentQuestion}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ duration: 0.3 }}
                      >
                        <div
                          style={{
                            backgroundColor:
                              "linear-gradient(135deg, #ffffff 0%, #f9fafb 100%)",
                            border: "2px solid #e5e7eb",
                            borderRadius: "12px",
                            padding: "1.5rem",
                            boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
                          }}
                        >
                          <div style={{ marginBottom: "1.5rem" }}>
                            <motion.div
                              style={{
                                display: "inline-flex",
                                alignItems: "center",
                                gap: "0.5rem",
                                backgroundColor:
                                  questionTimeRemaining <= 2
                                    ? "#ef4444"
                                    : "#0891b2",
                                color: "white",
                                padding: "0.5rem 1rem",
                                borderRadius: "999px",
                                fontSize: "1rem",
                                fontWeight: 700,
                              }}
                              animate={{
                                scale:
                                  questionTimeRemaining <= 2 ? [1, 1.05, 1] : 1,
                              }}
                              transition={{ repeat: Infinity, duration: 0.5 }}
                            >
                              <MdAccessTime /> {questionTimeRemaining} seconds
                            </motion.div>
                          </div>

                          <h3
                            className="quiz-question"
                            style={{
                              marginBottom: "1.25rem",
                              fontSize: "1.15rem",
                              fontWeight: 700,
                              color: "var(--color-text-primary)",
                            }}
                          >
                            {question.question}
                          </h3>

                          <div
                            className="quiz-options"
                            style={{
                              display: "flex",
                              flexDirection: "column",
                              gap: "0.75rem",
                            }}
                          >
                            {question.options.map((option, index) => {
                              const isSelected = selectedAnswer === index;
                              const isCorrectOption =
                                index === question.correct;
                              const showResult = isAnswerLocked;

                              return (
                                <motion.button
                                  key={index}
                                  className={`quiz-option ${isSelected ? "selected" : ""} ${
                                    showResult && isCorrectOption
                                      ? "correct"
                                      : ""
                                  } ${showResult && isSelected && !isCorrectOption ? "incorrect" : ""}`}
                                  onClick={() => handleAnswerSelect(index)}
                                  disabled={isAnswerLocked}
                                  whileHover={
                                    !isAnswerLocked ? { scale: 1.01, x: 6 } : {}
                                  }
                                  whileTap={
                                    !isAnswerLocked ? { scale: 0.98 } : {}
                                  }
                                  style={{
                                    padding: "1rem 1.25rem",
                                    fontSize: "1rem",
                                    borderRadius: "10px",
                                    opacity:
                                      isAnswerLocked &&
                                      !isSelected &&
                                      !isCorrectOption
                                        ? 0.5
                                        : 1,
                                    cursor: isAnswerLocked
                                      ? "not-allowed"
                                      : "pointer",
                                    transition: "all 0.2s ease",
                                  }}
                                >
                                  {option}
                                </motion.button>
                              );
                            })}
                          </div>

                          <AnimatePresence>
                            {isAnswerLocked && (
                              <motion.div
                                className={`quiz-feedback ${selectedAnswer === question.correct ? "correct" : "incorrect"}`}
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0 }}
                                style={{ marginTop: "1.5rem" }}
                              >
                                {selectedAnswer === null ? (
                                  <>
                                    <MdAccessTime
                                      style={{
                                        display: "inline",
                                        marginRight: "0.5rem",
                                      }}
                                    />{" "}
                                    Time's up! No answer selected. 0 points
                                  </>
                                ) : selectedAnswer === question.correct ? (
                                  <>
                                    <MdCheckCircle
                                      style={{
                                        display: "inline",
                                        marginRight: "0.5rem",
                                      }}
                                    />{" "}
                                    Correct! +{question.points} points
                                  </>
                                ) : (
                                  <>
                                    <MdCancel
                                      style={{
                                        display: "inline",
                                        marginRight: "0.5rem",
                                      }}
                                    />{" "}
                                    Incorrect. Correct:{" "}
                                    {question.options[question.correct]}
                                  </>
                                )}
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {!showQuestion && !isComplete && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      style={{
                        textAlign: "left",
                        padding: "2rem",
                        backgroundColor: "#f0f8ff",
                        borderRadius: "8px",
                        marginTop: "0",
                      }}
                    >
                      <h3
                        style={{
                          marginBottom: "0.5rem",
                          display: "flex",
                          alignItems: "center",
                          gap: "0.5rem",
                        }}
                      >
                        <MdVideoLibrary /> Watch the video...
                      </h3>
                      <p
                        style={{
                          fontSize: "1.05rem",
                          color: "#666",
                          marginTop: "0.5rem",
                        }}
                      >
                        Question will appear at{" "}
                        {formatTime(
                          finalChallenge.questions[currentQuestion]
                            ?.videoTimeStart || 0,
                        )}
                      </p>
                      <p
                        style={{
                          fontSize: "0.95rem",
                          color: "#999",
                          marginTop: "0.5rem",
                        }}
                      >
                        Current time: {formatTime(videoTime)} | Expected time:{" "}
                        {formatTime(
                          finalChallenge.questions[currentQuestion]
                            ?.videoTimeStart || 0,
                        )}
                      </p>
                    </motion.div>
                  )}
                </>
              ) : (
                <>
                  {!showScorecard ? (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="text-center"
                    >
                      <motion.h2
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: "spring", stiffness: 200 }}
                        className="mb-lg"
                      >
                        Challenge Complete!
                      </motion.h2>

                      <div style={{ marginTop: "1rem" }}>
                        <p style={{ fontSize: "1rem", color: "#666" }}>
                          Your final score is ready. Click below to view the
                          scorecard and completion details.
                        </p>
                        <motion.button
                          className="btn btn-primary"
                          onClick={() => setShowScorecard(true)}
                          whileHover={{ scale: 1.03 }}
                          whileTap={{ scale: 0.97 }}
                          style={{ marginTop: "1rem" }}
                        >
                          View Scorecard
                        </motion.button>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="text-center"
                    >
                      <motion.h2
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: "spring", stiffness: 200 }}
                        className="mb-lg"
                      >
                        Challenge Complete!
                      </motion.h2>

                      <motion.div
                        className="quiz-feedback correct"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        style={{ padding: "2rem", borderRadius: "12px" }}
                      >
                        <h3
                          style={{
                            fontSize: "1.35rem",
                            fontWeight: 800,
                            marginBottom: "1rem",
                            color: "var(--color-success)",
                          }}
                        >
                          Final Score:{" "}
                          <span style={{ fontSize: "1.6rem" }}>
                            {finalScore}
                          </span>{" "}
                          /{" "}
                          {finalChallenge.questions.reduce(
                            (sum, q) => sum + q.points,
                            0,
                          )}{" "}
                          points
                        </h3>
                        <p style={{ fontSize: "1.1rem", marginTop: "1rem" }}>
                          {finalScore ===
                          finalChallenge.questions.reduce(
                            (sum, q) => sum + q.points,
                            0,
                          )
                            ? "⭐ Perfect Score! Exceptional performance!"
                            : `Great effort! You answered ${correctAnswers} out of ${finalChallenge.questions.length} correctly.`}
                        </p>
                      </motion.div>

                      <div
                        style={{
                          marginTop: "1.5rem",
                          display: "flex",
                          justifyContent: "center",
                          gap: "1rem",
                          flexWrap: "wrap",
                        }}
                      >
                        <motion.button
                          className="btn btn-primary"
                          onClick={() => navigate("/completion")}
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          style={{ minWidth: "200px", fontWeight: 700 }}
                        >
                          View Certificate & Badge
                        </motion.button>

                        <motion.button
                          className="btn btn-outline"
                          onClick={() => setShowScorecard(false)}
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                        >
                          Back
                        </motion.button>
                      </div>
                    </motion.div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default FinalChallenge;
