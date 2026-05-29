const highlightsContainer = document.getElementById("highlights-container");

// New API endpoint for match highlights (use the existing API)
const HIGHLIGHTS_API_URL = `https://api.cricapi.com/v1/highlights?apikey=79bc6241-5d06-47cd-86d7-ab6fe3ba11ca`;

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
