
/* =========================================================
   MINDCONNECT
   Age-Adaptive Conversational Well-being Prototype
   Frontend Application
========================================================= */

"use strict";


// =========================================================
// 1. APPLICATION STATE
// =========================================================

const state = {
    profile: null,
    sessionId: null,
    profileId: null,
    saveHistory: false,
    language: "en",
    userMessageCount: 0,
    isSending: false,
    currentReport: null,
    indicators: new Set()
};


// =========================================================
// 2. DOM ELEMENTS
// =========================================================

const welcomeScreen = document.getElementById("welcomeScreen");
const chatScreen = document.getElementById("chatScreen");
const reportScreen = document.getElementById("reportScreen");

const profileForm = document.getElementById("profileForm");
const profileError = document.getElementById("profileError");

const chatForm = document.getElementById("chatForm");
const messageInput = document.getElementById("messageInput");
const messagesContainer = document.getElementById("messages");

const typingIndicator = document.getElementById("typingIndicator");
const sendButton = document.getElementById("sendButton");

const greetingHeading = document.getElementById("greetingHeading");
const greetingSubheading = document.getElementById("greetingSubheading");

const sidebarUserName = document.getElementById("sidebarUserName");
const sidebarUserAge = document.getElementById("sidebarUserAge");
const userAvatar = document.getElementById("userAvatar");

const storageStatus = document.getElementById("storageStatus");

const indicatorList = document.getElementById("indicatorList");

const historyList = document.getElementById("historyList");

const progressFill = document.getElementById("progressFill");
const progressLabel = document.getElementById("progressLabel");

const reportContent = document.getElementById("reportContent");


// =========================================================
// 3. GENERAL HELPERS
// =========================================================

async function apiRequest(url, options = {}) {

    const response = await fetch(url, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...(options.headers || {})
        }
    });

    let data;

    try {
        data = await response.json();
    } catch {
        throw new Error("The server returned an invalid response.");
    }

    if (!response.ok) {
        throw new Error(
            data.error || "Something went wrong. Please try again."
        );
    }

    return data;
}


function showScreen(screen) {

    welcomeScreen.classList.add("hidden");
    chatScreen.classList.add("hidden");
    reportScreen.classList.add("hidden");

    screen.classList.remove("hidden");

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}


function showError(message) {

    profileError.textContent = message;

}


function clearError() {

    profileError.textContent = "";

}


function escapeText(value) {

    return String(value ?? "");

}


function getFirstName(name) {

    const cleanName = String(name || "").trim();

    if (!cleanName) {
        return "there";
    }

    return cleanName.split(/\s+/)[0];

}


function formatDate(dateString) {

    if (!dateString) {
        return "Date unavailable";
    }

    const date = new Date(dateString);

    if (Number.isNaN(date.getTime())) {
        return "Date unavailable";
    }

    return date.toLocaleString([], {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    });

}


// =========================================================
// AGE-ADAPTIVE ACCESSIBILITY SETTINGS
// =========================================================

function applyAgeAdaptation(age) {

    let ageGroup;

    if (age >= 6 && age <= 12) {
        ageGroup = "child";
    } else if (age >= 13 && age <= 17) {
        ageGroup = "teen";
    } else if (age >= 18 && age <= 59) {
        ageGroup = "adult";
    } else {
        ageGroup = "older";
    }

    // Activate age-specific typography and spacing from style.css.
    document.body.dataset.ageGroup = ageGroup;

    // Keep high contrast enabled by default for readability.
    document.body.classList.add("high-contrast");

    console.log("MindConnect accessibility:", {
        age: age,
        ageGroup: ageGroup,
        highContrast: true
    });

}


function formatIndicator(indicator) {

    const labels = {
        "stress": "Stress",
        "sadness": "Low mood / sadness",
        "anxiety": "Worry / anxiety",
        "loneliness": "Loneliness",
        "sleep": "Sleep difficulties",
        "anger": "Anger / frustration",
        "bullying": "Bullying / exclusion",
        "self-esteem": "Self-esteem",
        "possible_mistreatment_or_neglect": "Possible mistreatment / neglect indicators",
        "possible_memory_or_confusion_concern": "Possible memory / confusion concerns",
        "daily_functioning": "Daily functioning",
        "appetite_or_energy": "Appetite / energy changes",
        "sadness_or_low_mood": "Low mood / sadness",
        "anxiety_or_worry": "Worry / anxiety",
        "loss_of_interest": "Reduced interest / enjoyment",
        "loneliness_or_social_isolation": "Loneliness / isolation",
        "sleep_concerns": "Sleep changes",
        "anger_or_irritability": "Anger / irritability",
        "bullying_or_peer_difficulties": "Bullying / peer difficulties",
        "self_esteem_concerns": "Self-esteem concerns",
        "possible_parental_conflict": "Family conflict",
        "possible_caregiver_or_relative_mistreatment": "Possible caregiver / relative mistreatment",
        "possible_emotional_mistreatment": "Possible emotional mistreatment",
        "possible_physical_mistreatment": "Possible physical mistreatment",
        "possible_unwanted_touch_or_boundary_concern": "Possible unwanted touch / boundary concern",
        "possible_coercion_or_manipulation": "Possible coercion / manipulation",
        "possible_bullying_or_harassment": "Possible bullying / harassment",
        "possible_neglect_or_care_failure": "Possible neglect / care concerns",
        "possible_financial_or_property_exploitation": "Possible financial / property exploitation",
        "possible_humiliation_or_incontinence_mistreatment": "Possible dignity / toileting-related mistreatment",
        "possible_caregiver_abuse_or_neglect": "Possible caregiver mistreatment",
        "possible_mistreatment_or_neglect": "Possible mistreatment / neglect",
        "possible_memory_or_confusion_concern": "Memory / confusion concerns",
        "attention_or_concentration": "Attention / concentration",
        "daily_functioning": "Daily functioning",
        "positive_emotion_or_support": "Positive mood / strengths"
    };

    return labels[indicator] || indicator;

}


// =========================================================
// 4. PROFILE CREATION
// =========================================================

profileForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    clearError();

    const name = document.getElementById("userName").value.trim();

    const age = Number(
        document.getElementById("userAge").value
    );

    const consent = document.getElementById("consentCheckbox").checked;

    const selectedStorage = document.querySelector(
        'input[name="saveHistory"]:checked'
    );

    if (!Number.isInteger(age) || age < 6 || age > 110) {

        showError("Please enter a valid age between 6 and 110.");

        return;
    }

    if (!consent) {

        showError("Please confirm that you understand MindConnect offers well-being reflection and is not a diagnostic tool.");

        return;
    }

    if (!selectedStorage) {

        showError("Please select a storage preference.");

        return;
    }

    const saveHistory = selectedStorage.value === "true";
    const language = document.getElementById("userLanguage").value || "en";

    const startButton = document.getElementById("startButton");

    startButton.disabled = true;
    startButton.textContent = "Preparing your space...";

    try {

        const profileResponse = await apiRequest("/api/profile", {

            method: "POST",

            body: JSON.stringify({
                name,
                age,
                language,
                save_history: saveHistory
            })

        });

        state.profile = profileResponse.profile;
        state.profileId = profileResponse.profile.id;
        state.saveHistory = saveHistory;
        state.language = language;

        const sessionResponse = await apiRequest("/api/session", {

            method: "POST",

            body: JSON.stringify({
                profile_id: state.profileId
            })

        });

        state.sessionId = sessionResponse.session_id;

        state.userMessageCount = 0;
        state.indicators.clear();

        updateUserInterface();

        showScreen(chatScreen);

        resetConversation();

        if (state.saveHistory) {
            await loadHistory();
        }

    } catch (error) {

        showError(error.message);

    } finally {

        startButton.disabled = false;

        startButton.innerHTML =
            'Begin my conversation <span>→</span>';

    }

});


// =========================================================
// 5. UPDATE PROFILE INFORMATION ON SCREEN
// =========================================================

function updateUserInterface() {

    const name = state.profile.name;

    const age = state.profile.age;

    applyAgeAdaptation(age);

    const firstName = getFirstName(name);

    greetingHeading.textContent =
        `Hello, ${firstName}.`;

    greetingSubheading.textContent = state.language === "bn"
        ? "এটি আপনার নিজের মতো করে কথা বলার জায়গা। ইচ্ছা হলে আপনার দিনের কথা বা মনের কথা বলতে পারেন।"
        : "This is your space. You can talk about your day or anything that has been on your mind.";

    sidebarUserName.textContent =
        name || "Your journal";

    sidebarUserAge.textContent =
        `${age} years old · ${state.profile.age_group}`;

    userAvatar.textContent =
        name ? firstName.charAt(0).toUpperCase() : "♡";

    storageStatus.textContent = state.saveHistory
        ? "Saved history enabled"
        : "Temporary session";

    const historyCard = document.getElementById("historyCard");

    historyCard.classList.toggle(
        "hidden",
        !state.saveHistory
    );

    document.getElementById("deleteProfileButton").classList.toggle(
        "hidden",
        !state.saveHistory
    );

}


// =========================================================
// 6. CONVERSATION INITIALISATION
// =========================================================

function resetConversation() {

    messagesContainer.innerHTML = "";

    state.userMessageCount = 0;

    state.indicators.clear();

    updateIndicators();

    updateProgress();

    const welcomeMessage = document.createElement("div");

    welcomeMessage.className = "welcome-message";

    const avatar = document.createElement("div");

    avatar.className = "message-avatar";
    avatar.textContent = "✿";

    const content = document.createElement("div");

    content.className = "message-content";

    const author = document.createElement("span");

    author.className = "message-author";
    author.textContent = "MindConnect";

    const bubble = document.createElement("div");

    bubble.className = "message-bubble assistant-bubble";

    bubble.textContent = state.language === "bn"
        ? `হ্যালো ${getFirstName(state.profile.name)}! আপনার সঙ্গে কথা বলতে ভালো লাগছে।

আপনি চাইলে আপনার দিনের কথা, মনের কথা, বা যে বিষয়টি গুরুত্বপূর্ণ মনে হচ্ছে তা বলতে পারেন।

কথা শুরু করার কোনো নির্দিষ্ট নিয়ম নেই। আজ আপনার দিনটা কেমন কাটছে?`
        : `Hello ${getFirstName(state.profile.name)}! I'm glad you're here.

You can talk about your day, something on your mind, or anything you'd like to share.

There's no right or wrong way to begin. How are you feeling today?`;

    content.appendChild(author);
    content.appendChild(bubble);

    welcomeMessage.appendChild(avatar);
    welcomeMessage.appendChild(content);

    messagesContainer.appendChild(welcomeMessage);

    messageInput.value = "";

    messageInput.focus();

}


// =========================================================
// 7. MESSAGE RENDERING
// =========================================================

function addMessage(text, role) {

    const isUser = role === "user";

    const row = document.createElement("div");

    row.className = isUser
        ? "message-row user-message"
        : "message-row";

    const avatar = document.createElement("div");

    avatar.className = "message-avatar";

    avatar.textContent = isUser
        ? "♡"
        : "✿";

    const content = document.createElement("div");

    content.className = "message-content";

    const author = document.createElement("span");

    author.className = "message-author";

    author.textContent = isUser
        ? (state.profile.name || "You")
        : "MindConnect";

    const bubble = document.createElement("div");

    bubble.className = isUser
        ? "message-bubble user-bubble"
        : "message-bubble assistant-bubble";

    // textContent prevents user messages being treated as HTML.
    bubble.textContent = text;

    content.appendChild(author);
    content.appendChild(bubble);

    row.appendChild(avatar);
    row.appendChild(content);

    messagesContainer.appendChild(row);

    messagesContainer.scrollTo({
        top: messagesContainer.scrollHeight,
        behavior: "smooth"
    });

}


// =========================================================
// 8. TYPING ANIMATION
// =========================================================

function showTyping() {

    typingIndicator.classList.remove("hidden");

    messagesContainer.scrollTo({
        top: messagesContainer.scrollHeight,
        behavior: "smooth"
    });

}


function hideTyping() {

    typingIndicator.classList.add("hidden");

}


// =========================================================
// 9. PROGRESS INDICATOR
// =========================================================

function updateProgress() {

    const count = state.userMessageCount;

    const percentage = Math.min(
        100,
        Math.max(8, count * 12)
    );

    progressFill.style.width = `${percentage}%`;

    if (count === 0) {

        progressLabel.textContent = "A moment for yourself";

    } else if (count < 3) {

        progressLabel.textContent = "Getting started";

    } else if (count < 6) {

        progressLabel.textContent = "Exploring your thoughts";

    } else if (count < 9) {

        progressLabel.textContent = "Reflecting together";

    } else {

        progressLabel.textContent = "Thank you for sharing";

    }

}


// =========================================================
// 10. INDICATOR DISPLAY
// =========================================================

function updateIndicators() {

    indicatorList.innerHTML = "";

    if (state.indicators.size === 0) {

        const empty = document.createElement("div");

        empty.className = "empty-insight";

        empty.textContent =
            "Your observations will appear here as you share.";

        indicatorList.appendChild(empty);

        return;
    }

    state.indicators.forEach(function(indicator) {

        const chip = document.createElement("span");

        chip.className = "indicator-chip";

        chip.textContent = formatIndicator(indicator);

        indicatorList.appendChild(chip);

    });

}


// =========================================================
// 11. SEND CHAT MESSAGE
// =========================================================

chatForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    if (state.isSending) {
        return;
    }

    const message = messageInput.value.trim();

    if (!message) {
        return;
    }

    if (!state.profileId || !state.sessionId) {

        alert("Please start a new conversation.");

        return;
    }

    state.isSending = true;

    sendButton.disabled = true;

    messageInput.disabled = true;

    addMessage(message, "user");

    messageInput.value = "";

    autoResizeTextarea();

    state.userMessageCount++;

    updateProgress();

    showTyping();

    try {

        const response = await apiRequest("/api/chat", {

            method: "POST",

            body: JSON.stringify({

                profile_id: state.profileId,

                session_id: state.sessionId,

                message: message

            })

        });

        hideTyping();

        addMessage(response.reply, "assistant");

        // Update possible observations from the backend.
        // The server returns the complete set of emerging themes so
        // the Gentle Insights panel fills progressively and consistently.
        // Merge both response fields. If the accumulated list is empty
        // or unavailable, newly detected observations still appear.
        const liveInsights = []
            .concat(Array.isArray(response.insights) ? response.insights : [])
            .concat(Array.isArray(response.observations_added) ? response.observations_added : []);

        liveInsights.forEach(function(item) {
            if (typeof item === "string" && item.trim()) {
                state.indicators.add(item);
            }
        });
        updateIndicators();

        if (response.safety_flag) {

            const safetyNote = document.createElement("div");

            safetyNote.className = "safety-message";

            safetyNote.textContent =
                "If anyone may be in immediate danger, please seek help from a trusted person or local emergency services.";

            messagesContainer.appendChild(safetyNote);

        }

        if (state.saveHistory) {

            loadHistory();

        }

    } catch (error) {

        hideTyping();

        addMessage(
            `I couldn't complete that response. ${error.message}`,
            "assistant"
        );

    } finally {

        state.isSending = false;

        sendButton.disabled = false;

        messageInput.disabled = false;

        messageInput.focus();

    }

});


// =========================================================
// 12. TEXTAREA AUTO RESIZE
// =========================================================

function autoResizeTextarea() {

    messageInput.style.height = "auto";

    messageInput.style.height =
        Math.min(messageInput.scrollHeight, 110) + "px";

}


messageInput.addEventListener("input", autoResizeTextarea);

messageInput.addEventListener("keydown", function(event) {

    if (
        event.key === "Enter" &&
        !event.shiftKey &&
        !event.isComposing
    ) {

        event.preventDefault();

        chatForm.requestSubmit();

    }

});


// =========================================================
// 13. START A NEW SESSION
// =========================================================

async function startNewSession() {

    if (!state.profileId) {
        return;
    }

    const confirmed = window.confirm(
        "Start a new conversation? Your current session report will still be available until you leave this application."
    );

    if (!confirmed) {
        return;
    }

    try {

        const response = await apiRequest("/api/session", {

            method: "POST",

            body: JSON.stringify({
                profile_id: state.profileId
            })

        });

        state.sessionId = response.session_id;

        state.currentReport = null;

        resetConversation();

        showScreen(chatScreen);

        if (state.saveHistory) {
            await loadHistory();
        }

    } catch (error) {

        alert(error.message);

    }

}


document.getElementById("newSessionButton").addEventListener(
    "click",
    startNewSession
);

document.getElementById("reportNewSessionButton").addEventListener(
    "click",
    startNewSession
);


// =========================================================
// 14. FINISH SESSION AND GENERATE REPORT
// =========================================================

async function finishSession() {

    if (!state.sessionId || !state.profileId) {
        return;
    }

    if (state.isSending) {

        alert("Please wait for the current response to finish.");

        return;
    }

    if (state.userMessageCount === 0) {

        alert("Share something first before generating a report.");

        return;
    }

    showScreen(reportScreen);

    reportContent.innerHTML =
        '<div class="report-loading">Preparing your reflection...</div>';

    try {

        const url =
            `/api/report?session_id=${encodeURIComponent(state.sessionId)}` +
            `&profile_id=${encodeURIComponent(state.profileId)}`;

        const report = await apiRequest(url);

        state.currentReport = report;

        renderReport(report);

    } catch (error) {

        reportContent.textContent =
            "Unable to prepare the report: " + error.message;

    }

}


document.getElementById("endSessionButton").addEventListener(
    "click",
    finishSession
);


// =========================================================
// 15. RENDER VISUAL REPORT
// =========================================================

function renderReport(report) {

    reportContent.innerHTML = "";

    // Conversation summary: never present these observations as a diagnosis.
    const outcomePanel = document.createElement("div");
    outcomePanel.className = "report-panel report-outcome-panel";
    const outcomeTitle = document.createElement("h2");
    outcomeTitle.textContent = "Your conversation summary";
    const outcomeLabel = document.createElement("p");
    outcomeLabel.className = "report-outcome-label";
    outcomeLabel.textContent = report.result_label || "Insufficient information";
    const outcomeSummary = document.createElement("p");
    outcomeSummary.textContent = report.conversation_summary ||
        "There is not enough information for a meaningful summary yet. This reflection is not a clinical assessment or diagnosis.";
    outcomePanel.appendChild(outcomeTitle);
    outcomePanel.appendChild(outcomeLabel);
    outcomePanel.appendChild(outcomeSummary);

    if (Array.isArray(report.recommended_next_steps) && report.recommended_next_steps.length) {
        const nextTitle = document.createElement("h3");
        nextTitle.textContent = "Suggested next steps";
        outcomePanel.appendChild(nextTitle);
        const nextList = document.createElement("ul");
        report.recommended_next_steps.forEach(function(step) {
            const item = document.createElement("li");
            item.textContent = step;
            nextList.appendChild(item);
        });
        outcomePanel.appendChild(nextList);
    }
    reportContent.appendChild(outcomePanel);

    const observations = Array.isArray(report.observations)
        ? report.observations
        : [];

    const totalMentions = observations.reduce(
        (sum, item) => sum + Number(item.mentions || 0),
        0
    );

    // Header statistics.

    const statsPanel = document.createElement("div");

    statsPanel.className = "report-panel";

    const statsTitle = document.createElement("h2");

    statsTitle.textContent = "Your conversation at a glance";

    const statGrid = document.createElement("div");

    statGrid.className = "report-stat-grid";

    const stats = [
        {
            number: report.message_count || 0,
            label: "Messages shared"
        },
        {
            number: observations.length,
            label: "Possible themes observed"
        },
        {
            number: totalMentions,
            label: "Recorded phrase matches"
        }
    ];

    stats.forEach(function(stat) {

        const card = document.createElement("div");

        card.className = "report-stat";

        const number = document.createElement("strong");

        number.textContent = stat.number;

        const label = document.createElement("span");

        label.textContent = stat.label;

        card.appendChild(number);

        card.appendChild(label);

        statGrid.appendChild(card);

    });

    statsPanel.appendChild(statsTitle);

    statsPanel.appendChild(statGrid);

    reportContent.appendChild(statsPanel);


    // Observations panel.

    const observationPanel = document.createElement("div");

    observationPanel.className = "report-panel";

    const observationTitle = document.createElement("h2");

    observationTitle.textContent = "Themes from your conversation";

    observationPanel.appendChild(observationTitle);

    if (observations.length === 0) {

        const noObservations = document.createElement("p");

        noObservations.textContent =
            "No indicator keywords were matched in this conversation. This does not mean that no emotional concerns are present.";

        observationPanel.appendChild(noObservations);

    } else {

        observations.forEach(function(item) {

            const observation = document.createElement("div");

            observation.className = "report-observation";

            const heading = document.createElement("strong");

            heading.textContent =
                formatIndicator(item.indicator);

            const details = document.createElement("p");

            details.textContent =
                `Keyword matches recorded: ${item.mentions}.`;

            observation.appendChild(heading);

            observation.appendChild(details);

            if (Array.isArray(item.evidence)) {

                const evidenceTitle = document.createElement("p");

                evidenceTitle.textContent = "Conversation evidence:";

                evidenceTitle.style.marginTop = "9px";

                observation.appendChild(evidenceTitle);

                item.evidence.forEach(function(text) {

                    const quote = document.createElement("p");

                    quote.className = "evidence-text";

                    quote.textContent = `“${text}”`;

                    observation.appendChild(quote);

                });

            }

            observationPanel.appendChild(observation);

        });

    }

    reportContent.appendChild(observationPanel);


    // Visual bar chart.

    const chartPanel = document.createElement("div");

    chartPanel.className = "report-panel";

    const chartTitle = document.createElement("h2");

    chartTitle.textContent = "Observed keyword distribution";

    chartPanel.appendChild(chartTitle);

    const chartDescription = document.createElement("p");

    chartDescription.textContent =
        "This chart displays keyword matches only. It is not a measure of emotional intensity, severity or probability.";

    chartPanel.appendChild(chartDescription);

    if (observations.length > 0) {

        const maxCount = Math.max(
            ...observations.map(item => Number(item.mentions || 0)),
            1
        );

        observations.forEach(function(item) {

            const row = document.createElement("div");

            row.className = "report-bar-row";

            const label = document.createElement("span");

            label.className = "report-bar-label";

            label.textContent = formatIndicator(item.indicator);

            const track = document.createElement("div");

            track.className = "report-bar-track";

            const fill = document.createElement("div");

            fill.className = "report-bar-fill";

            const width =
                (Number(item.mentions || 0) / maxCount) * 100;

            fill.style.width = `${width}%`;

            track.appendChild(fill);

            const value = document.createElement("span");

            value.className = "report-bar-value";

            value.textContent = item.mentions;

            row.appendChild(label);

            row.appendChild(track);

            row.appendChild(value);

            chartPanel.appendChild(row);

        });

    } else {

        const empty = document.createElement("p");

        empty.textContent =
            "There are no keyword matches to visualise yet.";

        chartPanel.appendChild(empty);

    }

    reportContent.appendChild(chartPanel);


    // Report explanation.

    const explanationPanel = document.createElement("div");

    explanationPanel.className = "report-panel";

    const explanationTitle = document.createElement("h2");

    explanationTitle.textContent = "A note about these observations";

    const explanation = document.createElement("p");

    explanation.textContent = report.conversation_summary ||
        "This is a preliminary summary of the current conversation.";

    explanationPanel.appendChild(explanationTitle);

    explanationPanel.appendChild(explanation);

    reportContent.appendChild(explanationPanel);


    // Limitations.

    const limitationPanel = document.createElement("div");

    limitationPanel.className = "report-panel";

    const limitationTitle = document.createElement("h2");

    limitationTitle.textContent = "Understanding the limitations";

    limitationPanel.appendChild(limitationTitle);

    const limitations = Array.isArray(report.limitations)
        ? report.limitations
        : [];

    limitations.forEach(function(item) {

        const paragraph = document.createElement("p");

        paragraph.textContent = "• " + item;

        paragraph.style.marginTop = "8px";

        limitationPanel.appendChild(paragraph);

    });

    reportContent.appendChild(limitationPanel);


    // Report date.

    const date = document.createElement("p");

    date.textContent =
        "Generated: " + formatDate(report.generated_at);

    date.style.fontSize = "10px";

    date.style.color = "#a49ba8";

    reportContent.appendChild(date);

}


// =========================================================
// 16. RETURN TO CHAT
// =========================================================

document.getElementById("backToChatButton").addEventListener(
    "click",
    function() {

        showScreen(chatScreen);

    }
);


// =========================================================
// 17. PDF EXPORT / PRINT
// =========================================================

// Always print the report in the original light colour palette,
// regardless of whether the user is viewing MindConnect in dark mode.
// This affects printing only; it does not change the on-screen theme.

document.getElementById("downloadReportButton").addEventListener(
    "click",
    function() {

        if (!state.currentReport) {
            alert("Generate a report before downloading.");
            return;
        }

        // Remove an older print stylesheet if one was left behind.
        const previousPrintStyle = document.getElementById(
            "mindconnectPrintStyle"
        );

        if (previousPrintStyle) {
            previousPrintStyle.remove();
        }

        const printStyle = document.createElement("style");
        printStyle.id = "mindconnectPrintStyle";

        printStyle.textContent = `
            @media print {

                @page {
                    size: A4;
                    margin: 15mm;
                }

                html,
                body {
                    background: #fbf8f4 !important;
                    color: #48404f !important;
                    -webkit-print-color-adjust: exact !important;
                    print-color-adjust: exact !important;
                }

                body * {
                    visibility: hidden !important;
                    -webkit-print-color-adjust: exact !important;
                    print-color-adjust: exact !important;
                }

                #reportScreen,
                #reportScreen * {
                    visibility: visible !important;
                    -webkit-print-color-adjust: exact !important;
                    print-color-adjust: exact !important;
                }

                #reportScreen {
                    display: block !important;
                    position: absolute !important;
                    left: 0 !important;
                    top: 0 !important;
                    width: 100% !important;
                    max-width: none !important;
                    padding: 0 !important;
                    margin: 0 !important;
                    background: #fbf8f4 !important;
                    color: #48404f !important;
                }

                #downloadReportButton,
                #reportNewSessionButton,
                #backToChatButton,
                .report-actions {
                    display: none !important;
                }

                /* Report heading and subtitle */
                #reportScreen .report-header {
                    background: transparent !important;
                    color: #55495f !important;
                    margin-bottom: 24px !important;
                }

                #reportScreen .report-header .section-kicker {
                    color: #8b72a3 !important;
                }

                #reportScreen .report-header h1 {
                    color: #55495f !important;
                }

                #reportScreen .report-header p {
                    color: #655a6e !important;
                }

                /* Main report cards */
                #reportScreen .report-panel {
                    background: #fffdfb !important;
                    color: #48404f !important;
                    border: 1px solid #d8c9df !important;
                    box-shadow: none !important;
                    break-inside: avoid;
                    page-break-inside: avoid;
                }

                #reportScreen .report-panel h2,
                #reportScreen .report-panel h3 {
                    color: #5b4e65 !important;
                }

                #reportScreen .report-panel p,
                #reportScreen .report-panel li {
                    color: #62576c !important;
                }

                /* Summary status label */
                #reportScreen .report-outcome-label {
                    background: #f1eafa !important;
                    color: #49365f !important;
                    border: 1px solid #e3d7ee !important;
                }

                /* Three summary statistics */
                #reportScreen .report-stat-grid {
                    display: grid !important;
                    grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
                    gap: 12px !important;
                }

                #reportScreen .report-stat {
                    background: #f2edf6 !important;
                    border: 1px solid #e5dbea !important;
                    break-inside: avoid;
                    page-break-inside: avoid;
                }

                #reportScreen .report-stat strong {
                    color: #796691 !important;
                }

                #reportScreen .report-stat span {
                    color: #62576c !important;
                }

                /* Individual observation cards */
                #reportScreen .report-observation {
                    background: #faf7fb !important;
                    border: 1px solid #e1d6e8 !important;
                    break-inside: avoid;
                    page-break-inside: avoid;
                }

                #reportScreen .report-observation strong {
                    color: #675a73 !important;
                }

                #reportScreen .report-observation p {
                    color: #62576c !important;
                }

                /* Keyword distribution chart */
                #reportScreen .report-bar-label {
                    color: #62576c !important;
                }

                #reportScreen .report-bar-value {
                    color: #796691 !important;
                }

                #reportScreen .report-bar-track {
                    background: #eee7f2 !important;
                }

                #reportScreen .report-bar-fill {
                    background: #a58bbd !important;
                }

                /* Disclaimer at the end of the report */
                #reportScreen .report-disclaimer {
                    background: #f1eee7 !important;
                    color: #655c53 !important;
                    border: 1px solid #ded6ca !important;
                    box-shadow: none !important;
                    break-inside: avoid;
                    page-break-inside: avoid;
                }

                #reportScreen .report-disclaimer span {
                    color: #b18a9a !important;
                }

                /* Generated date */
                #reportScreen #reportContent > p {
                    color: #81758a !important;
                }
            }
        `;

        document.head.appendChild(printStyle);

        // Give the browser a moment to apply the print-only palette.
        window.print();

        // Remove the temporary print rules after the print dialog closes.
        setTimeout(function() {
            const style = document.getElementById(
                "mindconnectPrintStyle"
            );

            if (style) {
                style.remove();
            }
        }, 1500);

    }
);


// =========================================================
// 18. LOAD SAVED HISTORY
// =========================================================

async function loadHistory() {

    if (!state.saveHistory || !state.profileId) {
        return;
    }

    try {

        const response = await apiRequest(
            `/api/history/${encodeURIComponent(state.profileId)}`
        );

        historyList.innerHTML = "";

        if (!response.sessions || response.sessions.length === 0) {

            const empty = document.createElement("p");

            empty.className = "empty-history";

            empty.textContent =
                "No previous check-ins yet. Your saved conversations will appear here.";

            historyList.appendChild(empty);

            return;
        }

        response.sessions.forEach(function(session, index) {

            const item = document.createElement("div");

            item.className = "history-item";

            const title = document.createElement("strong");

            title.textContent =
                `Check-in ${response.sessions.length - index}`;

            const date = document.createElement("span");

            date.textContent = formatDate(session.started_at);

            const count = document.createElement("span");

            count.textContent =
                ` · ${session.message_count} messages`;

            item.appendChild(title);

            item.appendChild(date);

            item.appendChild(count);

            historyList.appendChild(item);

        });

    } catch (error) {

        historyList.textContent =
            "Unable to load saved history.";

        console.error("History error:", error);

    }

}


document.getElementById("refreshHistoryButton").addEventListener(
    "click",
    loadHistory
);


// =========================================================
// 19. DELETE PROFILE
// =========================================================

document.getElementById("deleteProfileButton").addEventListener(
    "click",
    async function() {

        if (!state.profileId || !state.saveHistory) {
            return;
        }

        const confirmed = window.confirm(
            "Are you sure you want to delete this profile and all its saved conversations? This action cannot be undone."
        );

        if (!confirmed) {
            return;
        }

        try {

            await apiRequest(
                `/api/profile/${encodeURIComponent(state.profileId)}`,
                {
                    method: "DELETE"
                }
            );

            state.profile = null;
            state.profileId = null;
            state.sessionId = null;
            state.currentReport = null;

            state.indicators.clear();

            profileForm.reset();

            clearError();

            showScreen(welcomeScreen);

            alert("Your saved profile and conversation history have been deleted.");

        } catch (error) {

            alert("Unable to delete the profile: " + error.message);

        }

    }
);


// =========================================================
// 20. DARK MODE
// =========================================================

const themeButton = document.getElementById("themeButton");

function updateThemeButton() {
    const darkModeEnabled = document.body.classList.contains("dark-mode");
    const icon = themeButton.querySelector(".theme-icon");
    if (icon) icon.textContent = darkModeEnabled ? "☾" : "☀";
    themeButton.setAttribute("aria-label", darkModeEnabled ? "Switch to light mode" : "Switch to dark mode");
    themeButton.setAttribute("title", darkModeEnabled ? "Switch to light mode" : "Switch to dark mode");
    themeButton.setAttribute("aria-pressed", darkModeEnabled ? "true" : "false");
}

themeButton.addEventListener("click", function() {

    document.body.classList.toggle("dark-mode");
    updateThemeButton();

    try {

        localStorage.setItem(
            "mindconnect_theme",
            document.body.classList.contains("dark-mode") ? "dark" : "light"
        );

    } catch (error) {

        console.warn("Theme preference could not be saved.");

    }

});


try {

    const savedTheme = localStorage.getItem("mindconnect_theme");

    if (savedTheme === "dark") {

        document.body.classList.add("dark-mode");

    }

} catch (error) {

    console.warn("Theme preference could not be loaded.");

}

updateThemeButton();


// =========================================================
// 21. INITIAL APPLICATION CHECK
// =========================================================

async function checkServer() {

    try {

        const health = await apiRequest("/api/health");

        console.log("MindConnect server:", health);

        if (!health.ollama_available) {

            console.warn(
                "Ollama is not currently available. Start Ollama before chatting."
            );

        }

    } catch (error) {

        console.error(
            "MindConnect backend is unavailable:",
            error
        );

    }

}


checkServer();


// =========================================================
// END OF MINDCONNECT FRONTEND
// =========================================================
