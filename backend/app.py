from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib
import re
import os
import nltk

from nltk.corpus import stopwords
from nltk.stem import PorterStemmer

# download once into a fixed path so Render doesn't redo this on every cold start
NLTK_DATA_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "nltk_data")
os.makedirs(NLTK_DATA_DIR, exist_ok=True)
nltk.data.path.append(NLTK_DATA_DIR)

try:
    stopwords.words("english")
except LookupError:
    nltk.download("stopwords", download_dir=NLTK_DATA_DIR)

app = Flask(__name__)
CORS(app)

# absolute paths - works regardless of where the process is launched from
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(BASE_DIR, "..", "model", "model.pkl")
VECTORIZER_PATH = os.path.join(BASE_DIR, "..", "model", "vectorizer.pkl")

model = joblib.load(MODEL_PATH)
vectorizer = joblib.load(VECTORIZER_PATH)

stop_words = set(stopwords.words("english"))
ps = PorterStemmer()


def preprocess(text):
    text = text.lower()
    text = re.sub(r'[^a-zA-Z\s]', '', text)

    words = text.split()

    words = [
        ps.stem(word)
        for word in words
        if word not in stop_words
    ]

    return " ".join(words)


@app.route("/")
def home():
    return "Fake News Detection API Running"


@app.route("/predict", methods=["POST"])
def predict():
    data = request.get_json()

    if not data or "news" not in data:
        return jsonify({"error": "Missing 'news' field in request body"}), 400

    news = data["news"]

    if not news or not news.strip():
        return jsonify({"error": "'news' field cannot be empty"}), 400

    clean_news = preprocess(news)

    vector = vectorizer.transform([clean_news])

    prediction = model.predict(vector)[0]

    probability = model.predict_proba(vector)

    confidence = round(max(probability[0]) * 100, 2)

    label = "Real" if prediction == 1 else "Fake"

    return jsonify({
        "prediction": label,
        "confidence": confidence
    })


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port)