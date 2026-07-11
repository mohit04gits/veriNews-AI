from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib
import re
import nltk

from nltk.corpus import stopwords
from nltk.stem import PorterStemmer

nltk.download("stopwords")

app = Flask(__name__)
CORS(app)

# Load model
model = joblib.load("../model/model.pkl")
vectorizer = joblib.load("../model/vectorizer.pkl")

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

    news = data["news"]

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
    app.run(debug=True)