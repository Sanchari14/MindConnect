# MindConnect — Complete Conversational Well-being Prototype

MindConnect is a local, text-based Flask + Ollama research prototype for exploring age-adaptive conversations about psychological well-being. It supports English and Bengali (including mixed-language input comprehension).

## Run on Windows / VS Code

1. Extract this ZIP.
2. Open the extracted `phd final` folder in VS Code.
3. Open **Terminal → New Terminal**.
4. Create and activate a virtual environment:

   ```powershell
   python -m venv .venv
   .\.venv\Scripts\Activate.ps1
   ```

   If PowerShell blocks activation, run:
   ```powershell
   Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
   .\.venv\Scripts\Activate.ps1
   ```

5. Install all Python dependencies:

   ```powershell
   python -m pip install -r requirements.txt
   ```

6. In a second terminal, make sure Ollama is running and the model is available:

   ```powershell
   ollama run qwen2.5:3b
   ```

   If the model is not installed, Ollama will download it. Keep this terminal open.

7. In the first terminal, start Flask:

   ```powershell
   python app.py
   ```

8. Open **http://127.0.0.1:5000** in your browser. Keep both Ollama and Flask running.

## What was strengthened in this version

- Better conversational continuity: instructions explicitly require the model to retain people, events, frequency, impact and prior answers.
- Ambiguity handling: unclear, contradictory or misspelled messages should prompt a gentle clarification instead of a guessed interpretation.
- Less repetitive questioning: one purposeful question at a time, with no repeated questions when an answer is already in the conversation.
- More human responses: acknowledge the actual concern, avoid repetitive empathy templates, and allow supportive statements without always asking a question.
- Child-sensitive bullying response: validate the harm, avoid blaming the child, avoid recommending retaliation, and explore safe support.
- Proportionate response to anger: distinguish emotional expression from immediate intent to harm.
- Live Gentle Insights: the backend returns accumulated conversation themes after each turn; the browser merges accumulated and newly detected themes so a newly matched keyword is not hidden by an empty live list.
- More comprehensive preliminary language cues for child safeguarding, unwanted touch, physical/emotional mistreatment, coercion, bullying, neglect, financial/property exploitation, caregiver mistreatment, and dignity-related mistreatment around toileting and incontinence.
- Safeguarding response pathways for children and older adults, including gender-neutral recognition of possible perpetrators and reminders to use an independent safe person.
- Urgent self-harm and harm-to-others checks take priority over routine conversation.
- Positive-emotion cues and stronger instructions to respond when the user's emotional tone changes.
- Bengali/Banglish comprehension instructions and age-adaptive language.
- A curated dataset with 100+ illustrative utterances covering child and older-adult scenarios, used for regression testing (not model training).
- Dependency list now includes both Flask and Requests.

## Important research and safety limitations

- This is an experimental academic prototype, not a medical device, diagnosis, validated psychological screening instrument or emergency service.
- The local language model may misunderstand context, spelling, sarcasm, indirect disclosures or Bengali/Banglish. A prompt cannot guarantee a particular accuracy rate.
- The phrase-based observations are preliminary text flags. They do not establish bullying, abuse, depression, dementia or any other condition.
- The report's category is deliberately conservative; it does not calculate clinical severity from keyword counts.
- A lack of detected phrases does not mean that no concern exists.
- Do not use this prototype to make decisions about a child or vulnerable person without appropriate human review and safeguarding.
- Do not collect real participant data without supervisor approval, informed consent, institutional ethics review where required, and a data-protection plan.
- The existing SQLite database is retained in the ZIP. Back up any newer local database before replacing an existing project folder.

## Project structure

```text
MindConnect_Complete_Project/
  app.py
  requirements.txt
  README.md
  PROJECT_NOTES.txt
  data/
    emotion_lexicon.json
    sample_conversations.csv
    scenario_dataset.json
    mindconnect.db
  templates/
    index.html
  static/
    app.js
    style.css
  tests/
    test_analyzer.py
```

## Basic checks

After installing dependencies, run:

```powershell
python tests/test_analyzer.py
```

The checks cover age groups, short child disclosures (including "driver touches me" and "he touched my belly"), non-repetitive safeguarding follow-up, report generation from a brief safeguarding disclosure, unwanted-touch cues, older-adult financial/care mistreatment, coercion, bullying, neglect and urgent language. They are software regression checks only, not clinical validation.


## Current prototype focus

The existing interface and age-adaptive presentation are preserved. The current
development focus is on the child (6–12) and older-adult (60+) conversation paths.
Teenager and adult interface paths remain present as work in progress.

The child pathway includes deterministic first-response safeguards for possible unwanted touch, mistreatment, coercion, bullying, neglect and unsafe runaway plans. The older-adult pathway also flags possible financial/property exploitation, caregiver mistreatment and humiliation or neglect related to toileting and incontinence. The language patterns are deliberately broad but incomplete; they do not verify abuse and may produce false positives or miss indirect disclosures. A safe, independent human must review any real concern.

## Important research limitation

MindConnect is an experimental conversational well-being prototype. It is not
a clinically validated screening instrument, diagnostic system, emergency
service or replacement for qualified professional assessment. All outputs
require human interpretation, and child-safeguarding concerns require
appropriate real-world adult/professional support.
