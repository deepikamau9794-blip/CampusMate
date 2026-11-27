import React, { useState, useEffect } from 'react';
import apiClient from '../../api/apiClient';
import { useToast } from '../../context/ToastContext';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import Modal from '../../components/common/Modal';
import {
  Library,
  Search,
  Sparkles,
  BookOpen,
  MapPin,
  CheckCircle2,
  BookmarkCheck,
  Send,
  Loader2,
  Info,
  Calendar
} from 'lucide-react';

export default function LibraryCatalog() {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [availableOnly, setAvailableOnly] = useState(false);

  // AI Recommendation State
  const [aiQuery, setAiQuery] = useState('');
  const [recommending, setRecommending] = useState(false);
  const [recommendations, setRecommendations] = useState(null);

  // Selected book for details modal
  const [selectedBook, setSelectedBook] = useState(null);
  const [reserving, setReserving] = useState(false);
  const { success, error, info } = useToast();

  const categories = [
    'All',
    'DBMS',
    'Operating Systems',
    'Data Structures',
    'Computer Networks',
    'Software Engineering',
    'Artificial Intelligence',
    'Machine Learning',
    'Object-Oriented Programming',
    'C/C++',
    'Python',
    'Digital Electronics',
    'Engineering Mathematics'
  ];

  const fetchBooks = async () => {
    try {
      setLoading(true);
      const params = {};
      if (search) params.search = search;
      if (category !== 'All') params.category = category;
      if (availableOnly) params.availableOnly = 'true';

      const res = await apiClient.get('/library/books', { params });
      if (res.data?.success) {
        setBooks(Array.isArray(res.data.data) ? res.data.data : []);
      }
    } catch (err) {
      console.error('[Fetch Books Error]', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchBooks();
    }, 200);
    return () => clearTimeout(timer);
  }, [search, category, availableOnly]);

  const handleAiRecommend = async (e) => {
    e.preventDefault();
    if (!aiQuery.trim()) return;

    setRecommending(true);
    try {
      const res = await apiClient.post('/library/books/ai-recommend', { query: aiQuery.trim() });
      if (res.data.success) {
        setRecommendations(res.data.data);
        info('AI recommendations ready based on college library catalog.');
      }
    } catch (err) {
      error('Failed to get AI recommendations: ' + (err.response?.data?.message || err.message));
    } finally {
      setRecommending(false);
    }
  };

  const handleReserve = async (bookId) => {
    setReserving(true);
    try {
      const res = await apiClient.post('/library/reserve', { bookId });
      if (res.data.success) {
        success(res.data.message);
        setSelectedBook(null);
      }
    } catch (err) {
      error(err.response?.data?.message || 'Could not place reservation.');
    } finally {
      setReserving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <Library className="w-6 h-6 text-indigo-600" />
            Smart Library Catalog
          </h1>
          <p className="text-xs text-slate-500 mt-1 font-medium">
            Search physical engineering textbooks, check real-time shelf copies, and request AI recommendations.
          </p>
        </div>
      </div>

      {/* AI Recommendation Banner */}
      <div className="bg-gradient-to-br from-indigo-900 via-indigo-850 to-slate-900 rounded-2xl p-5 sm:p-6 text-white shadow-md">
        <div className="flex items-center gap-2 text-indigo-200 text-xs font-semibold mb-2">
          <Sparkles className="w-4 h-4 text-indigo-400" />
          <span>AI Book Recommendation Assistant</span>
        </div>
        <h2 className="text-base sm:text-lg font-bold">What would you like to study or prepare for?</h2>
        <p className="text-xs text-indigo-200 mt-1 max-w-xl">
          Enter what you are looking for (e.g., "I want a beginner-friendly book to learn DBMS" or "good books on computer networks for gate"). AI matches against books actually available in our library.
        </p>

        <form onSubmit={handleAiRecommend} className="mt-4 flex flex-col sm:flex-row gap-2 max-w-2xl">
          <input
            type="text"
            value={aiQuery}
            onChange={(e) => setAiQuery(e.target.value)}
            placeholder="e.g. I want a beginner-friendly book to learn DBMS..."
            className="flex-1 px-4 py-2.5 bg-white/10 border border-white/20 rounded-xl text-sm placeholder:text-indigo-300/70 text-white focus:outline-none focus:ring-2 focus:ring-indigo-400 backdrop-blur-sm"
          />
          <button
            type="submit"
            disabled={recommending || !aiQuery.trim()}
            className="px-5 py-2.5 bg-indigo-500 hover:bg-indigo-400 text-white text-xs font-bold rounded-xl shadow-sm transition flex items-center justify-center gap-1.5 disabled:opacity-50"
          >
            {recommending ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" /> Matching...
              </>
            ) : (
              <>
                <Send className="w-3.5 h-3.5" /> Recommend
              </>
            )}
          </button>
        </form>

        {/* AI Recommendations Output */}
        {recommendations && (
          <div className="mt-4 pt-4 border-t border-white/10 space-y-3 animate-in fade-in duration-200">
            <p className="text-xs text-indigo-200 font-medium">
              💡 {recommendations.commentary}
            </p>
            {recommendations.recommendations?.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {recommendations.recommendations.map((rec, i) => (
                  <div
                    key={i}
                    onClick={() => setSelectedBook(rec.book)}
                    className="bg-white/10 hover:bg-white/20 p-3 rounded-xl border border-white/10 cursor-pointer transition"
                  >
                    <div className="flex items-start justify-between">
                      <h4 className="text-xs font-bold text-white line-clamp-1">{rec.book.title}</h4>
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 shrink-0 ml-2">
                        {rec.book.available_copies} available
                      </span>
                    </div>
                    <p className="text-[11px] text-indigo-200 mt-0.5">{rec.book.author}</p>
                    <p className="text-[11px] text-indigo-100/90 mt-2 bg-black/20 p-2 rounded-lg italic">
                      "{rec.reason}"
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Filters & Search */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm space-y-3">
        <div className="flex flex-col md:flex-row items-center justify-between gap-3">
          {/* Search bar */}
          <div className="relative w-full md:w-96">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by title, author, or ISBN..."
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition"
            />
          </div>

          {/* Availability checkbox */}
          <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer self-start md:self-auto">
            <input
              type="checkbox"
              checked={availableOnly}
              onChange={(e) => setAvailableOnly(e.target.checked)}
              className="rounded text-indigo-600 focus:ring-indigo-500 w-4 h-4"
            />
            Show only currently available copies
          </label>
        </div>

        {/* Category horizontal scroll bar */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 rounded-xl font-medium shrink-0 transition ${
                category === cat
                  ? 'bg-indigo-600 text-white font-semibold shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Books Grid */}
      {loading ? (
        <Loader message="Loading books from library database..." />
      ) : books.length === 0 ? (
        <EmptyState
          title="No books found"
          description="Try modifying your search keywords or switching category."
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {books.map((b) => (
            <div
              key={b.id}
              className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 hover:shadow-md hover:border-indigo-300 transition flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                    {b.category}
                  </span>
                  <span
                    className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                      b.available_copies > 0
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-rose-50 text-rose-700 border border-rose-200'
                    }`}
                  >
                    {b.available_copies > 0 ? `${b.available_copies} of ${b.total_copies} Available` : 'Checked Out'}
                  </span>
                </div>

                <h3 className="text-sm font-bold text-slate-900 line-clamp-2 leading-snug">
                  {b.title}
                </h3>
                <p className="text-xs text-slate-500 font-medium">by {b.author}</p>

                <p className="text-xs text-slate-600 line-clamp-2 pt-1 leading-relaxed">
                  {b.description || 'Core engineering syllabus textbook recommended for semester coursework.'}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 space-y-2.5">
                <div className="flex items-center justify-between text-[11px] text-slate-400 font-medium">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-indigo-500" /> Shelf: {b.shelf_location}
                  </span>
                  <span>Year: {b.publication_year}</span>
                </div>

                <button
                  onClick={() => setSelectedBook(b)}
                  className="w-full py-2 bg-slate-50 hover:bg-indigo-50 hover:text-indigo-600 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 transition"
                >
                  View Details & Shelf Location
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Book Details Modal */}
      {selectedBook && (
        <Modal
          isOpen={!!selectedBook}
          onClose={() => setSelectedBook(null)}
          title={selectedBook.title}
          subtitle={`By ${selectedBook.author}`}
        >
          <div className="space-y-4 text-xs">
            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100 grid grid-cols-2 gap-2">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Category</span>
                <span className="font-semibold text-slate-800">{selectedBook.category}</span>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 block">ISBN</span>
                <span className="font-mono font-semibold text-slate-800">{selectedBook.isbn}</span>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Shelf Location</span>
                <span className="font-bold text-indigo-600 flex items-center gap-1">
                  <MapPin className="w-3 h-3" /> {selectedBook.shelf_location}
                </span>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Copies Available</span>
                <span className="font-bold text-slate-800">
                  {selectedBook.available_copies} of {selectedBook.total_copies} in stock
                </span>
              </div>
            </div>

            <div>
              <h4 className="font-bold text-slate-700 uppercase tracking-wider text-[11px] mb-1">
                About this book
              </h4>
              <p className="text-slate-600 leading-relaxed text-xs">
                {selectedBook.description || 'Fundamental textbook covering essential engineering concepts.'}
              </p>
            </div>

            <div className="pt-2 flex gap-2 justify-end">
              <button
                type="button"
                onClick={() => setSelectedBook(null)}
                className="px-4 py-2 border border-slate-200 text-slate-600 hover:bg-slate-100 rounded-xl font-semibold transition"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => handleReserve(selectedBook.id)}
                disabled={reserving}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-semibold shadow-sm transition disabled:opacity-50"
              >
                {reserving ? 'Reserving...' : 'Place Reservation Request'}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
