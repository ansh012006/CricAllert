const internationalMatchesContainer = document.getElementById("international-matches");
const nationalMatchesContainer = document.getElementById("national-matches");

// New API Key and endpoint for live scores
const API_KEY = "b81e196e-f658-4edb-a1de-23aec9aef149";  // Replace with your new API key
const LIVE_SCORE_API_URL = `https://api.cricapi.com/v1/currentMatches?apikey=${API_KEY}`;

// Object to track previous scores for notifications
let previousScores = {};

// Request Notification Permission
function requestNotificationPermission() {
  if ("Notification" in window) {
    Notification.requestPermission().then((permission) => {
      if (permission === "granted") {
        console.log("Notification permission granted.");
      } else {
        console.log("Notification permission denied.");
      }
    });
  } else {
    console.log("Browser does not support notifications.");
  }
}

// Send a Notification
function sendNotification(title, body) {
  if (Notification.permission === "granted") {
    new Notification(title, {
      body: body,
      icon: "https://example.com/cricket-icon.png", // Replace with a cricket icon URL
    });
  }
}


// Fetch live cricket matches
async function fetchLiveScores() {
  try {
    const response = await fetch(LIVE_SCORE_API_URL);
    const data = await response.json();

    console.log("Raw API Response:", data); // Log the full response

    if (data.status === "success") {
      const matches = data.data;
      console.log("Matches Data:", matches); // Log matches data
      displayMatches(matches);
      sendScoreNotifications(matches);
    } else {
      internationalMatchesContainer.innerHTML = `<p>Error fetching live scores: ${data.error}</p>`;
      nationalMatchesContainer.innerHTML = `<p>Error fetching live scores: ${data.error}</p>`;
    }
  } catch (error) {
    console.error("Error fetching live scores:", error);
    internationalMatchesContainer.innerHTML = `<p>Error fetching data. Please try again later.</p>`;
    nationalMatchesContainer.innerHTML = `<p>Error fetching data. Please try again later.</p>`;
  }
}

// Group matches into International and National categories
function groupMatchesByType(matches) {
  const grouped = {
    international: [],
    national: [],
  };

  matches.forEach((match) => {
    const isInternational = detectInternationalMatch(match);
    if (isInternational) {
      grouped.international.push(match);
    } else {
      grouped.national.push(match);
    }
  });

  return grouped;
}

// Detect if a match is international based on match details
function detectInternationalMatch(match) {
  const internationalTeams = [
    "India",
    "Australia",
    "England",
    "South Africa",
    "New Zealand",
    "Pakistan",
    "West Indies",
    "Sri Lanka",
    "Bangladesh",
    "Afghanistan",
  ];

  return match.teams.some((team) => internationalTeams.includes(team));
}

// Create HTML for a match
function createMatchHTML(match, isLive) {
  let score = "Score not available";

  // Check if match.score exists and contains valid score data
  if (match.score && Array.isArray(match.score) && match.score.length >= 2) {
      const team1Score = match.score[0]; // First team's score
      const team2Score = match.score[1]; // Second team's score

      score = `${match.teams[0]}: ${team1Score.r || 0}/${team1Score.w || 0} (${team1Score.o || 0} overs) 
               | ${match.teams[1]}: ${team2Score.r || 0}/${team2Score.w || 0} (${team2Score.o || 0} overs)`;
  }

  return `
      <div class="match ${isLive ? "live" : ""}">
          <h3>${match.name}</h3>
          <p><strong>Status:</strong> ${match.status || "No updates"}</p>
          <p><strong>Score:</strong> ${score}</p>
          <p><strong>Teams:</strong> ${match.teams.join(" vs ")}</p>
      </div>
  `;
}

// Display matches in International and National sections
function displayMatches(matches) {
  const groupedMatches = groupMatchesByType(matches);

  console.log("Grouped Matches: ", groupedMatches);

  // Display International Matches
  internationalMatchesContainer.innerHTML = groupedMatches.international.length
    ? groupedMatches.international.map((match) => createMatchHTML(match, match.status === "Live")).join("")
    : "<p>No International Matches available.</p>";

  // Display National Matches
  nationalMatchesContainer.innerHTML = groupedMatches.national.length
    ? groupedMatches.national.map((match) => createMatchHTML(match, match.status === "Live")).join("")
    : "<p>No National Matches available.</p>";
}

// Send notifications for score updates
function sendScoreNotifications(matches) {
  matches.forEach((match) => {
    const matchId = match.id;
    const currentScore = match.score ? `${match.score.runs || 0}/${match.score.wickets || 0}` : "No Score";

    if (previousScores[matchId] && previousScores[matchId] !== currentScore) {
      // Send a notification for updated scores
      sendNotification(
        `Score Update: ${match.name}`,
        `New Score: ${currentScore}`
      );
    }

    // Update the previous score
    previousScores[matchId] = currentScore;
  });
}

// Fetch live scores periodically
function startLiveUpdates() {
  fetchLiveScores();
  setInterval(fetchLiveScores, 86400000); // Update every 60 seconds
}

// Initialize the application
function init() {
  requestNotificationPermission();
  startLiveUpdates();
}

// Run the application on page load
init();
// Open the feedback form
function openFeedbackForm() {
  document.getElementById('feedback-form-container').style.display = 'flex';
}

// Close the feedback form
function closeFeedbackForm() {
  document.getElementById('feedback-form-container').style.display = 'none';
}

// Handle submitting feedback
function submitFeedback() {
  const feedbackText = document.getElementById('feedback-text').value;

  if (!feedbackText) {
    alert("Please provide some feedback before submitting.");
    return;
  }

  // Here you can send the feedback to your server or store it locally
  // Example: send feedback via API or save it in localStorage
  console.log("Feedback Submitted:", feedbackText);

  // If feedback is successfully sent or saved, close the form and reset
  alert("Thank you for your feedback!");
  document.getElementById('feedback-text').value = '';  // Clear the textarea
  closeFeedbackForm();
}

// Close the form if user clicks outside of it
window.onclick = function(event) {
  if (event.target === document.getElementById('feedback-form-container')) {
    closeFeedbackForm();
  }
}
// highlights.js
const highlightsContainer = document.getElementById("highlights-container");

// New API endpoint for match highlights (example)
const HIGHLIGHTS_API_URL = `https://api.cricapi.com/v1/highlights?apikey=${API_KEY}`;

// Fetch highlights for ongoing matches
async function fetchMatchHighlights() {
  try {
    const response = await fetch(HIGHLIGHTS_API_URL);
    const data = await response.json();

    console.log("Raw API Response:", data); // Log the full response for debugging

    if (data.status === "success" && data.data && data.data.length > 0) {
      const highlights = data.data;
      console.log("Match Highlights:", highlights); // Log the highlights data
      displayHighlights(highlights);
    } else {
      highlightsContainer.innerHTML = `<p>No highlights available at the moment.</p>`;
    }
  } catch (error) {
    console.error("Error fetching match highlights:", error);
    highlightsContainer.innerHTML = `<p>Error fetching highlights. Please try again later.</p>`;
  }
}

// Display match highlights
function displayHighlights(highlights) {
  highlightsContainer.innerHTML = highlights.map((highlight) => {
    return `
      <div class="highlight">
        <h3>${highlight.title}</h3>
        <p>${highlight.description}</p>
        <video controls>
          <source src="${highlight.videoUrl}" type="video/mp4">
          Your browser does not support the video tag.
        </video>
      </div>
    `;
  }).join('');
}

// Initialize the highlights page
function initHighlightsPage() {
  fetchMatchHighlights();
}

// Run the application when the page loads
initHighlightsPage();


