
import { useState } from "react";
import {
  BookOpen,
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  Minus,
  Plus,
  Highlighter,
  Volume2,
  Clock,
  Lightbulb,
  Languages,
  Bot,
  ChevronRight,
  CheckCircle2
} from "lucide-react";


import "./StudentDashboard.css";
import "./PassageViewer.css";

function PassageViewer() {
  const [fontSize, setFontSize] = useState(17);
  const [bookmarked, setBookmarked] = useState(false);
  const [highlightMode, setHighlightMode] = useState(false);
  const [activeWord, setActiveWord] = useState("perseverance");

  const vocabulary = [
    {
      word: "Perseverance",
      meaning: "The ability to continue trying despite difficulties.",
      example: "Her perseverance helped her achieve her goals."
    },
    {
      word: "Determination",
      meaning: "The quality of having a strong decision to do something.",
      example: "His determination helped him finish the project."
    },
    {
      word: "Obstacle",
      meaning: "Something that makes progress difficult.",
      example: "Lack of time was an obstacle to completing the task."
    },
    {
      word: "Achieve",
      meaning: "To successfully reach a goal or desired result.",
      example: "Students can achieve success through consistent effort."
    }
  ];

  const selectedWord = vocabulary.find(
    (item) => item.word.toLowerCase() === activeWord
  );

  const handleListen = () => {
    if (!("speechSynthesis" in window)) {
      alert("Text-to-speech is not supported in this browser.");
      return;
    }

    window.speechSynthesis.cancel();

    const passage = document.getElementById("reading-passage");
    const speech = new SpeechSynthesisUtterance(passage.innerText);

    speech.lang = "en-US";
    speech.rate = 0.9;

    window.speechSynthesis.speak(speech);
  };

  return (
    <div className="student-page">

        <div className="passage-content">

          <button className="back-to-library" type="button">
            <ArrowLeft size={16} />
            Back to Reading Library
          </button>

          <div className="passage-breadcrumb">
            Student Portal <ChevronRight size={13} />
            My Learning <ChevronRight size={13} />
            Reading Library <ChevronRight size={13} />
            <strong>Reading Passage</strong>
          </div>

          <div className="passage-layout">

            {/* MAIN READING AREA */}

            <section className="passage-main">

              <div className="passage-category">
                <span>INSPIRATIONAL</span>
                <span>GRADE 7</span>
                <span>EASY</span>
              </div>

              <h1>The Power of Perseverance</h1>

              <p className="passage-introduction">
                Discover how determination, patience, and consistent effort
                can help people overcome challenges and achieve their goals.
              </p>

              <div className="passage-information">
                <span>
                  <Clock size={15} />
                  10 min read
                </span>
                <span>
                  <BookOpen size={15} />
                  Reading Comprehension
                </span>
              </div>

              <div className="passage-toolbar">
                <div className="toolbar-group">
                  <span>Text Size</span>

                  <button
                    type="button"
                    onClick={() => setFontSize(Math.max(14, fontSize - 1))}
                    aria-label="Decrease text size"
                  >
                    <Minus size={15} />
                  </button>

                  <span className="font-size-value">{fontSize}</span>

                  <button
                    type="button"
                    onClick={() => setFontSize(Math.min(24, fontSize + 1))}
                    aria-label="Increase text size"
                  >
                    <Plus size={15} />
                  </button>
                </div>

                <div className="toolbar-actions">
                  <button
                    type="button"
                    className={highlightMode ? "tool-active" : ""}
                    onClick={() => setHighlightMode(!highlightMode)}
                    title="Highlight mode"
                  >
                    <Highlighter size={17} />
                    <span>Highlight</span>
                  </button>

                  <button type="button" onClick={handleListen}>
                    <Volume2 size={17} />
                    <span>Listen</span>
                  </button>

                  <button
                    type="button"
                    className={bookmarked ? "tool-active" : ""}
                    onClick={() => setBookmarked(!bookmarked)}
                  >
                    {bookmarked
                      ? <BookmarkCheck size={17} />
                      : <Bookmark size={17} />
                    }
                    <span>{bookmarked ? "Saved" : "Bookmark"}</span>
                  </button>
                </div>
              </div>

              <article
                id="reading-passage"
                className={`reading-article ${highlightMode ? "highlight-enabled" : ""}`}
                style={{ fontSize: `${fontSize}px` }}
              >
                <h2>A Journey of Determination</h2>

                <p>
                  Success does not always come easily. For many people,
                  achieving their dreams requires patience, hard work, and
                  the willingness to continue even when situations become
                  difficult. This ability is known as{" "}
                  <mark onClick={() => setActiveWord("perseverance")}>
                    perseverance
                  </mark>.
                </p>

                <p>
                  Imagine a student who struggles with understanding a
                  difficult lesson. At first, the student may feel
                  discouraged because the activities seem challenging.
                  However, instead of giving up, the student decides to
                  review the lesson, ask questions, and practice regularly.
                </p>

                <h2>Learning from Challenges</h2>

                <p>
                  Every challenge provides an opportunity to learn.
                  Sometimes, people encounter an{" "}
                  <mark onClick={() => setActiveWord("obstacle")}>
                    obstacle
                  </mark>
                  {" "}that prevents them from reaching their goals.
                  These experiences can teach valuable lessons about
                  patience, responsibility, and problem-solving.
                </p>

                <p>
                  With strong{" "}
                  <mark onClick={() => setActiveWord("determination")}>
                    determination
                  </mark>
                  , people become more willing to improve their skills
                  and find solutions. Mistakes should not always be viewed
                  as failures. Instead, they can become important steps
                  toward personal growth.
                </p>

                <h2>The Value of Consistent Effort</h2>

                <p>
                  Small efforts made every day can lead to meaningful
                  achievements. Reading regularly, practicing new skills,
                  and learning from feedback can help students{" "}
                  <mark onClick={() => setActiveWord("achieve")}>
                    achieve
                  </mark>
                  {" "}their academic goals.
                </p>

                <p>
                  Ultimately, perseverance reminds us that success is
                  not only about reaching the finish line. It is also
                  about the lessons learned, the effort given, and the
                  courage to keep moving forward.
                </p>

                <div className="passage-conclusion">
                  <Lightbulb size={20} />
                  <div>
                    <strong>Remember:</strong>
                    <p>
                      Every small step counts. Keep learning, keep
                      practicing, and never be afraid to try again.
                    </p>
                  </div>
                </div>
              </article>

              <div className="passage-bottom">
                <div>
                  <span>END OF READING MATERIAL</span>
                  <h3>Ready to test your understanding?</h3>
                  <p>Continue to the comprehension activity.</p>
                </div>

                <button type="button" className="comprehension-button">
                  Start Comprehension
                  <ChevronRight size={17} />
                </button>
              </div>

            </section>

            {/* RIGHT SIDEBAR */}

            <aside className="passage-sidebar">

              <div className="reading-tools-card">
                <div className="reading-sidebar-heading">
                  <BookOpen size={19} />
                  <h3>Reading Tools</h3>
                </div>

                <p>Use these tools to improve your reading experience.</p>

                <div className="reading-tool-item">
                  <div className="reading-tool-icon blue">
                    <Languages size={19} />
                  </div>
                  <div>
                    <strong>Vocabulary Helper</strong>
                    <span>Explore unfamiliar words.</span>
                  </div>
                </div>

                <div className="reading-tool-item">
                  <div className="reading-tool-icon orange">
                    <Highlighter size={19} />
                  </div>
                  <div>
                    <strong>Highlight Text</strong>
                    <span>Mark important information.</span>
                  </div>
                </div>

                <div className="reading-tool-item">
                  <div className="reading-tool-icon teal">
                    <Volume2 size={19} />
                  </div>
                  <div>
                    <strong>Listen to Reading</strong>
                    <span>Hear the passage aloud.</span>
                  </div>
                </div>
              </div>

              <div className="vocabulary-card">
                <div className="reading-sidebar-heading">
                  <Languages size={19} />
                  <h3>Vocabulary Corner</h3>
                </div>

                <p>Select a word to see its meaning.</p>

                <div className="vocabulary-list">
                  {vocabulary.map((item) => (
                    <button
                      type="button"
                      key={item.word}
                      className={`vocabulary-word ${
                        activeWord === item.word.toLowerCase() ? "selected" : ""
                      }`}
                      onClick={() =>
                        setActiveWord(item.word.toLowerCase())
                      }
                    >
                      {item.word}
                      <ChevronRight size={15} />
                    </button>
                  ))}
                </div>

                {selectedWord && (
                  <div className="word-definition">
                    <span>WORD MEANING</span>
                    <h4>{selectedWord.word}</h4>
                    <p>{selectedWord.meaning}</p>

                    <div className="word-example">
                      <strong>Example:</strong>
                      <p>{selectedWord.example}</p>
                    </div>
                  </div>
                )}
              </div>

              <div className="ai-helper-card">
                <div className="ai-helper-icon">
                  <Bot size={22} />
                </div>

                <h3>Need help understanding?</h3>

                <p>
                  Your AI Learning Assistant can help explain difficult
                  concepts and answer learning questions.
                </p>

                <button type="button" className="ai-helper-button">
                  Ask AI Tutor <ChevronRight size={15} />
                </button>
              </div>

              <div className="reading-completion-card">
                <div className="completion-icon">
                  <CheckCircle2 size={22} />
                </div>

                <div>
                  <strong>Reading Progress</strong>
                  <span>Material is ready to complete</span>
                </div>
              </div>

            </aside>

          </div>

          <footer className="dashboard-footer">
            © 2026 ReadRight. READ. UNDERSTAND. WRITE. IMPROVE.
          </footer>

        </div>
    </div>
  );
}

export default PassageViewer;
