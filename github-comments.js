/**
 * GitHub Comments Module
 * 
 * Fetches and displays recent issues/discussions from the GitHub repository.
 * Uses the GitHub REST API to retrieve repository issues and comments.
 * 
 * Repository: hcbedeau/HBedeau-Charity-water-landing-page-Week-2
 */

// Configuration
const GITHUB_OWNER = 'hcbedeau';
const GITHUB_REPO = 'HBedeau-Charity-water-landing-page-Week-2';
const API_ENDPOINT = `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}`;
const COMMENTS_LIMIT = 5; // Number of comments to display

/**
 * Fetch GitHub issues/discussions from the repository
 * Uses GitHub REST API to get recent issues with activity
 * 
 * @returns {Promise<Array>} Array of issue objects with details
 */
async function fetchGitHubComments() {
  try {
    // Fetch recent issues from the repository
    // Parameters:
    // - state: 'all' gets both open and closed issues
    // - sort: 'updated' shows recently modified issues
    // - per_page: limits number of results for performance
    const response = await fetch(
      `${API_ENDPOINT}/issues?state=all&sort=updated&per_page=${COMMENTS_LIMIT}`,
      {
        headers: {
          'Accept': 'application/vnd.github.v3+json'
        }
      }
    );

    if (!response.ok) {
      throw new Error(`GitHub API error: ${response.status}`);
    }

    const issues = await response.json();
    return issues;
  } catch (error) {
    console.error('Error fetching GitHub comments:', error);
    return [];
  }
}

/**
 * Format a date string into a readable format
 * Converts ISO 8601 format to relative time (e.g., "2 days ago")
 * 
 * @param {string} dateString - ISO 8601 formatted date
 * @returns {string} Human-readable relative date
 */
function formatDate(dateString) {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'just now';
  if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
  if (diffDays < 30) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
  
  return date.toLocaleDateString();
}

/**
 * Render a single comment item as HTML
 * Creates a styled comment card with author, date, and content
 * 
 * @param {Object} issue - Issue object from GitHub API
 * @returns {string} HTML string for comment item
 */
function renderCommentItem(issue) {
  // Truncate long comment bodies to 200 characters
  const bodyPreview = issue.body 
    ? issue.body.substring(0, 200) + (issue.body.length > 200 ? '...' : '') 
    : '(No description provided)';

  return `
    <div class="comment-item">
      <div class="comment-header">
        <span class="comment-author">${issue.user.login}</span>
        <span class="comment-date">${formatDate(issue.updated_at)}</span>
      </div>
      <h3 style="margin: 0.5rem 0; color: #234e70;">${issue.title}</h3>
      <p class="comment-body">${bodyPreview}</p>
      <a href="${issue.html_url}" target="_blank" class="comment-link">
        View on GitHub →
      </a>
    </div>
  `;
}

/**
 * Display comments in the DOM
 * Replaces loading state with actual comment items
 * Handles empty state gracefully
 * 
 * @param {Array} issues - Array of GitHub issue objects
 */
function displayComments(issues) {
  const commentsList = document.getElementById('comments-list');
  const loadingDiv = document.getElementById('comments-loading');

  // Hide loading indicator
  if (loadingDiv) {
    loadingDiv.style.display = 'none';
  }

  // If no comments found, show message
  if (!issues || issues.length === 0) {
    commentsList.innerHTML = `
      <div class="comment-item">
        <p style="color: #999;">
          No comments yet. Be the first to start a discussion on GitHub!
        </p>
      </div>
    `;
    return;
  }

  // Render all comments
  const commentsHTML = issues
    .map(issue => renderCommentItem(issue))
    .join('');

  commentsList.innerHTML = commentsHTML;
}

/**
 * Initialize the comments module
 * Fetches GitHub comments on page load and displays them
 */
async function initializeComments() {
  // Wait for DOM to be fully loaded
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', async () => {
      const comments = await fetchGitHubComments();
      displayComments(comments);
    });
  } else {
    // DOM already loaded
    const comments = await fetchGitHubComments();
    displayComments(comments);
  }
}

// Start the module when script loads
initializeComments();
