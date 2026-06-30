/**
 * Community Hero - Hyperlocal Problem Solver
 * Custom JavaScript File (Interactive Client-side Engine)
 * Handles layout tab switching, form uploads, mock AI categorization, search & filtering, live maps, upvotes, comments, and toasts.
 */

// --- INITIAL STATE & MOCK DATA ---
const initialIssues = [
  {
    id: 1,
    title: "Water leakage from main pipe near Central Park",
    category: "Utilities",
    status: "In Progress",
    location: "Park Avenue, near Gate 2",
    description: "A large water pipeline is leaking continuously since this morning. It has flooded the adjacent pavement and is causing immense water wastage. Please repair immediately.",
    upvotes: 24,
    voted: false,
    date: "2 hours ago",
    comments: [
      { author: "Officer Davis (Water Dept)", body: "We have dispatched a repair team to isolate the valve. Repair is underway.", time: "1 hour ago" },
      { author: "Sarah Connor", body: "Thank you for the quick action! It was flooding the pedestrian lane.", time: "45 mins ago" }
    ],
    aiAnalysis: {
      category: "Utilities",
      severity: "High",
      priority: "High",
      department: "Water & Sewerage Division",
      recommendation: "Avoid stepping in water puddles near light poles. Crews are currently isolating the leakage sector."
    },
    markerX: 200, // Left offset position in pixels for the mock map
    markerY: 55   // Top offset position in pixels for the mock map
  },
  {
    id: 2,
    title: "Deep pothole causing traffic slowdown on Broad Street",
    category: "Roads & Streets",
    status: "Under Review",
    location: "12 Broad Street, Opp. Metro Station",
    description: "A very deep pothole has formed in the middle of the left lane. Vehicles are braking suddenly to avoid it, which is creating major traffic bottlenecks and is highly dangerous at night.",
    upvotes: 42,
    voted: false,
    date: "5 hours ago",
    comments: [
      { author: "Markus Aurelius", body: "Extremely hazardous at night because the street lamp right above it is dim.", time: "3 hours ago" }
    ],
    aiAnalysis: {
      category: "Roads & Streets",
      severity: "Medium",
      priority: "High",
      department: "Municipal Public Works",
      recommendation: "Drive slowly near Metro Station. Warning barrels have been scheduled for immediate drop-off."
    },
    markerX: 140,
    markerY: 200
  },
  {
    id: 3,
    title: "Uncollected garbage pile emitting foul smell near Market",
    category: "Waste Management",
    status: "Submitted",
    location: "Sector 4 Market Square, behind Complex",
    description: "A huge pile of organic waste has accumulated. The collection truck has not visited in 3 days. It is attracting stray animals and emitting a terrible odor.",
    upvotes: 18,
    voted: false,
    date: "1 day ago",
    comments: [],
    aiAnalysis: {
      category: "Waste Management",
      severity: "Medium",
      priority: "Medium",
      department: "Municipal Waste Division",
      recommendation: "Dispose of household organic trash in covered garbage bins. Collection truck routed for priority pick-up."
    },
    markerX: 60,
    markerY: 245
  },
  {
    id: 4,
    title: "Flickering and damaged streetlights near School",
    category: "Public Lighting",
    status: "Resolved",
    location: "Willow Lane, near School Crossing",
    description: "Two streetlights have stopped functioning and a third is constantly flickering. It makes the entire school back-alley completely dark, posing a security concern for evening classes.",
    upvotes: 56,
    voted: false,
    date: "3 days ago",
    comments: [
      { author: "Admin (Municipal)", body: "Maintenance team replaced the LED panels and repaired the underlying branch wiring. Status marked resolved.", time: "1 day ago" }
    ],
    aiAnalysis: {
      category: "Public Lighting",
      severity: "Low",
      priority: "Medium",
      department: "City Electrical Works",
      recommendation: "Avoid traveling in the dark back-alley during evening classes. Maintenance replaces lighting elements."
    },
    markerX: 380,
    markerY: 135
  }
];

let issues = [...initialIssues];
let selectedFile = null;

// --- DOM ELEMENTS SELECTION ---
document.addEventListener("DOMContentLoaded", () => {
  // Navigation elements
  const menuToggle = document.getElementById("menuToggle");
  const navLinks = document.getElementById("navLinks");
  const headerLinks = document.querySelectorAll(".nav-link:not(.nav-btn)");
  
  // Interactive View elements
  const tabReport = document.getElementById("tabReport");
  const tabDashboard = document.getElementById("tabDashboard");
  const viewReport = document.getElementById("viewReport");
  const viewDashboard = document.getElementById("viewDashboard");
  
  // Hero buttons
  const heroReportBtn = document.getElementById("heroReportBtn");
  const heroDashboardBtn = document.getElementById("heroDashboardBtn");
  
  // Form elements
  const reportForm = document.getElementById("reportForm");
  const issueTitle = document.getElementById("issueTitle");
  const issueCategory = document.getElementById("issueCategory");
  const issueLocation = document.getElementById("issueLocation");
  const issueDescription = document.getElementById("issueDescription");
  const locateBtn = document.getElementById("locateBtn");
  
  // File upload elements
  const uploadZone = document.getElementById("uploadZone");
  const fileInput = document.getElementById("fileInput");
  const filePreview = document.getElementById("filePreview");
  const fileNameSpan = document.getElementById("fileName");
  const removeFileBtn = document.getElementById("removeFile");
  
  // Mock AI elements
  const predictedCategoryBadge = document.getElementById("predictedCategory");
  const predictedIcon = document.getElementById("predictedIcon");
  
  // Dashboard feed/filter elements
  const searchInput = document.getElementById("searchInput");
  const categoryFilter = document.getElementById("categoryFilter");
  const statusFilter = document.getElementById("statusFilter");
  const issuesFeed = document.getElementById("issuesFeed");
  const mapBody = document.getElementById("mapBody");
  
  // Stat counters
  const statTotal = document.getElementById("statTotal");
  const statResolved = document.getElementById("statResolved");
  const statProgress = document.getElementById("statProgress");
  const statReview = document.getElementById("statReview");

  // Toast container
  const toastContainer = document.getElementById("toastContainer");

  // --- 1. MOBILE MENU NAVIGATION TOGGLE ---
  if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => {
      navLinks.classList.toggle("active");
    });
  }

  // Close mobile nav when clicking any link
  headerLinks.forEach(link => {
    link.addEventListener("click", (e) => {
      navLinks.classList.remove("active");
      
      // Update active state in nav
      headerLinks.forEach(l => l.classList.remove("active"));
      link.classList.add("active");

      // Handle custom section routing
      const targetId = link.getAttribute("href");
      if (targetId.startsWith("#")) {
        const targetSection = document.querySelector(targetId);
        if (targetSection) {
          e.preventDefault();
          targetSection.scrollIntoView({ behavior: "smooth" });
          
          // If nav link specifically points to interactive sections, switch tab automatically
          if (targetId === "#interactive-hub") {
            // Default to report issue view if navigated to directly
            switchView("report");
          }
        }
      }
    });
  });

  // --- 2. VIEW SWITCHING LOGIC (TABS) ---
  function switchView(viewName) {
    if (viewName === "report") {
      tabReport.classList.add("active");
      tabDashboard.classList.remove("active");
      viewReport.classList.add("active");
      viewDashboard.classList.remove("active");
    } else {
      tabReport.classList.remove("active");
      tabDashboard.classList.add("active");
      viewReport.classList.remove("active");
      viewDashboard.classList.add("active");
      // Render dashboard on active view
      renderDashboard();
    }
  }

  if (tabReport && tabDashboard) {
    tabReport.addEventListener("click", () => switchView("report"));
    tabDashboard.addEventListener("click", () => switchView("dashboard"));
  }

  // Hook Hero Buttons
  if (heroReportBtn && heroDashboardBtn) {
    heroReportBtn.addEventListener("click", () => {
      const targetHub = document.getElementById("interactive-hub");
      if (targetHub) {
        targetHub.scrollIntoView({ behavior: "smooth" });
        switchView("report");
      }
    });
    
    heroDashboardBtn.addEventListener("click", () => {
      const targetHub = document.getElementById("interactive-hub");
      if (targetHub) {
        targetHub.scrollIntoView({ behavior: "smooth" });
        switchView("dashboard");
      }
    });
  }

  // --- 3. TOAST SYSTEM UTILITY ---
  function showToast(title, message, type = "success") {
    const toast = document.createElement("div");
    toast.className = `toast toast-${type}`;
    
    let iconSvg = "";
    if (type === "success") {
      iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>`;
    } else if (type === "warning") {
      iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>`;
    } else {
      iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" x2="9" y1="9" y2="15"/><line x1="9" x2="15" y1="9" y2="15"/></svg>`;
    }

    toast.innerHTML = `
      <div class="toast-icon">${iconSvg}</div>
      <div class="toast-content">
        <div class="toast-title">${title}</div>
        <div class="toast-message">${message}</div>
      </div>
      <button class="toast-close">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" x2="6" y1="6" y2="18"/><line x1="6" x2="18" y1="6" y2="18"/></svg>
      </button>
    `;

    toastContainer.appendChild(toast);

    // Close button event
    const closeBtn = toast.querySelector(".toast-close");
    closeBtn.addEventListener("click", () => {
      toast.style.opacity = "0";
      toast.style.transform = "translateX(40px)";
      setTimeout(() => toast.remove(), 300);
    });

    // Auto dismiss
    setTimeout(() => {
      if (toast.parentNode) {
        toast.style.opacity = "0";
        toast.style.transform = "translateX(40px)";
        setTimeout(() => toast.remove(), 300);
      }
    }, 4000);
  }

  // --- 4. GEOLOCATION MOCK SYSTEM ---
  if (locateBtn && issueLocation) {
    locateBtn.addEventListener("click", () => {
      locateBtn.innerHTML = `
        <svg class="animate-spin" style="animation: rotateGlow 1s linear infinite" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
      `;
      
      // Try calling HTML5 Geolocation API
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            const lat = position.coords.latitude.toFixed(5);
            const lng = position.coords.longitude.toFixed(5);
            issueLocation.value = `${lat}, ${lng} (My Coordinates)`;
            locateBtn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>`;
            showToast("Location Detected", "Successfully captured your current coordinates!", "success");
          },
          (error) => {
            // Fallback mock address when permission denied/blocked in iframe
            setTimeout(() => {
              const mockAddresses = [
                "45 Civic Square, Sector 3, City Center",
                "18 Greenwood Drive, Lane 5",
                "Metro Junction Crossing, Sector 12",
                "89 Pine Woods Road, Near High Park"
              ];
              const randomAddress = mockAddresses[Math.floor(Math.random() * mockAddresses.length)];
              issueLocation.value = randomAddress;
              locateBtn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>`;
              showToast("Location Simulated", "Retrieved your neighborhood location block.", "success");
            }, 800);
          },
          { timeout: 5000 }
        );
      } else {
        showToast("Geolocation Unsupported", "Your browser does not support location services.", "warning");
      }
    });
  }

  // --- 5. DRAG AND DROP FILE UPLOAD HANDLER ---
  if (uploadZone) {
    // Intercept click to open file dialog
    uploadZone.addEventListener("click", () => {
      fileInput.click();
    });

    fileInput.addEventListener("change", (e) => {
      if (e.target.files.length > 0) {
        handleFileSelection(e.target.files[0]);
      }
    });

    // Drag-and-drop listeners
    ["dragenter", "dragover"].forEach(eventName => {
      uploadZone.addEventListener(eventName, (e) => {
        e.preventDefault();
        e.stopPropagation();
        uploadZone.classList.add("dragover");
      }, false);
    });

    ["dragleave", "drop"].forEach(eventName => {
      uploadZone.addEventListener(eventName, (e) => {
        e.preventDefault();
        e.stopPropagation();
        uploadZone.classList.remove("dragover");
      }, false);
    });

    uploadZone.addEventListener("drop", (e) => {
      const dt = e.dataTransfer;
      const files = dt.files;
      if (files.length > 0) {
        handleFileSelection(files[0]);
      }
    });
  }

  function handleFileSelection(file) {
    selectedFile = file;
    fileNameSpan.innerText = file.name;
    filePreview.classList.add("active");
    showToast("File Attached", `"${file.name}" ready to upload.`, "success");
  }

  if (removeFileBtn) {
    removeFileBtn.addEventListener("click", (e) => {
      e.stopPropagation(); // Stop opening file selection dialog
      selectedFile = null;
      fileInput.value = "";
      filePreview.classList.remove("active");
      showToast("Attachment Removed", "File removed from report request.", "warning");
    });
  }

  // --- 6. REAL GEMINI AI CATEGORIZATION & UTILITIES ---
  const categoriesMap = {
    "Roads & Streets": {
      icon: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 17H2"/><path d="M10 2v15"/><path d="m14 8-4-4-4 4"/><path d="M18 14H6"/></svg>`,
      keywords: ["road", "pothole", "street", "crack", "pavement", "asphalt", "concrete", "manhole", "lane", "highway", "driveway"]
    },
    "Waste Management": {
      icon: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg>`,
      keywords: ["garbage", "trash", "waste", "dump", "dirty", "smell", "litter", "plastic", "bin", "refuse", "compost", "uncollected"]
    },
    "Utilities": {
      icon: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v20"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>`,
      keywords: ["water", "leak", "pipe", "drain", "flood", "sewage", "hydrant", "sprinkler", "burst", "plumbing"]
    },
    "Public Lighting": {
      icon: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A5 5 0 0 0 8 8c0 1 .3 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/></svg>`,
      keywords: ["light", "bulb", "dark", "street light", "flicker", "lamp", "wiring", "electricity", "pole", "darkness"]
    }
  };

  let typingTimeout = null;

  if (issueDescription) {
    issueDescription.addEventListener("input", (e) => {
      const text = e.target.value.trim();
      if (text.length < 10) {
        resetAIPrediction();
        return;
      }

      predictedCategoryBadge.innerText = "Analyzing text...";
      predictedIcon.innerHTML = `<svg class="animate-spin" style="animation: rotateGlow 2s linear infinite" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a9 9 0 1 0 9 9"/></svg>`;

      clearTimeout(typingTimeout);
      typingTimeout = setTimeout(async () => {
        try {
          const response = await fetch("/api/categorize", {
            method: "POST",
            headers: {
              "Content-Type": "application/json"
            },
            body: JSON.stringify({
              title: issueTitle.value.trim() || "Draft",
              description: text
            })
          });

          if (!response.ok) {
            throw new Error("Real Gemini server returned error");
          }

          const data = await response.json();
          if (data && data.category) {
            predictedCategoryBadge.innerText = data.category;
            if (categoriesMap[data.category]) {
              predictedIcon.innerHTML = categoriesMap[data.category].icon;
              issueCategory.value = data.category;
            }
          }
        } catch (error) {
          console.warn("Real-time Gemini typing prediction error, using offline matcher:", error);
          // Fallback to local regex matching
          let detectedCategory = null;
          let maxMatches = 0;
          const lowerText = text.toLowerCase();
          for (const [category, item] of Object.entries(categoriesMap)) {
            let matches = 0;
            item.keywords.forEach(keyword => {
              if (lowerText.includes(keyword)) {
                matches++;
              }
            });

            if (matches > maxMatches) {
              maxMatches = matches;
              detectedCategory = category;
            }
          }

          if (detectedCategory) {
            predictedCategoryBadge.innerText = detectedCategory;
            predictedIcon.innerHTML = categoriesMap[detectedCategory].icon;
            issueCategory.value = detectedCategory;
          } else {
            predictedCategoryBadge.innerText = "Awaiting details...";
          }
        }
      }, 1000);
    });
  }

  function resetAIPrediction() {
    predictedCategoryBadge.innerText = "Analyzing text...";
    predictedIcon.innerHTML = `<svg class="animate-spin" style="animation: rotateGlow 3s linear infinite" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a9 9 0 1 0 9 9"/></svg>`;
  }

  // --- 7. NEW ISSUE REPORT SUBMISSION ---
  if (reportForm) {
    reportForm.addEventListener("submit", async (e) => {
      e.preventDefault();

      const titleVal = issueTitle.value.trim();
      const categoryVal = issueCategory.value;
      const locationVal = issueLocation.value.trim();
      const descVal = issueDescription.value.trim();

      if (!titleVal || !categoryVal || !locationVal || !descVal) {
        showToast("Error", "Please fill in all required fields.", "danger");
        return;
      }

      // Disable inputs and change submit button state
      const submitBtn = document.getElementById("submitReportBtn");
      const originalBtnContent = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.innerHTML = `
        <svg class="animate-spin" style="animation: rotateGlow 1s linear infinite; display: inline-block; vertical-align: middle; margin-right: 8px;" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
        Analyzing complaint with Gemini...
      `;

      const loadingCard = document.getElementById("aiLoadingState");
      const resultCard = document.getElementById("aiAssessmentResult");
      
      if (resultCard) {
        resultCard.style.display = "none";
      }
      if (loadingCard) {
        loadingCard.style.display = "flex";
        loadingCard.scrollIntoView({ behavior: "smooth", block: "center" });
      }

      let aiResult = null;

      try {
        // Call Gemini server API
        const response = await fetch("/api/categorize", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            title: titleVal,
            description: descVal
          })
        });

        if (!response.ok) {
          throw new Error("Server response not OK");
        }

        aiResult = await response.json();
      } catch (err) {
        console.error("Failed to analyze report via Gemini server API, using safe fallbacks:", err);
        aiResult = {
          category: categoryVal,
          severity: "Medium",
          priority: "Medium",
          department: "Municipal General Works",
          suggestion: "Report received! Please proceed with safety and check the dashboard feed for updates."
        };
      }

      // Hide loading animation card
      if (loadingCard) {
        loadingCard.style.display = "none";
      }

      // Display beautiful Gemini AI assessment results below form
      const finalCategory = aiResult.category || categoryVal;
      if (resultCard) {
        document.getElementById("aiResultCategory").innerText = finalCategory;
        
        const severityEl = document.getElementById("aiResultSeverity");
        if (severityEl) {
          severityEl.innerText = aiResult.severity || "Medium";
          severityEl.className = `feed-ai-badge severity-${(aiResult.severity || "Medium").toLowerCase()}`;
        }
        
        const priorityEl = document.getElementById("aiResultPriority");
        if (priorityEl) {
          priorityEl.innerText = aiResult.priority || "Medium";
          priorityEl.className = `feed-ai-badge priority-${(aiResult.priority || "Medium").toLowerCase()}`;
        }
        
        document.getElementById("aiResultDepartment").innerText = aiResult.department || "Municipal Operations";
        document.getElementById("aiResultSuggestion").innerText = aiResult.suggestion || "Checking conditions...";
        resultCard.style.display = "flex";
        resultCard.scrollIntoView({ behavior: "smooth", block: "center" });
      }

      // Create new issue object with Gemini predictions
      const newIssue = {
        id: issues.length + 1,
        title: titleVal,
        category: finalCategory,
        status: "Submitted",
        location: locationVal,
        description: descVal,
        upvotes: 1, // Auto upvoted by creator
        voted: true,
        date: "Just now",
        comments: [],
        aiAnalysis: {
          category: finalCategory,
          severity: aiResult.severity || "Medium",
          priority: aiResult.priority || "Medium",
          department: aiResult.department || "Municipal Operations",
          recommendation: aiResult.suggestion || "Please proceed with safety precautions."
        },
        // Generate random coordinates inside map frame coordinates space
        markerX: Math.floor(Math.random() * 320) + 40,
        markerY: Math.floor(Math.random() * 200) + 40
      };

      // Store local array state
      issues.unshift(newIssue);

      // Restore submit button state
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalBtnContent;

      // Show success toast
      showToast("Report Logged!", `Gemini AI categorized as "${finalCategory}"`, "success");

      // Clean up form inputs
      issueTitle.value = "";
      issueCategory.value = "Roads & Streets";
      issueLocation.value = "";
      issueDescription.value = "";
      selectedFile = null;
      fileInput.value = "";
      if (filePreview) filePreview.classList.remove("active");
      resetAIPrediction();

      // Show redirection countdown
      showToast("Redirecting shortly", "Auto-navigating to Neighborhood feed in 5 seconds...", "success");

      // Switch to dashboard view automatically after a 5 second delay to let them read the card
      setTimeout(() => {
        switchView("dashboard");
        const targetHub = document.getElementById("interactive-hub");
        if (targetHub) {
          targetHub.scrollIntoView({ behavior: "smooth" });
        }
      }, 5000);
    });
  }

  // --- 8. DASHBOARD KPI & FILTER ENGINE ---
  function updateKPIs() {
    statTotal.innerText = issues.length;
    statResolved.innerText = issues.filter(i => i.status === "Resolved").length;
    statProgress.innerText = issues.filter(i => i.status === "In Progress").length;
    statReview.innerText = issues.filter(i => i.status === "Under Review" || i.status === "Submitted").length;
  }

  function renderDashboard() {
    updateKPIs();

    const query = searchInput.value.toLowerCase().trim();
    const selectedCategory = categoryFilter.value;
    const selectedStatus = statusFilter.value;

    // Filter list
    const filtered = issues.filter(issue => {
      const matchesSearch = issue.title.toLowerCase().includes(query) || 
                            issue.description.toLowerCase().includes(query) ||
                            issue.location.toLowerCase().includes(query);
      const matchesCategory = selectedCategory === "All" || issue.category === selectedCategory;
      const matchesStatus = selectedStatus === "All" || issue.status === selectedStatus;

      return matchesSearch && matchesCategory && matchesStatus;
    });

    // Render cards
    renderFeedCards(filtered);
    
    // Render Map Pins
    renderMapMarkers(filtered);
  }

  function renderFeedCards(data) {
    if (data.length === 0) {
      issuesFeed.innerHTML = `
        <div class="text-center" style="padding: 40px; border: 1px dashed var(--border); border-radius: var(--radius-md); background: #ffffff;">
          <svg style="width: 48px; height: 48px; color: var(--text-light); margin: 0 auto 12px auto;" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.637 10.637Z"/></svg>
          <h4 style="font-size: 1.1rem; font-weight: 700; margin-bottom: 4px;">No matching issues found</h4>
          <p style="font-size: 0.85rem;">Try adjusting your filters or typing a different keyword.</p>
        </div>
      `;
      return;
    }

    issuesFeed.innerHTML = data.map(issue => {
      let badgeClass = "badge-submitted";
      if (issue.status === "In Progress") badgeClass = "badge-progress";
      if (issue.status === "Under Review") badgeClass = "badge-review";
      if (issue.status === "Resolved") badgeClass = "badge-resolved";

      const upvotedClass = issue.voted ? "voted" : "";

      // Steps for Timeline
      const steps = ["Submitted", "Under Review", "In Progress", "Resolved"];
      const currentStepIdx = steps.indexOf(issue.status);

      const timelineHtml = steps.map((step, idx) => {
        let stepClass = "";
        if (idx < currentStepIdx) {
          stepClass = "completed";
        } else if (idx === currentStepIdx) {
          stepClass = "current";
        }
        return `
          <div class="timeline-step ${stepClass}">
            <div class="step-dot"></div>
            <div class="step-label">${step}</div>
          </div>
        `;
      }).join("");

      // Comments items HTML
      const commentsHtml = issue.comments.map(c => `
        <div class="comment-item">
          <div class="comment-header">
            <span class="comment-author">${c.author}</span>
            <span class="comment-time">${c.time}</span>
          </div>
          <div class="comment-body">${c.body}</div>
        </div>
      `).join("");

      return `
        <div class="issue-card" id="issue-card-${issue.id}" onclick="handleCardClick(${issue.id}, event)">
          <div class="issue-card-header">
            <div>
              <span class="badge ${badgeClass}" style="margin-bottom: 8px;">${issue.status}</span>
              <h3 class="issue-card-title">${issue.title}</h3>
            </div>
            <span class="badge" style="background-color: var(--primary-light); color: var(--primary); font-weight: 700;">${issue.category}</span>
          </div>
          <div class="issue-card-meta">
            <div class="meta-item">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
              <span>${issue.location}</span>
            </div>
            <div class="meta-item">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
              <span>Reported ${issue.date}</span>
            </div>
          </div>
          <p class="issue-card-desc">${issue.description}</p>
          
          <!-- Expandable timeline and comments -->
          <div class="issue-card-expanded">
            
            <!-- Beautiful AI Analysis Card -->
            ${issue.aiAnalysis ? `
            <div class="feed-ai-card" onclick="event.stopPropagation()">
              <div class="feed-ai-header">
                <svg class="feed-ai-icon" style="width: 20px; height: 20px;" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                  <path d="m12 3-1.912 5.886L4.202 9l5.886 1.912L12 16.8l1.912-5.888L19.798 9l-5.886-1.912z"/>
                  <path d="M5 3v4M3 5h4M19 17v4M17 19h4"/>
                </svg>
                <span class="feed-ai-title">🤖 AI Analysis</span>
              </div>
              
              <div class="feed-ai-grid">
                <div class="feed-ai-item">
                  <div class="feed-ai-item-inner">
                    <svg class="feed-icon" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/></svg>
                    <div>
                      <span class="feed-ai-label">Category</span>
                      <span class="feed-ai-value">${issue.aiAnalysis.category}</span>
                    </div>
                  </div>
                </div>
                <div class="feed-ai-item">
                  <div class="feed-ai-item-inner">
                    <svg class="feed-icon" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>
                    <div>
                      <span class="feed-ai-label">Severity</span>
                      <span class="feed-ai-badge severity-${(issue.aiAnalysis.severity || "Medium").toLowerCase()}">${issue.aiAnalysis.severity}</span>
                    </div>
                  </div>
                </div>
                <div class="feed-ai-item">
                  <div class="feed-ai-item-inner">
                    <svg class="feed-icon" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v20"/><path d="m17 5-5-3-5 3v11l5 3 5-3V5Z"/></svg>
                    <div>
                      <span class="feed-ai-label">Priority</span>
                      <span class="feed-ai-badge priority-${(issue.aiAnalysis.priority || "Medium").toLowerCase()}">${issue.aiAnalysis.priority}</span>
                    </div>
                  </div>
                </div>
                <div class="feed-ai-item">
                  <div class="feed-ai-item-inner">
                    <svg class="feed-icon" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>
                    <div>
                      <span class="feed-ai-label">Department</span>
                      <span class="feed-ai-value">${issue.aiAnalysis.department}</span>
                    </div>
                  </div>
                </div>
              </div>
              
              <div class="feed-ai-recommendation">
                <span class="feed-ai-label">Recommendation</span>
                <p class="feed-ai-text">${issue.aiAnalysis.recommendation}</p>
              </div>
            </div>
            ` : ''}

            <h4 class="timeline-title">Resolution Timeline</h4>
            <div class="timeline-steps">
              ${timelineHtml}
            </div>
            
            <h4 class="timeline-title">Discussion Feed (${issue.comments.length})</h4>
            <div class="comments-section">
              <div class="comments-list">
                ${commentsHtml.length > 0 ? commentsHtml : '<p style="font-size: 0.8rem; color: var(--text-light); text-align: center; padding: 10px;">No comments yet. Start the discussion!</p>'}
              </div>
              <div class="comment-form" onclick="event.stopPropagation()">
                <input type="text" placeholder="Add community update or message..." class="comment-input" id="comment-input-${issue.id}">
                <button class="btn-comment-submit" onclick="submitComment(${issue.id})">Post</button>
              </div>
            </div>
          </div>

          <div class="issue-card-footer" onclick="event.stopPropagation()">
            <button class="action-btn btn-upvote ${upvotedClass}" onclick="handleUpvote(${issue.id})">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 15V9a4 4 0 0 0-4-4h-1.5a1 1 0 0 1-1-1v0a2 2 0 0 0-4 0v1.5a1 1 0 0 1-1 1H5a4 4 0 0 0-4 4v6a4 4 0 0 0 4 4h1a3 3 0 0 0 3-3V10M14 15h4a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-4"/></svg>
              <span>${issue.upvotes} Upvotes</span>
            </button>
            <button class="action-btn btn-comment-toggle" onclick="toggleExpand(${issue.id})">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
              <span>Discuss</span>
            </button>
          </div>
        </div>
      `;
    }).join("");
  }

  // --- 9. MAP MARKER LOGIC ---
  function renderMapMarkers(data) {
    // Preserve background roads/blocks, clear old pins
    const oldPins = mapBody.querySelectorAll(".map-marker");
    oldPins.forEach(p => p.remove());

    data.forEach(issue => {
      const pin = document.createElement("div");
      
      let markerColorClass = "marker-road";
      if (issue.category === "Waste Management") markerColorClass = "marker-waste";
      if (issue.category === "Utilities") markerColorClass = "marker-water";
      if (issue.category === "Public Lighting") markerColorClass = "marker-lighting";

      pin.className = `map-marker ${markerColorClass}`;
      pin.style.left = `${issue.markerX}px`;
      pin.style.top = `${issue.markerY}px`;
      pin.id = `map-marker-${issue.id}`;
      pin.setAttribute("title", issue.title);

      // Icon overlay based on category inside pin
      let pinIcon = "📍";
      if (issue.category === "Waste Management") pinIcon = "🗑️";
      if (issue.category === "Utilities") pinIcon = "💧";
      if (issue.category === "Public Lighting") pinIcon = "💡";

      pin.innerHTML = `<span style="transform: rotate(45deg); font-size: 0.65rem; color: white;">${pinIcon}</span>`;

      // Click pin handles highlighting card
      pin.addEventListener("click", (e) => {
        e.stopPropagation();
        highlightIssueCard(issue.id);
      });

      mapBody.appendChild(pin);
    });
  }

  // Handle feed filters triggering render
  if (searchInput) searchInput.addEventListener("input", renderDashboard);
  if (categoryFilter) categoryFilter.addEventListener("change", renderDashboard);
  if (statusFilter) statusFilter.addEventListener("change", renderDashboard);

  // --- Global bindings for dynamically generated DOM calls ---
  window.handleCardClick = function(id, event) {
    // Prevent expanding if comments or inputs clicked
    if (event.target.tagName === "INPUT" || event.target.tagName === "BUTTON") return;
    toggleExpand(id);
  };

  window.toggleExpand = function(id) {
    const card = document.getElementById(`issue-card-${id}`);
    if (card) {
      card.classList.toggle("expanded");
      
      // Highlight corresponding map marker when card is expanded
      const pins = mapBody.querySelectorAll(".map-marker");
      pins.forEach(p => p.classList.remove("active"));
      
      const matchedPin = document.getElementById(`map-marker-${id}`);
      if (matchedPin && card.classList.contains("expanded")) {
        matchedPin.classList.add("active");
      }
    }
  };

  window.handleUpvote = function(id) {
    const issueIdx = issues.findIndex(i => i.id === id);
    if (issueIdx !== -1) {
      const issue = issues[issueIdx];
      if (issue.voted) {
        issue.upvotes--;
        issue.voted = false;
        showToast("Upvote Rescinded", "You removed your vote.", "warning");
      } else {
        issue.upvotes++;
        issue.voted = true;
        showToast("Upvoted", "Thanks for supporting community resolution!", "success");
      }
      renderDashboard();
    }
  };

  window.submitComment = function(id) {
    const commentInput = document.getElementById(`comment-input-${id}`);
    if (!commentInput) return;

    const text = commentInput.value.trim();
    if (text === "") {
      showToast("Empty Message", "Please type something before posting.", "danger");
      return;
    }

    const issueIdx = issues.findIndex(i => i.id === id);
    if (issueIdx !== -1) {
      issues[issueIdx].comments.push({
        author: "Me (Community Hero)",
        body: text,
        time: "Just now"
      });
      commentInput.value = "";
      showToast("Comment Shared", "Your message is visible to the neighborhood.", "success");
      renderDashboard();

      // Maintain expanded state after render update
      setTimeout(() => {
        const card = document.getElementById(`issue-card-${id}`);
        if (card) card.classList.add("expanded");
      }, 50);
    }
  };

  function highlightIssueCard(id) {
    // Highlight pin active
    const pins = mapBody.querySelectorAll(".map-marker");
    pins.forEach(p => p.classList.remove("active"));
    const pin = document.getElementById(`map-marker-${id}`);
    if (pin) pin.classList.add("active");

    // Scroll card into view
    const card = document.getElementById(`issue-card-${id}`);
    if (card) {
      card.scrollIntoView({ behavior: "smooth", block: "center" });
      
      // Flash card border effect
      card.style.borderColor = "var(--primary)";
      card.style.boxShadow = "var(--shadow-hover)";
      card.classList.add("expanded");

      setTimeout(() => {
        card.style.borderColor = "";
        card.style.boxShadow = "";
      }, 2000);
    }
  }

  // Initialize view and run render
  switchView("report");
  renderDashboard();
});
