
import { useMemo, useState } from "react";
import {
  BookOpen,
  Search,
  Plus,
  Bookmark,
  BookmarkCheck,
  Volume2,
  Trash2,
  Languages,
  CheckCircle2,
  X,
  Filter,
  GraduationCap,
} from "lucide-react";


import "./StudentDashboard.css";
import "./VocabularyNotebook.css";

const initialWords = [
  {
    id: 1,
    word: "Perseverance",
    pronunciation: "/ˌpɜːrsəˈvɪrəns/",
    type: "Noun",
    meaning: "The ability to continue doing something despite difficulties.",
    example: "Her perseverance helped her achieve her goals.",
    category: "Personal Development",
    learned: true,
  },
  {
    id: 2,
    word: "Curious",
    pronunciation: "/ˈkjʊriəs/",
    type: "Adjective",
    meaning: "Eager to know or learn something.",
    example: "The curious student asked many questions.",
    category: "Personality",
    learned: false,
  },
  {
    id: 3,
    word: "Significant",
    pronunciation: "/sɪɡˈnɪfɪkənt/",
    type: "Adjective",
    meaning: "Important or meaningful.",
    example: "Education plays a significant role in society.",
    category: "Academic",
    learned: true,
  },
  {
    id: 4,
    word: "Determine",
    pronunciation: "/dɪˈtɜːrmɪn/",
    type: "Verb",
    meaning: "To decide or establish something.",
    example: "Your actions can determine your future.",
    category: "Academic",
    learned: false,
  },
  {
    id: 5,
    word: "Generous",
    pronunciation: "/ˈdʒenərəs/",
    type: "Adjective",
    meaning: "Willing to give or share with others.",
    example: "The generous woman donated books to the school.",
    category: "Personality",
    learned: false,
  },
  {
    id: 6,
    word: "Analyze",
    pronunciation: "/ˈænəlaɪz/",
    type: "Verb",
    meaning: "To examine something carefully to understand it.",
    example: "Students analyze the passage before answering.",
    category: "Academic",
    learned: true,
  },
];

function VocabularyNotebook() {
  const [words, setWords] = useState(initialWords);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All Words");
  const [showModal, setShowModal] = useState(false);
  const [selectedWord, setSelectedWord] = useState(null);
  const [newWord, setNewWord] = useState({
    word: "",
    pronunciation: "",
    type: "Noun",
    meaning: "",
    example: "",
    category: "Academic",
  });

  const learnedCount = words.filter((word) => word.learned).length;
  const remainingCount = words.length - learnedCount;

  const filteredWords = useMemo(() => {
    return words.filter((word) => {
      const matchesSearch =
        word.word.toLowerCase().includes(search.toLowerCase()) ||
        word.meaning.toLowerCase().includes(search.toLowerCase());

      const matchesFilter =
        filter === "All Words" ||
        (filter === "Learned" && word.learned) ||
        (filter === "Still Learning" && !word.learned);

      return matchesSearch && matchesFilter;
    });
  }, [words, search, filter]);

  const toggleLearned = (id) => {
    setWords((previous) =>
      previous.map((word) =>
        word.id === id ? { ...word, learned: !word.learned } : word
      )
    );
  };

  const deleteWord = (id) => {
    setWords((previous) => previous.filter((word) => word.id !== id));
    setSelectedWord(null);
  };

  const addWord = (e) => {
    e.preventDefault();

    if (!newWord.word.trim() || !newWord.meaning.trim()) return;

    const entry = {
      ...newWord,
      id: Date.now(),
      word: newWord.word.trim(),
      meaning: newWord.meaning.trim(),
      example: newWord.example.trim(),
      pronunciation: newWord.pronunciation.trim(),
      learned: false,
    };

    setWords((previous) => [entry, ...previous]);

    setNewWord({
      word: "",
      pronunciation: "",
      type: "Noun",
      meaning: "",
      example: "",
      category: "Academic",
    });

    setShowModal(false);
  };

  const pronounceWord = (word) => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();

      const speech = new SpeechSynthesisUtterance(word);
      speech.lang = "en-US";
      speech.rate = 0.85;

      window.speechSynthesis.speak(speech);
    }
  };

  return (
    <div className="student-page">

        <div className="vocabulary-page">
          <div className="vocabulary-heading">
            <div>
              <span className="vocabulary-eyebrow">
                <Languages size={14} /> BUILD YOUR ENGLISH VOCABULARY
              </span>
              <h1>Vocabulary Notebook</h1>
              <p>
                Save new words, understand their meanings, and build
                your vocabulary one word at a time.
              </p>
            </div>

            <button
              className="vocabulary-add-button"
              onClick={() => setShowModal(true)}
            >
              <Plus size={17} />
              Add New Word
            </button>
          </div>

          {/* Statistics */}
          <div className="vocabulary-stats">
            <div className="vocabulary-stat-card">
              <span className="vocabulary-stat-icon blue">
                <BookOpen size={21} />
              </span>
              <div>
                <h2>{words.length}</h2>
                <p>Total Saved Words</p>
              </div>
            </div>

            <div className="vocabulary-stat-card">
              <span className="vocabulary-stat-icon teal">
                <CheckCircle2 size={21} />
              </span>
              <div>
                <h2>{learnedCount}</h2>
                <p>Words Learned</p>
              </div>
            </div>

            <div className="vocabulary-stat-card">
              <span className="vocabulary-stat-icon orange">
                <Bookmark size={21} />
              </span>
              <div>
                <h2>{remainingCount}</h2>
                <p>Still Learning</p>
              </div>
            </div>

            <div className="vocabulary-stat-card">
              <span className="vocabulary-stat-icon purple">
                <GraduationCap size={21} />
              </span>
              <div>
                <h2>
                  {words.length
                    ? Math.round((learnedCount / words.length) * 100)
                    : 0}%
                </h2>
                <p>Learning Progress</p>
              </div>
            </div>
          </div>

          {/* Progress */}
          <section className="vocabulary-progress-panel">
            <div className="vocabulary-progress-info">
              <div>
                <h3>Your Vocabulary Progress</h3>
                <p>
                  Keep reviewing your saved words to improve your English.
                </p>
              </div>
              <strong>
                {words.length
                  ? Math.round((learnedCount / words.length) * 100)
                  : 0}%
              </strong>
            </div>

            <div className="vocabulary-progress-track">
              <div
                className="vocabulary-progress-fill"
                style={{
                  width: `${
                    words.length ? (learnedCount / words.length) * 100 : 0
                  }%`,
                }}
              />
            </div>
            <span>
              {learnedCount} of {words.length} words marked as learned
            </span>
          </section>

          {/* Search and filters */}
          <div className="vocabulary-toolbar">
            <div className="vocabulary-search">
              <Search size={17} />
              <input
                type="text"
                placeholder="Search words or meanings..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="vocabulary-filter">
              <Filter size={15} />
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              >
                <option>All Words</option>
                <option>Learned</option>
                <option>Still Learning</option>
              </select>
            </div>
          </div>

          {/* Word cards */}
          <div className="vocabulary-section-heading">
            <div>
              <h3>My Saved Words</h3>
              <p>{filteredWords.length} vocabulary entries found</p>
            </div>
          </div>

          <div className="vocabulary-grid">
            {filteredWords.map((word) => (
              <article className="vocabulary-word-card" key={word.id}>
                <div className="vocabulary-word-top">
                  <span
                    className={`vocabulary-word-status ${
                      word.learned ? "learned" : "learning"
                    }`}
                  >
                    {word.learned ? (
                      <><CheckCircle2 size={12} /> Learned</>
                    ) : (
                      <><Bookmark size={12} /> Still Learning</>
                    )}
                  </span>

                  <button
                    className="vocabulary-delete-button"
                    onClick={() => deleteWord(word.id)}
                    title="Delete word"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>

                <div className="vocabulary-word-title">
                  <div>
                    <h2>{word.word}</h2>
                    <span>{word.pronunciation || "Pronunciation not added"}</span>
                  </div>

                  <button
                    className="vocabulary-sound-button"
                    onClick={() => pronounceWord(word.word)}
                    title="Listen to pronunciation"
                  >
                    <Volume2 size={18} />
                  </button>
                </div>

                <div className="vocabulary-word-tags">
                  <span>{word.type}</span>
                  <span>{word.category}</span>
                </div>

                <div className="vocabulary-word-definition">
                  <label>MEANING</label>
                  <p>{word.meaning}</p>
                </div>

                {word.example && (
                  <div className="vocabulary-word-example">
                    <label>EXAMPLE SENTENCE</label>
                    <p>"{word.example}"</p>
                  </div>
                )}

                <div className="vocabulary-card-actions">
                  <button
                    className="vocabulary-view-button"
                    onClick={() => setSelectedWord(word)}
                  >
                    View Details
                  </button>

                  <button
                    className={`vocabulary-learn-button ${
                      word.learned ? "completed" : ""
                    }`}
                    onClick={() => toggleLearned(word.id)}
                  >
                    {word.learned ? (
                      <><BookmarkCheck size={15} /> Learned</>
                    ) : (
                      <><CheckCircle2 size={15} /> Mark Learned</>
                    )}
                  </button>
                </div>
              </article>
            ))}
          </div>

          {filteredWords.length === 0 && (
            <div className="vocabulary-empty">
              <BookOpen size={35} />
              <h3>No vocabulary words found</h3>
              <p>Try another search or add a new word to your notebook.</p>
              <button onClick={() => setShowModal(true)}>
                <Plus size={15} /> Add a Word
              </button>
            </div>
          )}

          <div className="vocabulary-tip">
            <span><GraduationCap size={21} /></span>
            <div>
              <h3>Vocabulary Learning Tip</h3>
              <p>
                Review your saved words regularly. Try using each new word
                in your own sentence to help you remember its meaning.
              </p>
            </div>
          </div>
        </div>

      {/* Add Word Modal */}
      {showModal && (
        <div
          className="vocabulary-modal-overlay"
          onClick={() => setShowModal(false)}
        >
          <div
            className="vocabulary-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="vocabulary-modal-heading">
              <div>
                <h2>Add New Vocabulary</h2>
                <p>Save a new word to your personal notebook.</p>
              </div>
              <button onClick={() => setShowModal(false)}>
                <X size={19} />
              </button>
            </div>

            <form onSubmit={addWord}>
              <label>Word *</label>
              <input
                required
                value={newWord.word}
                onChange={(e) =>
                  setNewWord({ ...newWord, word: e.target.value })
                }
                placeholder="Enter a vocabulary word"
              />

              <label>Pronunciation</label>
              <input
                value={newWord.pronunciation}
                onChange={(e) =>
                  setNewWord({ ...newWord, pronunciation: e.target.value })
                }
                placeholder="e.g. /ˈwɜːrd/"
              />

              <div className="vocabulary-form-row">
                <div>
                  <label>Part of Speech</label>
                  <select
                    value={newWord.type}
                    onChange={(e) =>
                      setNewWord({ ...newWord, type: e.target.value })
                    }
                  >
                    <option>Noun</option>
                    <option>Verb</option>
                    <option>Adjective</option>
                    <option>Adverb</option>
                    <option>Pronoun</option>
                    <option>Preposition</option>
                    <option>Conjunction</option>
                    <option>Interjection</option>
                  </select>
                </div>

                <div>
                  <label>Category</label>
                  <select
                    value={newWord.category}
                    onChange={(e) =>
                      setNewWord({ ...newWord, category: e.target.value })
                    }
                  >
                    <option>Academic</option>
                    <option>Personality</option>
                    <option>Personal Development</option>
                    <option>Literature</option>
                    <option>General</option>
                  </select>
                </div>
              </div>

              <label>Meaning *</label>
              <textarea
                required
                rows={3}
                value={newWord.meaning}
                onChange={(e) =>
                  setNewWord({ ...newWord, meaning: e.target.value })
                }
                placeholder="Write the definition of the word..."
              />

              <label>Example Sentence</label>
              <textarea
                rows={2}
                value={newWord.example}
                onChange={(e) =>
                  setNewWord({ ...newWord, example: e.target.value })
                }
                placeholder="Use the word in a sentence..."
              />

              <div className="vocabulary-modal-actions">
                <button
                  type="button"
                  className="vocabulary-cancel-button"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="vocabulary-save-button">
                  <Plus size={16} /> Save Word
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Word Details Modal */}
      {selectedWord && (
        <div
          className="vocabulary-modal-overlay"
          onClick={() => setSelectedWord(null)}
        >
          <div
            className="vocabulary-modal vocabulary-details-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="vocabulary-modal-heading">
              <div>
                <span className="vocabulary-eyebrow">WORD DETAILS</span>
                <h2>{selectedWord.word}</h2>
              </div>
              <button onClick={() => setSelectedWord(null)}>
                <X size={19} />
              </button>
            </div>

            <p className="vocabulary-detail-pronunciation">
              {selectedWord.pronunciation}
              <button onClick={() => pronounceWord(selectedWord.word)}>
                <Volume2 size={17} /> Listen
              </button>
            </p>

            <div className="vocabulary-detail-block">
              <label>PART OF SPEECH</label>
              <p>{selectedWord.type}</p>
            </div>

            <div className="vocabulary-detail-block">
              <label>MEANING</label>
              <p>{selectedWord.meaning}</p>
            </div>

            <div className="vocabulary-detail-block">
              <label>EXAMPLE SENTENCE</label>
              <p>{selectedWord.example || "No example sentence added."}</p>
            </div>

            <button
              className="vocabulary-save-button vocabulary-detail-done"
              onClick={() => {
                toggleLearned(selectedWord.id);
                setSelectedWord(null);
              }}
            >
              <CheckCircle2 size={16} /> Mark as Learned
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default VocabularyNotebook;
