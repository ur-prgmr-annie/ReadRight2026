import { useCallback, useEffect, useMemo, useState } from "react";
import { BookOpen, Search, Plus, Bookmark, BookmarkCheck, Volume2, Trash2, Languages, CheckCircle2, X, Filter, GraduationCap, RefreshCw } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import {
  addStudentVocabularyWord,
  deleteStudentVocabularyWord,
  getStudentVocabularyWords,
  setStudentVocabularyLearned,
} from "../../firebase/vocabularyService";
import "./StudentDashboard.css";
import "./VocabularyNotebook.css";

const emptyWord = { word: "", pronunciation: "", type: "Noun", meaning: "", example: "", category: "Academic" };

function VocabularyNotebook() {
  const { currentUser, loading: authLoading } = useAuth();
  const [words, setWords] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All Words");
  const [showModal, setShowModal] = useState(false);
  const [selectedWord, setSelectedWord] = useState(null);
  const [newWord, setNewWord] = useState(emptyWord);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyWordId, setBusyWordId] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadWords = useCallback(async () => {
    if (!currentUser?.uid) return;
    setLoading(true);
    setError("");
    try { setWords(await getStudentVocabularyWords(currentUser.uid)); }
    catch (loadError) { console.error("Unable to load vocabulary notebook:", loadError); setError(loadError.message || "Unable to load your vocabulary notebook."); }
    finally { setLoading(false); }
  }, [currentUser?.uid]);

  useEffect(() => {
    if (authLoading) return;
    if (currentUser?.uid) loadWords();
    else setLoading(false);
  }, [authLoading, currentUser?.uid, loadWords]);

  const learnedCount = words.filter((word) => word.learned).length;
  const remainingCount = words.length - learnedCount;
  const progress = words.length ? Math.round(learnedCount / words.length * 100) : 0;
  const filteredWords = useMemo(() => words.filter((word) => {
    const term = search.trim().toLocaleLowerCase();
    const matchesSearch = !term || [word.word, word.meaning, word.example, word.category].some((value) => String(value || "").toLocaleLowerCase().includes(term));
    const matchesStatus = filter === "All Words" || (filter === "Learned" ? word.learned : !word.learned);
    return matchesSearch && matchesStatus;
  }), [words, search, filter]);

  const pronounceWord = (word) => {
    if (!("speechSynthesis" in window)) {
      setError("Speech playback is not available in this browser.");
      return;
    }
    window.speechSynthesis.cancel();
    const speech = new SpeechSynthesisUtterance(word);
    speech.lang = "en-US";
    speech.rate = 0.85;
    window.speechSynthesis.speak(speech);
  };

  const addWord = async (event) => {
    event.preventDefault();
    if (!currentUser?.uid || saving) return;
    setSaving(true);
    setError("");
    setSuccess("");
    try {
      const entry = await addStudentVocabularyWord(currentUser.uid, newWord);
      setWords((previous) => [entry, ...previous]);
      setNewWord(emptyWord);
      setShowModal(false);
      setSuccess(`${entry.word} was saved to your notebook.`);
    } catch (saveError) {
      console.error("Unable to save vocabulary word:", saveError);
      setError(saveError.message || "Unable to save this word.");
    } finally { setSaving(false); }
  };

  const toggleLearned = async (word) => {
    if (!currentUser?.uid || busyWordId) return;
    const learned = !word.learned;
    setBusyWordId(word.id);
    setError("");
    setSuccess("");
    try {
      await setStudentVocabularyLearned(currentUser.uid, word.id, learned);
      setWords((previous) => previous.map((item) => item.id === word.id ? { ...item, learned } : item));
      setSelectedWord((selected) => selected?.id === word.id ? { ...selected, learned } : selected);
      setSuccess(learned ? `${word.word} marked as learned.` : `${word.word} moved back to still learning.`);
    } catch (updateError) {
      console.error("Unable to update vocabulary progress:", updateError);
      setError(updateError.message || "Unable to update this word.");
    } finally { setBusyWordId(""); }
  };

  const deleteWord = async (word) => {
    if (!currentUser?.uid || busyWordId) return;
    if (!window.confirm(`Delete “${word.word}” from your notebook?`)) return;
    setBusyWordId(word.id);
    setError("");
    setSuccess("");
    try {
      await deleteStudentVocabularyWord(currentUser.uid, word.id);
      setWords((previous) => previous.filter((item) => item.id !== word.id));
      setSelectedWord(null);
      setSuccess(`${word.word} was removed from your notebook.`);
    } catch (deleteError) {
      console.error("Unable to delete vocabulary word:", deleteError);
      setError(deleteError.message || "Unable to delete this word.");
    } finally { setBusyWordId(""); }
  };

  if (authLoading || loading) return <div className="student-page"><div className="vocabulary-page"><p>Loading your vocabulary notebook…</p></div></div>;
  if (!currentUser) return <div className="student-page"><div className="vocabulary-page"><p>Sign in to view your vocabulary notebook.</p></div></div>;

  return <div className="student-page"><div className="vocabulary-page">
    <div className="vocabulary-heading"><div><span className="vocabulary-eyebrow"><Languages size={14} /> BUILD YOUR ENGLISH VOCABULARY</span><h1>Vocabulary Notebook</h1><p>Save new words, understand their meanings, and build your vocabulary one word at a time.</p></div><button className="vocabulary-add-button" type="button" onClick={() => { setError(""); setShowModal(true); }}><Plus size={17} />Add New Word</button></div>
    {error && <div className="vocabulary-feedback error" role="alert">{error}<button type="button" onClick={loadWords}><RefreshCw size={14} /> Reload</button></div>}
    {success && <div className="vocabulary-feedback success" role="status">{success}</div>}

    <div className="vocabulary-stats"><div className="vocabulary-stat-card"><span className="vocabulary-stat-icon blue"><BookOpen size={21} /></span><div><h2>{words.length}</h2><p>Total Saved Words</p></div></div><div className="vocabulary-stat-card"><span className="vocabulary-stat-icon teal"><CheckCircle2 size={21} /></span><div><h2>{learnedCount}</h2><p>Words Learned</p></div></div><div className="vocabulary-stat-card"><span className="vocabulary-stat-icon orange"><Bookmark size={21} /></span><div><h2>{remainingCount}</h2><p>Still Learning</p></div></div><div className="vocabulary-stat-card"><span className="vocabulary-stat-icon purple"><GraduationCap size={21} /></span><div><h2>{progress}%</h2><p>Learning Progress</p></div></div></div>

    <section className="vocabulary-progress-panel"><div className="vocabulary-progress-info"><div><h3>Your Vocabulary Progress</h3><p>Keep reviewing your saved words to improve your English.</p></div><strong>{progress}%</strong></div><div className="vocabulary-progress-track"><div className="vocabulary-progress-fill" style={{ width: `${progress}%` }} /></div><span>{learnedCount} of {words.length} words marked as learned</span></section>

    <div className="vocabulary-toolbar"><div className="vocabulary-search"><Search size={17} /><input type="search" placeholder="Search words or meanings..." value={search} onChange={(event) => setSearch(event.target.value)} /></div><div className="vocabulary-filter"><Filter size={15} /><select value={filter} onChange={(event) => setFilter(event.target.value)}><option>All Words</option><option>Learned</option><option>Still Learning</option></select></div></div>
    <div className="vocabulary-section-heading"><div><h3>My Saved Words</h3><p>{filteredWords.length} vocabulary entries found</p></div></div>
    <div className="vocabulary-grid">{filteredWords.map((word) => <article className="vocabulary-word-card" key={word.id}><div className="vocabulary-word-top"><span className={`vocabulary-word-status ${word.learned ? "learned" : "learning"}`}>{word.learned ? <><CheckCircle2 size={12} /> Learned</> : <><Bookmark size={12} /> Still Learning</>}</span><button className="vocabulary-delete-button" type="button" onClick={() => deleteWord(word)} title="Delete word" disabled={busyWordId === word.id}><Trash2 size={15} /></button></div><div className="vocabulary-word-title"><div><h2>{word.word}</h2><span>{word.pronunciation || "Pronunciation not added"}</span></div><button className="vocabulary-sound-button" type="button" onClick={() => pronounceWord(word.word)} title="Listen to pronunciation"><Volume2 size={18} /></button></div><div className="vocabulary-word-tags"><span>{word.type || "Word"}</span><span>{word.category || "General"}</span></div><div className="vocabulary-word-definition"><label>MEANING</label><p>{word.meaning}</p></div>{word.example && <div className="vocabulary-word-example"><label>EXAMPLE SENTENCE</label><p>“{word.example}”</p></div>}<div className="vocabulary-card-actions"><button className="vocabulary-view-button" type="button" onClick={() => setSelectedWord(word)}>View Details</button><button className={`vocabulary-learn-button ${word.learned ? "completed" : ""}`} type="button" onClick={() => toggleLearned(word)} disabled={busyWordId === word.id}>{word.learned ? <><BookmarkCheck size={15} /> Learned</> : <><CheckCircle2 size={15} /> Mark Learned</>}</button></div></article>)}</div>
    {filteredWords.length === 0 && <div className="vocabulary-empty"><BookOpen size={35} /><h3>{words.length ? "No vocabulary words found" : "Your notebook is empty"}</h3><p>{words.length ? "Try another search or filter." : "Add a word with its meaning to begin building your vocabulary."}</p><button type="button" onClick={() => setShowModal(true)}><Plus size={15} /> Add a Word</button></div>}
    <div className="vocabulary-tip"><span><GraduationCap size={21} /></span><div><h3>Vocabulary Learning Tip</h3><p>Review your saved words regularly. Try using each new word in your own sentence to help you remember its meaning.</p></div></div>
  </div>

    {showModal && <div className="vocabulary-modal-overlay" onClick={() => !saving && setShowModal(false)}><div className="vocabulary-modal" onClick={(event) => event.stopPropagation()}><div className="vocabulary-modal-heading"><div><h2>Add New Vocabulary</h2><p>Save a new word to your personal notebook.</p></div><button type="button" aria-label="Close" onClick={() => !saving && setShowModal(false)}><X size={19} /></button></div><form onSubmit={addWord}><label>Word *</label><input required maxLength={80} value={newWord.word} onChange={(event) => setNewWord({ ...newWord, word: event.target.value })} placeholder="Enter a vocabulary word" /><label>Pronunciation</label><input maxLength={100} value={newWord.pronunciation} onChange={(event) => setNewWord({ ...newWord, pronunciation: event.target.value })} placeholder="e.g. /wɜːrd/" /><div className="vocabulary-form-row"><div><label>Part of Speech</label><select value={newWord.type} onChange={(event) => setNewWord({ ...newWord, type: event.target.value })}>{["Noun", "Verb", "Adjective", "Adverb", "Pronoun", "Preposition", "Conjunction", "Interjection"].map((type) => <option key={type}>{type}</option>)}</select></div><div><label>Category</label><select value={newWord.category} onChange={(event) => setNewWord({ ...newWord, category: event.target.value })}>{["Academic", "Personality", "Personal Development", "Literature", "General"].map((category) => <option key={category}>{category}</option>)}</select></div></div><label>Meaning *</label><textarea required maxLength={1000} rows={3} value={newWord.meaning} onChange={(event) => setNewWord({ ...newWord, meaning: event.target.value })} placeholder="Write the definition of the word..." /><label>Example Sentence</label><textarea maxLength={1000} rows={2} value={newWord.example} onChange={(event) => setNewWord({ ...newWord, example: event.target.value })} placeholder="Use the word in a sentence..." />{error && <div className="vocabulary-modal-error" role="alert">{error}</div>}<div className="vocabulary-modal-actions"><button type="button" className="vocabulary-cancel-button" onClick={() => !saving && setShowModal(false)} disabled={saving}>Cancel</button><button type="submit" className="vocabulary-save-button" disabled={saving}><Plus size={16} />{saving ? "Saving…" : "Save Word"}</button></div></form></div></div>}

    {selectedWord && <div className="vocabulary-modal-overlay" onClick={() => setSelectedWord(null)}><div className="vocabulary-modal vocabulary-details-modal" onClick={(event) => event.stopPropagation()}><div className="vocabulary-modal-heading"><div><span className="vocabulary-eyebrow">WORD DETAILS</span><h2>{selectedWord.word}</h2></div><button type="button" aria-label="Close details" onClick={() => setSelectedWord(null)}><X size={19} /></button></div><p className="vocabulary-detail-pronunciation">{selectedWord.pronunciation || "Pronunciation not added"}<button type="button" onClick={() => pronounceWord(selectedWord.word)}><Volume2 size={17} /> Listen</button></p><div className="vocabulary-detail-block"><label>PART OF SPEECH</label><p>{selectedWord.type || "Word"}</p></div><div className="vocabulary-detail-block"><label>MEANING</label><p>{selectedWord.meaning}</p></div>{selectedWord.example && <div className="vocabulary-detail-block"><label>EXAMPLE SENTENCE</label><p>{selectedWord.example}</p></div>}<button className="vocabulary-save-button vocabulary-detail-done" type="button" onClick={() => toggleLearned(selectedWord)}>{selectedWord.learned ? "Mark Still Learning" : "Mark as Learned"}</button></div></div>}
  </div>;
}

export default VocabularyNotebook;
