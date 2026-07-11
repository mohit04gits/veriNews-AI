import { useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import { Search, ShieldCheck, Loader2, Code2 } from "lucide-react";

// TODO: move this to .env before deploying
const API_URL = "http://127.0.0.1:5000/predict";

function App() {
  const [newsText, setNewsText] = useState("");
  const [result, setResult] = useState(null); // "Real" | "Fake" | null
  const [confidence, setConfidence] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  const wordCount = newsText === "" ? 0 : newsText.trim().split(/\s+/).length;

  async function handleAnalyze() {
    if (!newsText.trim()) {
      alert("Paste a news article first.");
      return;
    }

    setIsLoading(true);

    try {
      const res = await axios.post(API_URL, { news: newsText });
      setResult(res.data.prediction);
      setConfidence(res.data.confidence);
    } catch (err) {
      console.error("prediction failed:", err);
      alert("Backend is not running.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F7F8FA]">
      {/* navbar */}
      <nav className="h-16 border-b bg-white">
        <div className="max-w-6xl mx-auto h-full flex items-center justify-between px-6">
          <div className="flex items-center gap-3">
            <ShieldCheck size={24} className="text-blue-600" />
            <h1 className="font-bold text-xl">VeriNews AI</h1>
          </div>

          <a href="#" className="flex items-center gap-2 text-gray-600 hover:text-black">
            <Code2 size={18} />
            GitHub
          </a>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto pt-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center"
        >
          <h1 className="text-5xl font-bold tracking-tight">Detect Fake News Instantly</h1>
          <p className="mt-5 text-gray-500 text-lg leading-8">
            Analyze complete news articles using a machine learning model trained on
            thousands of real and fake news samples.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white mt-12 rounded-2xl border shadow-sm p-8"
        >
          <h2 className="font-semibold text-lg">News Article</h2>

          <textarea
            rows={12}
            placeholder="Paste complete article..."
            value={newsText}
            onChange={(e) => setNewsText(e.target.value)}
            className="mt-5 w-full border rounded-xl p-5 resize-none outline-none focus:ring-2 focus:ring-blue-500"
          />

          <div className="flex justify-between mt-3 text-sm text-gray-500">
            <span>{wordCount} words</span>
            <span>{newsText.length} characters</span>
          </div>

          <button
            onClick={handleAnalyze}
            disabled={isLoading}
            className="mt-8 w-full h-14 rounded-xl bg-black text-white hover:bg-gray-900 transition disabled:opacity-70"
          >
            {isLoading ? (
              <span className="flex items-center justify-center gap-2">
                <Loader2 size={18} className="animate-spin" />
                Analyzing...
              </span>
            ) : (
              <span className="flex items-center justify-center gap-2">
                <Search size={18} />
                Analyze Article
              </span>
            )}
          </button>

          {result && (
            <motion.div
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="mt-10 border rounded-2xl bg-gray-50 p-7"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Analysis Result</p>
                  <h2
                    className={`mt-2 text-3xl font-bold ${
                      result === "Real" ? "text-green-600" : "text-red-600"
                    }`}
                  >
                    {result === "Real" ? "Real News" : "Fake News"}
                  </h2>
                </div>

                <div
                  className={`w-14 h-14 rounded-full flex items-center justify-center text-white text-xl font-bold ${
                    result === "Real" ? "bg-green-500" : "bg-red-500"
                  }`}
                >
                  {result === "Real" ? "✓" : "!"}
                </div>
              </div>

              <div className="mt-8">
                <div className="flex justify-between mb-2">
                  <span className="text-gray-600">Confidence</span>
                  <span className="font-semibold">{confidence}%</span>
                </div>

                <div className="w-full h-3 rounded-full bg-gray-200 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${confidence}%` }}
                    transition={{ duration: 1 }}
                    className={`h-full ${result === "Real" ? "bg-green-500" : "bg-red-500"}`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-5 mt-10">
                <div className="border rounded-xl p-5 bg-white">
                  <p className="text-gray-500 text-sm">Model</p>
                  <h3 className="mt-2 font-semibold">Logistic Regression</h3>
                </div>

                <div className="border rounded-xl p-5 bg-white">
                  <p className="text-gray-500 text-sm">Vectorizer</p>
                  <h3 className="mt-2 font-semibold">TF-IDF</h3>
                </div>

                <div className="border rounded-xl p-5 bg-white">
                  <p className="text-gray-500 text-sm">Accuracy</p>
                  <h3 className="mt-2 font-semibold">98.9%</h3>
                </div>
              </div>
            </motion.div>
          )}
        </motion.div>
      </div>

      <footer className="mt-20 border-t bg-white">
        <div className="max-w-6xl mx-auto py-8 text-center text-gray-500">
          Built using React • Flask • Scikit-learn • Logistic Regression
        </div>
      </footer>
    </div>
  );
}

export default App;