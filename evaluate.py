"""
MindConnect preliminary confusion-matrix evaluation.

Run this from the main project folder:
    python evaluate.py

This evaluates the rule-based indicator detector against the small,
synthetic demonstration CSV in data/sample_conversations.csv.
It is a software check only, NOT clinical validation or real-world accuracy.
"""

import csv
from pathlib import Path

import matplotlib.pyplot as plt
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix, ConfusionMatrixDisplay

from app import detect_indicators

ROOT = Path(__file__).resolve().parent
DATA_FILE = ROOT / "data" / "sample_conversations.csv"

# Link the app's detected indicator names to the CSV's five labels.
INDICATOR_TO_LABEL = {
    "sadness_or_low_mood": "sadness",
    "anxiety_or_worry": "anxiety",
    "stress": "stress",
    "loneliness_or_social_isolation": "loneliness",
    "positive_emotion_or_support": "positive",
}

LABELS = ["sadness", "anxiety", "stress", "loneliness", "positive", "not_detected"]

def predict_label(text):
    detected = {
        item["indicator"]
        for item in detect_indicators(text)
    }

    # If more than one matching theme is found, use the first matching
    # category in this fixed order. This is a simple demo classification.
    for indicator, label in INDICATOR_TO_LABEL.items():
        if indicator in detected:
            return label

    return "not_detected"


def main():
    if not DATA_FILE.exists():
        print("I could not find data/sample_conversations.csv.")
        print("Make sure evaluate.py is saved in the same folder as app.py.")
        return

    actual = []
    predicted = []

    with DATA_FILE.open("r", encoding="utf-8", newline="") as file:
        for row in csv.DictReader(file):
            actual.append(row["label"].strip().lower())
            predicted.append(predict_label(row["utterance"]))

    if not actual:
        print("The sample CSV contains no rows.")
        return

    print("\nMINDCONNECT PRELIMINARY DETECTION EVALUATION")
    print("--------------------------------------------")
    print(f"Number of example sentences: {len(actual)}")
    print(f"Accuracy on this sample: {accuracy_score(actual, predicted) * 100:.1f}%")
    print("\nClassification report:")
    print(classification_report(
        actual,
        predicted,
        labels=LABELS,
        zero_division=0
    ))

    matrix = confusion_matrix(actual, predicted, labels=LABELS)
    display = ConfusionMatrixDisplay(
        confusion_matrix=matrix,
        display_labels=LABELS
    )
    display.plot(xticks_rotation=35)
    plt.title("MindConnect - Preliminary Confusion Matrix")
    plt.tight_layout()
    plt.show()

    print("\nIMPORTANT:")
    print("These 20 examples are synthetic demonstration examples.")
    print("This result is NOT clinical accuracy and must not be presented")
    print("as proof that MindConnect works accurately for real people.")
    print("Use a separate, larger, human-labelled test set for research evaluation.")


if __name__ == "__main__":
    main()
