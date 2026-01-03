// Ayushman Mitra - Main Application JavaScript
// Demo Mode Only - No Real Data

// ==================== GLOBAL STATE ====================
let currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;
let currentLanguage = localStorage.getItem('language') || 'en';
let hospitalsData = [];
let statesData = [];
let citiesData = {};
let lowDataMode = false;

// ==================== INITIALIZATION ====================
document.addEventListener('DOMContentLoaded', function() {
    loadStatesData(); // Load first
    loadHospitalsData();
    initializeApp();
    checkAuth();
    setupLanguageSelector();
    populateStateDropdowns();

    // Offline / online listeners for profile banner
    window.addEventListener('online', updateOfflineBanner);
    window.addEventListener('offline', updateOfflineBanner);
});

function initializeApp() {
    // Load user state
    if (currentUser) {
        updateUIForLoggedInUser();
    }

    // Detect low data mode (where supported)
    try {
        const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
        if (conn && (conn.saveData || (conn.effectiveType && (conn.effectiveType.includes('2g') || conn.effectiveType === 'slow-2g')))) {
            lowDataMode = true;
            localStorage.setItem('lowDataMode', 'true');
        } else if (localStorage.getItem('lowDataMode') === 'true') {
            lowDataMode = true;
        }
    } catch (e) {
        lowDataMode = localStorage.getItem('lowDataMode') === 'true';
    }
    
    // Setup floating help button
    setupFloatingHelp();
    
    // Setup accessibility mode
    if (localStorage.getItem('seniorMode') === 'true') {
        document.body.classList.add('senior-mode');
    }

    // Gentle helper after idle if help not used yet
    if (currentUser) {
        setTimeout(() => {
            try {
                const key = `helpUsed_${currentUser.id}`;
                const used = localStorage.getItem(key) === 'true';
                if (!used) {
                    const msg = currentLanguage === 'hi'
                        ? 'मदद चाहिए? मैं यहाँ हूँ 😊'
                        : 'Need help? I’m here 😊';
                    showToast(msg, 'info');
                }
            } catch (e) {}
        }, 45000);
    }
}

// ==================== LANGUAGE SUPPORT ====================
const translations = {
    en: {
        welcome: "Welcome to Ayushman Mitra",
        login: "Login / Register",
        logout: "Logout",
        profile: "Profile",
        dashboard: "Dashboard"
    },
    hi: {
        welcome: "आयुष्मान मित्र में आपका स्वागत है",
        login: "लॉगिन / रजिस्टर",
        logout: "लॉगआउट",
        profile: "प्रोफ़ाइल",
        dashboard: "डैशबोर्ड"
    },
    mr: {
        welcome: "आयुष्मान मित्र मध्ये आपले स्वागत आहे",
        login: "लॉगिन / नोंदणी",
        logout: "लॉगआउट",
        profile: "प्रोफाइल",
        dashboard: "डॅशबोर्ड"
    }
};

function changeLanguage() {
    const select = document.getElementById('languageSelect');
    if (select) {
        currentLanguage = select.value;
        localStorage.setItem('language', currentLanguage);
        updateLanguageUI();
    }
}

function setupLanguageSelector() {
    const select = document.getElementById('languageSelect');
    if (select) {
        select.value = currentLanguage;
        select.addEventListener('change', changeLanguage);
    }
}

function updateLanguageUI() {
    // Update UI elements based on language
    console.log('Language changed to:', currentLanguage);
    updateProfileLanguage();
}

// ==================== AUTHENTICATION ====================
let loginStep = 1;
const DEMO_OTPS = {
    mobile: '123456',
    email: '654321',
    aadhaar: '111111'
};

function showLoginStep(step) {
    loginStep = step;
    const steps = document.querySelectorAll('.login-step');
    steps.forEach((s, idx) => {
        s.classList.toggle('hidden', idx + 1 !== step);
    });
    updateProgressBar(step);
}

function updateProgressBar(step) {
    const steps = document.querySelectorAll('.progress-step');
    steps.forEach((s, idx) => {
        s.classList.remove('active', 'completed');
        if (idx + 1 < step) {
            s.classList.add('completed');
        } else if (idx + 1 === step) {
            s.classList.add('active');
        }
    });
    
    const lines = document.querySelectorAll('.progress-line');
    lines.forEach((l, idx) => {
        l.classList.toggle('completed', idx + 1 < step);
    });
}

function verifyMobile() {
    const mobile = document.getElementById('mobileNumber')?.value;
    const otp = document.getElementById('mobileOTP')?.value;
    
    if (!mobile || mobile.length !== 10) {
        showToast('Please enter a valid 10-digit mobile number', 'error');
        return;
    }
    
    if (!otp) {
        showToast('Please enter OTP', 'error');
        return;
    }
    
    if (otp === DEMO_OTPS.mobile) {
        showToast('Mobile verified successfully!', 'success');
        setTimeout(() => showLoginStep(2), 1000);
    } else {
        showToast('Invalid OTP. Demo OTP: 123456', 'error');
    }
}

function verifyEmail() {
    const email = document.getElementById('emailAddress')?.value;
    const otp = document.getElementById('emailOTP')?.value;
    
    if (!email || !email.includes('@')) {
        showToast('Please enter a valid email address', 'error');
        return;
    }
    
    if (!otp) {
        showToast('Please enter OTP', 'error');
        return;
    }
    
    if (otp === DEMO_OTPS.email) {
        showToast('Email verified successfully!', 'success');
        setTimeout(() => showLoginStep(3), 1000);
    } else {
        showToast('Invalid OTP. Demo OTP: 654321', 'error');
    }
}

function verifyAadhaar() {
    const aadhaar = document.getElementById('aadhaarNumber')?.value;
    const otp = document.getElementById('aadhaarOTP')?.value;
    
    if (!aadhaar || aadhaar.length !== 12) {
        showToast('Please enter a valid 12-digit Aadhaar number', 'error');
        return;
    }
    
    if (!otp) {
        showToast('Please enter OTP', 'error');
        return;
    }
    
    if (otp === DEMO_OTPS.aadhaar) {
        // Create demo user (do NOT store Aadhaar number)
        currentUser = {
            id: Date.now().toString(),
            mobile: document.getElementById('mobileNumber')?.value || '9876543210',
            email: document.getElementById('emailAddress')?.value || 'user@demo.com',
            name: 'Demo User',
            loginTime: new Date().toISOString()
        };
        
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        showToast('Login successful! Redirecting...', 'success');
        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 1500);
    } else {
        showToast('Invalid OTP. Demo OTP: 111111', 'error');
    }
}

function logout() {
    if (confirm('Are you sure you want to logout?')) {
        currentUser = null;
        localStorage.removeItem('currentUser');
        showToast('Logged out successfully', 'success');
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1000);
    }
}

function checkAuth() {
    if (currentUser && !window.location.pathname.includes('login.html') && !window.location.pathname.includes('index.html')) {
        // User is logged in
        updateUIForLoggedInUser();
    }
}

function updateUIForLoggedInUser() {
    const loginBtn = document.querySelector('.login-btn');
    if (loginBtn && currentUser) {
        loginBtn.textContent = 'Profile';
        loginBtn.onclick = () => window.location.href = 'profile.html';
    }
    
    // Add logout button to header if not exists
    if (currentUser && !document.querySelector('.logout-btn')) {
        const nav = document.querySelector('.main-nav');
        if (nav) {
            const logoutBtn = document.createElement('button');
            logoutBtn.className = 'nav-btn logout-btn';
            logoutBtn.textContent = 'Logout';
            logoutBtn.onclick = logout;
            nav.appendChild(logoutBtn);
        }
    }
}

// ==================== TOAST NOTIFICATIONS ====================
function showToast(message, type = 'info') {
    // Remove existing toasts
    const existing = document.querySelector('.toast');
    if (existing) existing.remove();
    
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);
    
    setTimeout(() => toast.classList.add('show'), 100);
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// ==================== FLOATING HELP ====================
function setupFloatingHelp() {
    const helpBtn = document.querySelector('.floating-help-btn');
    if (helpBtn) {
        helpBtn.addEventListener('click', showHelp);
    }
}

function showHelp() {
    // Open Botpress chatbot in a slide-up panel (lazy loaded)
    let overlay = document.querySelector('.help-chat-overlay');
    if (overlay) {
        overlay.style.display = 'flex';
        return;
    }

    overlay = document.createElement('div');
    overlay.className = 'help-chat-overlay';

    const panel = document.createElement('div');
    panel.className = 'help-chat-panel';

    const header = document.createElement('div');
    header.className = 'help-chat-header';

    const title = document.createElement('div');
    title.className = 'help-chat-title';
    title.textContent = currentLanguage === 'hi' ? 'सहायता चैट' : 'Help Chat';

    const controls = document.createElement('div');
    controls.className = 'help-chat-controls';

    const minimizeBtn = document.createElement('button');
    minimizeBtn.type = 'button';
    minimizeBtn.className = 'chat-control-btn';
    minimizeBtn.textContent = '—';

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'chat-control-btn';
    closeBtn.textContent = '✖';

    controls.appendChild(minimizeBtn);
    controls.appendChild(closeBtn);

    header.appendChild(title);
    header.appendChild(controls);

    const body = document.createElement('div');
    body.className = 'help-chat-body';

    // Privacy disclaimer
    const disclaimer = document.createElement('div');
    disclaimer.className = 'help-chat-disclaimer';
    disclaimer.textContent = currentLanguage === 'hi'
        ? 'यह चैटबॉट केवल मार्गदर्शन देता है, आधिकारिक स्वीकृति नहीं।'
        : 'This chatbot provides guidance only, not official approval.';
    body.appendChild(disclaimer);

    // Smart profile notice
    const profileMsg = document.createElement('div');
    profileMsg.className = 'help-chat-profile-msg';
    let showProfileNotice = false;
    try {
        if (typeof isProfileComplete === 'function' && !isProfileComplete()) {
            showProfileNotice = true;
        }
    } catch (e) {
        showProfileNotice = false;
    }
    if (showProfileNotice) {
        profileMsg.textContent = currentLanguage === 'hi'
            ? 'बेहतर सहायता के लिए कृपया पहले अपनी प्रोफ़ाइल पूरी करें।'
            : 'Please complete your profile for better assistance.';
        body.appendChild(profileMsg);
    }

    const iframeWrapper = document.createElement('div');
    iframeWrapper.className = 'help-chat-iframe-wrapper';

    const loading = document.createElement('div');
    loading.className = 'help-chat-loading';
    loading.textContent = currentLanguage === 'hi'
        ? 'चैट लोड हो रही है...'
        : 'Loading chat...';
    iframeWrapper.appendChild(loading);

    const iframe = document.createElement('iframe');
    iframe.className = 'help-chat-iframe';
    iframe.title = 'Ayushman Help Chatbot';
    iframe.loading = 'lazy';
    iframe.setAttribute('frameborder', '0');
    iframe.setAttribute('allow', 'clipboard-read; clipboard-write');

    const baseUrl = 'https://cdn.botpress.cloud/webchat/v3.5/shareable.html';
    const configUrl = 'https://files.bpcontent.cloud/2026/01/03/13/20260103130551-25XDM6NG.json';
    const langParam = currentLanguage === 'hi' ? 'hi' : 'en';
    iframe.src = baseUrl + '?configUrl=' + encodeURIComponent(configUrl) + '&locale=' + langParam + '&lang=' + langParam;

    iframe.addEventListener('load', function() {
        loading.style.display = 'none';
    });

    iframeWrapper.appendChild(iframe);
    body.appendChild(iframeWrapper);

    panel.appendChild(header);
    panel.appendChild(body);
    overlay.appendChild(panel);
    document.body.appendChild(overlay);

    // Controls
    closeBtn.addEventListener('click', function() {
        overlay.style.display = 'none';
    });

    minimizeBtn.addEventListener('click', function() {
        panel.classList.toggle('minimized');
    });

    // Close when clicking outside panel
    overlay.addEventListener('click', function(e) {
        if (e.target === overlay) {
            overlay.style.display = 'none';
        }
    });
}

function callAgent() {
    showAgentSupport();
}

function requestVolunteer() {
    showVolunteerRequest();
}

// ==================== AGENT SUPPORT ====================
function showAgentSupport() {
    const agentInfo = {
        name: 'Rajesh Kumar',
        region: 'Maharashtra',
        verified: true,
        phone: '1800-123-4567 (Demo)'
    };
    
    const modal = createModal('Agent Support', `
        <div class="agent-preview">
            <div class="agent-card">
                <div class="agent-avatar">👨‍💼</div>
                <h3>${agentInfo.name}</h3>
                <p>📍 Region: ${agentInfo.region}</p>
                <span class="verified-badge">✅ Verified Agent</span>
            </div>
            <div class="agent-help-options">
                <h4>How can our agent help you?</h4>
                <ul class="help-list">
                    <li>✅ Check your approval chances</li>
                    <li>✅ Explain cashless process</li>
                    <li>✅ Guide on required documents</li>
                    <li>✅ Explain common rejection reasons</li>
                </ul>
                <button class="btn btn-primary btn-block mt-20" onclick="confirmAgentCall(); closeModal();">
                    Request Agent Callback
                </button>
            </div>
        </div>
    `);
    showModal(modal);
}

function confirmAgentCall() {
    showToast('Agent will contact you shortly (Demo Mode)', 'success');
    // In real app, this would trigger backend notification
}

// ==================== VOLUNTEER SUPPORT ====================
function showVolunteerRequest() {
    const modal = createModal('Request Volunteer Visit', `
        <div class="volunteer-form">
            <p class="step-description">A volunteer will visit your home to help you apply for Ayushman card offline.</p>
            <div class="form-group">
                <label>Full Address</label>
                <textarea id="volunteerAddress" rows="3" placeholder="Enter your complete address"></textarea>
            </div>
            <div class="form-group">
                <label>Preferred Date</label>
                <input type="date" id="volunteerDate" min="${new Date().toISOString().split('T')[0]}">
            </div>
            <div class="form-group">
                <label>Preferred Time</label>
                <select id="volunteerTime">
                    <option>Morning (9 AM - 12 PM)</option>
                    <option>Afternoon (12 PM - 4 PM)</option>
                    <option>Evening (4 PM - 7 PM)</option>
                </select>
            </div>
            <button class="btn btn-primary btn-block" onclick="submitVolunteerRequest(); closeModal();">
                Submit Request
            </button>
        </div>
    `);
    showModal(modal);
}

function submitVolunteerRequest() {
    const address = document.getElementById('volunteerAddress')?.value;
    if (!address) {
        showToast('Please enter your address', 'error');
        return;
    }
    showToast('Volunteer request submitted! Status: Requested (Demo)', 'success');
}

// ==================== MODAL SYSTEM ====================
function createModal(title, content) {
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.innerHTML = `
        <div class="modal-content">
            <button class="modal-close" onclick="closeModal()">&times;</button>
            <h2>${title}</h2>
            ${content}
        </div>
    `;
    return modal;
}

function showModal(modal) {
    document.body.appendChild(modal);
    setTimeout(() => modal.classList.add('active'), 10);
}

function closeModal() {
    const modal = document.querySelector('.modal.active');
    if (modal) {
        modal.classList.remove('active');
        setTimeout(() => modal.remove(), 300);
    }
}

// Close modal on outside click
document.addEventListener('click', function(e) {
    if (e.target.classList.contains('modal')) {
        closeModal();
    }
});

// ==================== SENIOR CITIZEN MODE ====================
function toggleSeniorMode() {
    document.body.classList.toggle('senior-mode');
    const isEnabled = document.body.classList.contains('senior-mode');
    localStorage.setItem('seniorMode', isEnabled);
    showToast(isEnabled ? 'Senior Citizen Mode Enabled' : 'Senior Citizen Mode Disabled', 'success');
}

// ==================== HOSPITALS DATA ====================
function loadHospitalsData() {
    // Generate demo hospitals data
    // 28 states × 12 cities × ~N hospitals (reduced in low data mode)
    const states = ['Maharashtra', 'Gujarat', 'Karnataka', 'Tamil Nadu', 'Delhi', 'Rajasthan', 'Uttar Pradesh', 'West Bengal', 'Madhya Pradesh', 'Bihar', 'Andhra Pradesh', 'Telangana', 'Kerala', 'Punjab', 'Haryana', 'Jharkhand', 'Odisha', 'Assam', 'Chhattisgarh', 'Himachal Pradesh', 'Uttarakhand', 'Jammu and Kashmir', 'Manipur', 'Meghalaya', 'Nagaland', 'Tripura', 'Sikkim', 'Goa'];
    const cityNames = ['Mumbai', 'Pune', 'Nagpur', 'Nashik', 'Aurangabad', 'Solapur', 'Thane', 'Kalyan', 'Vasai', 'Navi Mumbai', 'Amravati', 'Kolhapur'];
    
    hospitalsData = [];
    let hospitalId = 1;
    
    states.forEach(state => {
        cityNames.forEach((city, cityIdx) => {
            const perCity = lowDataMode ? 8 : 20;
            for (let i = 0; i < perCity; i++) {
                hospitalsData.push({
                    id: hospitalId++,
                    name: `${city} ${getHospitalType(i)} Hospital ${i + 1}`,
                    city: city,
                    state: state,
                    rating: (Math.random() * 2 + 3).toFixed(1), // 3.0 to 5.0
                    cashless: Math.random() > 0.2, // 80% cashless
                    verified: Math.random() > 0.3, // 70% verified
                    distance: (Math.random() * 20 + 1).toFixed(1), // 1-21 km
                    lastUpdated: '2024-01-15',
                    rejectionRate: (Math.random() * 15).toFixed(1) // 0-15%
                });
            }
        });
    });
    
    localStorage.setItem('hospitalsData', JSON.stringify(hospitalsData));
}

function getHospitalType(index) {
    const types = ['General', 'Multi-Specialty', 'Super Specialty', 'Cardiac', 'Cancer', 'Orthopedic', 'Maternity', 'Pediatric'];
    return types[index % types.length];
}

function loadStatesData() {
    statesData = ['Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal'];
    
    // Generate cities for each state
    const baseCities = ['Mumbai', 'Pune', 'Nagpur', 'Nashik', 'Aurangabad', 'Solapur', 'Thane', 'Kalyan', 'Vasai', 'Navi Mumbai', 'Amravati', 'Kolhapur'];
    statesData.forEach(state => {
        citiesData[state] = baseCities.map(city => `${city} (${state})`);
    });
}

// ==================== HOSPITAL SEARCH & FILTER ====================
function searchHospitals() {
    const query = document.getElementById('hospitalSearch')?.value.toLowerCase() || '';
    const state = document.getElementById('filterState')?.value || '';
    const city = document.getElementById('filterCity')?.value || '';
    const cashlessOnly = document.getElementById('filterCashless')?.checked || false;
    const verifiedOnly = document.getElementById('filterVerified')?.checked || false;
    const minRating = parseFloat(document.getElementById('filterRating')?.value) || 0;
    const sortBy = document.getElementById('sortBy')?.value || 'rating';
    
    let filtered = hospitalsData.filter(h => {
        const matchesQuery = !query || h.name.toLowerCase().includes(query) || h.city.toLowerCase().includes(query);
        const matchesState = !state || h.state === state;
        const matchesCity = !city || h.city === city;
        const matchesCashless = !cashlessOnly || h.cashless;
        const matchesVerified = !verifiedOnly || h.verified;
        const matchesRating = parseFloat(h.rating) >= minRating;
        
        return matchesQuery && matchesState && matchesCity && matchesCashless && matchesVerified && matchesRating;
    });
    
    // Sort
    filtered.sort((a, b) => {
        if (sortBy === 'rating') return parseFloat(b.rating) - parseFloat(a.rating);
        if (sortBy === 'distance') return parseFloat(a.distance) - parseFloat(b.distance);
        return a.name.localeCompare(b.name);
    });
    
    displayHospitals(filtered);
    updateHospitalCount(filtered.length);
}

function displayHospitals(hospitals, page = 1) {
    const container = document.getElementById('hospitalsContainer');
    if (!container) return;
    
    const perPage = 10;
    const start = (page - 1) * perPage;
    const end = start + perPage;
    const pageHospitals = hospitals.slice(start, end);
    
    container.innerHTML = pageHospitals.map(h => `
        <div class="hospital-card">
            <div class="hospital-header">
                <h3>${h.name}</h3>
                ${h.verified ? '<span class="verified-badge">✅ Verified</span>' : ''}
                ${parseFloat(h.rejectionRate) > 10 ? '<span class="warning-badge" title="Higher rejection rate">⚠️ Warning</span>' : ''}
            </div>
            <div class="hospital-details">
                <p>📍 ${h.city}, ${h.state}</p>
                <p>⭐ Rating: ${h.rating}/5.0</p>
                <p>💰 Cashless: ${h.cashless ? '✅ Yes' : '❌ No'}</p>
                <p>📏 Distance: ${h.distance} km</p>
                <p>📅 Last Updated: ${h.lastUpdated}</p>
            </div>
            <div class="hospital-actions">
                <button class="btn btn-primary btn-small" onclick="selectHospital(${h.id})">Select Hospital</button>
                <button class="btn btn-secondary btn-small" onclick="callHospital(${h.id})">📞 Call</button>
            </div>
        </div>
    `).join('');
    
    // Pagination
    const totalPages = Math.ceil(hospitals.length / perPage);
    if (totalPages > 1) {
        container.innerHTML += createPagination(page, totalPages, (p) => displayHospitals(hospitals, p));
    }
}

function createPagination(current, total, onClick) {
    let html = '<div class="pagination">';
    for (let i = 1; i <= total; i++) {
        html += `<button class="pagination-btn ${i === current ? 'active' : ''}" onclick="(${onClick.toString().replace('p', i)})()">${i}</button>`;
    }
    html += '</div>';
    return html;
}

function updateHospitalCount(count) {
    const counter = document.getElementById('hospitalCount');
    if (counter) counter.textContent = `Found ${count} hospitals`;
}

function selectHospital(id) {
    const hospital = hospitalsData.find(h => h.id === id);
    if (hospital) {
        localStorage.setItem('selectedHospital', JSON.stringify(hospital));
        showToast(`Selected: ${hospital.name}`, 'success');
        if (currentUser) {
            window.location.href = 'dashboard.html';
        }
    }
}

function callHospital(id) {
    showToast('Calling hospital... (Demo Mode)', 'info');
}

// ==================== PROFILE MANAGEMENT ====================
let currentProfile = null;
let profileViewMode = 'view'; // 'view' | 'edit'
let profileDirty = false;

function getDefaultProfile() {
    return {
        fullName: currentUser?.name || 'Demo User',
        mobile: currentUser?.mobile || '',
        aadhaarLinked: null, // 'yes' | 'no'
        rationType: '', // AAY / PHH / not_sure
        state: '',
        district: '',
        village: '',
        isHeadOfFamily: null, // 'yes' | 'no'
        existingDisease: '',
        familyMembers: [],
        lastUpdated: null,
        cardStatus: 'Not Applied'
    };
}

function getStoredProfile() {
    if (!currentUser) return null;

    let stored = null;
    try {
        stored = JSON.parse(localStorage.getItem(`profile_${currentUser.id}`));
    } catch (e) {
        stored = null;
    }

    if (!stored) {
        stored = getDefaultProfile();
    } else {
        // Backward compatibility & field normalization
        if (!stored.fullName) {
            stored.fullName = stored.name || currentUser.name || '';
        }
        if (!stored.mobile) {
            stored.mobile = stored.mobile || currentUser.mobile || '';
        }
        if (typeof stored.aadhaarLinked === 'undefined') {
            stored.aadhaarLinked = null;
        }
        if (!stored.rationType && stored.rationCardType) {
            stored.rationType = stored.rationCardType;
        }
        stored.rationType = stored.rationType || '';
        stored.state = stored.state || '';
        stored.district = stored.district || '';
        stored.village = stored.village || '';
        if (typeof stored.isHeadOfFamily === 'undefined') {
            stored.isHeadOfFamily = null;
        }
        stored.existingDisease = stored.existingDisease || stored.disease || '';
        if (!Array.isArray(stored.familyMembers)) {
            stored.familyMembers = [];
        }
        stored.cardStatus = stored.cardStatus || 'Not Applied';
    }
    return stored;
}

function loadUserProfile() {
    if (!currentUser) {
        window.location.href = 'login.html';
        return;
    }

    const storedRaw = localStorage.getItem(`profile_${currentUser.id}`);
    const everSaved = localStorage.getItem(`profileEverSaved_${currentUser.id}`);

    currentProfile = getStoredProfile();

    if (!storedRaw && everSaved === 'true') {
        // Profile was saved earlier but key is missing now
        showToast('Your data was cleared. Please re-enter your profile.', 'warning');
    }

    renderProfileSection();
    setProfileViewMode('view');
    setupProfileInteractions();
    updateDashboardAccess();
}

function renderProfileSection() {
    const profileContainer = document.getElementById('profileSection');
    if (!profileContainer) return; // Only on dashboard

    const p = currentProfile || getDefaultProfile();

    // Personal fields
    const fullNameInput = document.getElementById('profile_fullName');
    if (fullNameInput) fullNameInput.value = p.fullName || '';

    const mobileInput = document.getElementById('profile_mobile');
    if (mobileInput) mobileInput.value = p.mobile || '';

    setRadioGroupValue('profile_aadhaarLinked', p.aadhaarLinked);

    const rationSelect = document.getElementById('profile_rationType');
    if (rationSelect) rationSelect.value = p.rationType || '';

    const stateInput = document.getElementById('profile_stateText');
    if (stateInput) stateInput.value = p.state || '';

    const districtInput = document.getElementById('profile_district');
    if (districtInput) districtInput.value = p.district || '';

    const villageInput = document.getElementById('profile_village');
    if (villageInput) villageInput.value = p.village || '';

    setRadioGroupValue('profile_isHead', p.isHeadOfFamily);

    const diseaseInput = document.getElementById('profile_existingDisease');
    if (diseaseInput) diseaseInput.value = p.existingDisease || '';

    // Completion info
    const completion = calculateProfileCompletion(p);
    const bar = document.getElementById('profileCompletionBar');
    const valueEl = document.getElementById('profileCompletionValue');
    const breakupEl = document.getElementById('profileCompletionBreakup');
    if (bar) bar.style.width = `${completion.total}%`;
    if (valueEl) valueEl.textContent = `${completion.total}%`;
    if (breakupEl) breakupEl.textContent = `Personal: ${completion.personal}% · Family: ${completion.family}%`;

    // Last updated
    const lastUpdatedValue = document.getElementById('lastUpdatedValue');
    if (lastUpdatedValue) {
        lastUpdatedValue.textContent = p.lastUpdated ? formatProfileDateTime(p.lastUpdated) : '--';
    }

    // Family members list
    renderFamilyMembersList(p.familyMembers || []);

    // Offline banner
    updateOfflineBanner();

    // Language for labels
    updateProfileLanguage();

    profileDirty = false;
}

function calculateProfileCompletion(profile) {
    const p = profile || {};
    const personalFlags = [
        !!(p.fullName && p.fullName.toString().trim()),
        !!(p.mobile && p.mobile.toString().trim().length === 10),
        p.aadhaarLinked === 'yes' || p.aadhaarLinked === 'no',
        !!p.rationType,
        !!p.state,
        !!p.district,
        !!p.village,
        p.isHeadOfFamily === 'yes' || p.isHeadOfFamily === 'no'
    ];
    const personalFilled = personalFlags.filter(Boolean).length;
    const personalScore = (personalFilled / personalFlags.length) * 70;

    let familyScore = 0;
    const members = Array.isArray(p.familyMembers) ? p.familyMembers : [];
    if (members.length > 0) {
        const validMembers = members.filter(m =>
            m && m.name && m.name.toString().trim() &&
            typeof m.age === 'number' && m.age >= 0 && m.age <= 120 &&
            m.gender && m.relation
        ).length;
        const hasHead = members.some(m => m && m.isHead);
        if (validMembers > 0) {
            familyScore = 30;
            if (!hasHead) {
                // Encourage selecting head of family
                familyScore = 20;
            }
        }
    }

    const total = Math.round(Math.min(100, personalScore + familyScore));
    return {
        total,
        personal: Math.round(Math.min(70, personalScore)),
        family: Math.round(Math.min(30, familyScore))
    };
}

function isProfileComplete(profile) {
    const p = profile || currentProfile || getStoredProfile() || getDefaultProfile();
    const completion = calculateProfileCompletion(p);
    return completion.total >= 100;
}

function saveProfile() {
    if (!currentUser) return;

    const form = document.getElementById('profileForm');
    if (!form) return;

    const consentEl = document.getElementById('consentCheckbox');
    if (!consentEl || !consentEl.checked) {
        showToast('Please tick the consent box before saving.', 'error');
        return;
    }

    const existing = getStoredProfile() || getDefaultProfile();

    const mobileRaw = (document.getElementById('profile_mobile')?.value || '').toString().trim();
    if (mobileRaw && mobileRaw.length !== 10) {
        showToast('Please enter a valid 10-digit mobile number', 'error');
        return;
    }

    const profileToSave = {
        ...existing,
        fullName: (document.getElementById('profile_fullName')?.value || '').toString().trim(),
        mobile: mobileRaw,
        aadhaarLinked: getRadioGroupValue('profile_aadhaarLinked'),
        rationType: document.getElementById('profile_rationType')?.value || '',
        state: (document.getElementById('profile_stateText')?.value || '').toString().trim(),
        district: (document.getElementById('profile_district')?.value || '').toString().trim(),
        village: (document.getElementById('profile_village')?.value || '').toString().trim(),
        isHeadOfFamily: getRadioGroupValue('profile_isHead'),
        existingDisease: (document.getElementById('profile_existingDisease')?.value || '').toString().trim(),
        familyMembers: currentProfile && Array.isArray(currentProfile.familyMembers) ? currentProfile.familyMembers : (existing.familyMembers || []),
        lastUpdated: new Date().toISOString()
    };

    if (!Array.isArray(profileToSave.familyMembers) || profileToSave.familyMembers.length === 0) {
        showToast('Please add at least one family member.', 'error');
        return;
    }

    const completion = calculateProfileCompletion(profileToSave);
    if (completion.personal < 70) {
        showToast('Please fill all personal details (name, mobile, address, Aadhaar link, head of family).', 'error');
        return;
    }

    // Age validation for all members
    const invalidAgeMember = profileToSave.familyMembers.find(m => typeof m.age !== 'number' || m.age < 0 || m.age > 120);
    if (invalidAgeMember) {
        showToast('Age must be between 0 and 120 years for all family members.', 'error');
        return;
    }

    const hasHead = profileToSave.familyMembers.some(m => m.isHead);
    if (!hasHead) {
        showToast('Please mark one family member as Head of Family.', 'error');
        return;
    }

    localStorage.setItem(`profile_${currentUser.id}`, JSON.stringify(profileToSave));
    localStorage.setItem(`profileEverSaved_${currentUser.id}`, 'true');
    currentProfile = profileToSave;
    profileDirty = false;

    showToast('Profile saved locally on this device.', 'success');
    renderProfileSection();
    setProfileViewMode('view');
    updateDashboardAccess();
}

function renderFamilyMembersList(members) {
    const container = document.getElementById('familyMembersList');
    if (!container) return;

    const list = Array.isArray(members) ? members : [];
    if (list.length === 0) {
        container.innerHTML = '<p id="noFamilyMembersText">No family members added yet.</p>';
        return;
    }

    container.innerHTML = list.map((m, index) => `
        <div class="family-member-card">
            <div class="family-member-main">
                <div>
                    <div class="family-member-name">${m.name || ''}</div>
                    <div class="family-member-sub">${formatRelation(m.relation)} · ${m.age || '-'} yrs · ${formatGender(m.gender)}</div>
                </div>
                <div class="family-member-tags">
                    ${m.isHead ? '<span class="hof-badge">⭐ Head of Family</span>' : ''}
                    ${m.aadhaarLinked === 'yes' ? '<span class="tag-pill">Aadhaar Linked</span>' : ''}
                </div>
            </div>
            <div class="family-member-actions">
                <button type="button" class="btn btn-secondary btn-small" onclick="editFamilyMember(${index})">✏️ Edit</button>
                <button type="button" class="btn btn-danger btn-small" onclick="removeFamilyMember(${index})">🗑 Remove</button>
            </div>
        </div>
    `).join('');
}

function editFamilyMember(index) {
    if (!currentProfile || !Array.isArray(currentProfile.familyMembers)) return;
    const member = currentProfile.familyMembers[index];
    if (!member) return;

    const formWrapper = document.getElementById('familyMemberForm');
    if (!formWrapper) return;
    formWrapper.setAttribute('data-edit-index', index.toString());

    setProfileViewMode('edit');

    const nameInput = document.getElementById('member_name');
    const ageInput = document.getElementById('member_age');
    const genderSelect = document.getElementById('member_gender');
    const relationSelect = document.getElementById('member_relation');

    if (nameInput) nameInput.value = member.name || '';
    if (ageInput) ageInput.value = typeof member.age === 'number' ? member.age : '';
    if (genderSelect) genderSelect.value = member.gender || '';
    if (relationSelect) relationSelect.value = member.relation || '';

    setRadioGroupValue('member_aadhaarLinked', member.aadhaarLinked || 'unknown');
    setRadioGroupValue('member_isHead', member.isHead ? 'yes' : null);

    const addBtn = document.getElementById('addOrUpdateMemberBtn');
    if (addBtn) addBtn.textContent = '✔ Update Member';
}

function removeFamilyMember(index) {
    if (!currentProfile || !Array.isArray(currentProfile.familyMembers)) return;

    if (!confirm('Remove this family member?')) return;

    currentProfile.familyMembers.splice(index, 1);
    renderFamilyMembersList(currentProfile.familyMembers);
    profileDirty = true;
}

function addOrUpdateFamilyMember() {
    if (!currentProfile) currentProfile = getStoredProfile() || getDefaultProfile();

    const name = (document.getElementById('member_name')?.value || '').toString().trim();
    const ageValue = document.getElementById('member_age')?.value;
    const age = ageValue === '' || ageValue === null ? NaN : Number(ageValue);
    const gender = document.getElementById('member_gender')?.value || '';
    const relation = document.getElementById('member_relation')?.value || '';
    const aadhaarLinked = getRadioGroupValue('member_aadhaarLinked') || 'unknown';
    const isHeadSelected = getRadioGroupValue('member_isHead') === 'yes';

    if (!name) {
        showToast('Please enter member name.', 'error');
        return;
    }
    if (isNaN(age) || age < 0 || age > 120) {
        showToast('Please enter valid age between 0 and 120.', 'error');
        return;
    }
    if (!gender) {
        showToast('Please select gender.', 'error');
        return;
    }
    if (!relation) {
        showToast('Please select relationship.', 'error');
        return;
    }

    const formWrapper = document.getElementById('familyMemberForm');
    const editIndexAttr = formWrapper?.getAttribute('data-edit-index');
    const editIndex = editIndexAttr ? parseInt(editIndexAttr, 10) : -1;

    if (!Array.isArray(currentProfile.familyMembers)) {
        currentProfile.familyMembers = [];
    }

    // If this member is marked as head, remove head flag from others
    if (isHeadSelected) {
        currentProfile.familyMembers = currentProfile.familyMembers.map(m => ({ ...m, isHead: false }));
    }

    const memberData = {
        name,
        age,
        gender,
        relation,
        aadhaarLinked,
        isHead: isHeadSelected
    };

    if (editIndex >= 0 && editIndex < currentProfile.familyMembers.length) {
        currentProfile.familyMembers[editIndex] = memberData;
    } else {
        currentProfile.familyMembers.push(memberData);
    }

    // Reset form for next member
    if (formWrapper) formWrapper.setAttribute('data-edit-index', '-1');
    const nameInput = document.getElementById('member_name');
    const ageInput = document.getElementById('member_age');
    const genderSelect = document.getElementById('member_gender');
    const relationSelect = document.getElementById('member_relation');
    if (nameInput) nameInput.value = '';
    if (ageInput) ageInput.value = '';
    if (genderSelect) genderSelect.value = '';
    if (relationSelect) relationSelect.value = '';
    setRadioGroupValue('member_aadhaarLinked', 'unknown');
    setRadioGroupValue('member_isHead', null);

    const addBtn = document.getElementById('addOrUpdateMemberBtn');
    if (addBtn) addBtn.textContent = '+ Add Member';

    renderFamilyMembersList(currentProfile.familyMembers);
    profileDirty = true;
}

function setupProfileInteractions() {
    const profileContainer = document.getElementById('profileSection');
    if (!profileContainer) return;

    const editBtn = document.getElementById('editProfileBtn');
    const cancelBtn = document.getElementById('cancelEditProfileBtn');
    const saveBtn = document.getElementById('saveProfileBtn');
    const consentCheckbox = document.getElementById('consentCheckbox');
    const addMemberBtn = document.getElementById('addOrUpdateMemberBtn');
    const homeTab = document.getElementById('dashboardHomeTab');
    const profileTab = document.getElementById('dashboardProfileTab');

    if (editBtn && !editBtn.dataset.bound) {
        editBtn.addEventListener('click', () => setProfileViewMode('edit'));
        editBtn.dataset.bound = 'true';
    }
    if (cancelBtn && !cancelBtn.dataset.bound) {
        cancelBtn.addEventListener('click', handleCancelProfileEdit);
        cancelBtn.dataset.bound = 'true';
    }
    if (saveBtn && !saveBtn.dataset.bound) {
        saveBtn.addEventListener('click', saveProfile);
        saveBtn.dataset.bound = 'true';
    }
    if (consentCheckbox && !consentCheckbox.dataset.bound) {
        consentCheckbox.addEventListener('change', function() {
            if (saveBtn) saveBtn.disabled = !this.checked || profileViewMode !== 'edit';
        });
        consentCheckbox.dataset.bound = 'true';
    }
    if (addMemberBtn && !addMemberBtn.dataset.bound) {
        addMemberBtn.addEventListener('click', addOrUpdateFamilyMember);
        addMemberBtn.dataset.bound = 'true';
    }
    if (homeTab && !homeTab.dataset.bound) {
        homeTab.addEventListener('click', showDashboardMainSection);
        homeTab.dataset.bound = 'true';
    }
    if (profileTab && !profileTab.dataset.bound) {
        profileTab.addEventListener('click', openProfileSection);
        profileTab.dataset.bound = 'true';
    }

    const form = document.getElementById('profileForm');
    if (form && !form.dataset.bound) {
        form.addEventListener('input', () => {
            if (profileViewMode === 'edit') {
                profileDirty = true;
            }
        });
        form.dataset.bound = 'true';
    }
}

function setProfileViewMode(mode) {
    profileViewMode = mode;

    const isEdit = mode === 'edit';
    const inputs = document.querySelectorAll('#profileForm input, #profileForm select, #profileForm textarea');
    inputs.forEach(input => {
        if (input.id === 'consentCheckbox') {
            input.disabled = !isEdit;
        } else if (input.id === 'saveProfileBtn') {
            // button
        } else {
            input.disabled = !isEdit;
        }
    });

    const addMemberBtn = document.getElementById('addOrUpdateMemberBtn');
    if (addMemberBtn) addMemberBtn.disabled = !isEdit;

    const consentCheckbox = document.getElementById('consentCheckbox');
    const saveBtn = document.getElementById('saveProfileBtn');
    if (saveBtn) saveBtn.disabled = !isEdit || !(consentCheckbox && consentCheckbox.checked);

    const editBtn = document.getElementById('editProfileBtn');
    const cancelBtn = document.getElementById('cancelEditProfileBtn');
    if (editBtn) editBtn.style.display = isEdit ? 'none' : 'inline-block';
    if (cancelBtn) cancelBtn.style.display = isEdit ? 'inline-block' : 'none';
}

function handleCancelProfileEdit() {
    if (profileDirty) {
        const confirmDiscard = confirm('Discard unsaved changes?');
        if (!confirmDiscard) return;
    }
    currentProfile = getStoredProfile() || getDefaultProfile();
    renderProfileSection();
    setProfileViewMode('view');
}

function openProfileSection() {
    if (!currentUser) {
        window.location.href = 'login.html';
        return;
    }

    const mainSection = document.getElementById('dashboardMainSection');
    const profileSection = document.getElementById('profileSection');
    if (mainSection && profileSection) {
        mainSection.style.display = 'none';
        profileSection.style.display = 'block';
    }
    const homeTab = document.getElementById('dashboardHomeTab');
    const profileTab = document.getElementById('dashboardProfileTab');
    if (homeTab && profileTab) {
        homeTab.classList.remove('active');
        profileTab.classList.add('active');
    }

    if (!currentProfile) {
        currentProfile = getStoredProfile();
        renderProfileSection();
    }
}

function showDashboardMainSection() {
    const mainSection = document.getElementById('dashboardMainSection');
    const profileSection = document.getElementById('profileSection');
    if (mainSection && profileSection) {
        mainSection.style.display = 'block';
        profileSection.style.display = 'none';
    }
    const homeTab = document.getElementById('dashboardHomeTab');
    const profileTab = document.getElementById('dashboardProfileTab');
    if (homeTab && profileTab) {
        homeTab.classList.add('active');
        profileTab.classList.remove('active');
    }
}

function updateDashboardAccess() {
    const lockMessage = document.getElementById('profileLockMessage');
    const complete = isProfileComplete();

    if (lockMessage) {
        if (!complete) {
            lockMessage.style.display = 'block';
            lockMessage.textContent = 'Please complete your profile first to unlock Hospital Finder, Past Visits and Ayushman Card Status.';
        } else {
            lockMessage.style.display = 'none';
        }
    }

    // Default landing: if profile incomplete or URL hash asks for profile, show profile section
    if (typeof window !== 'undefined') {
        const wantsProfile = window.location.hash === '#profile';
        if (!complete || wantsProfile) {
            openProfileSection();
        } else {
            showDashboardMainSection();
        }
    }
}

function openHospitalFinderFromDashboard() {
    if (!currentUser) {
        window.location.href = 'login.html';
        return;
    }
    if (!isProfileComplete()) {
        showToast('Please complete your profile first.', 'error');
        openProfileSection();
        return;
    }
    window.location.href = 'hospitals.html';
}

function openHospitalFinderFromHeader() {
    if (!currentUser) {
        window.location.href = 'login.html';
        return;
    }
    if (!isProfileComplete()) {
        showToast('Please complete your profile first.', 'error');
        // If dashboard structure is present, open profile there; otherwise go to dashboard profile view
        if (document.getElementById('profileSection')) {
            openProfileSection();
        } else {
            window.location.href = 'dashboard.html#profile';
        }
        return;
    }
    window.location.href = 'hospitals.html';
}

function updateOfflineBanner() {
    const banner = document.getElementById('offlineBanner');
    if (!banner) return;
    if (navigator.onLine === false) {
        banner.style.display = 'block';
    } else {
        banner.style.display = 'none';
    }
}

function formatProfileDateTime(isoString) {
    try {
        const d = new Date(isoString);
        if (isNaN(d.getTime())) return isoString;
        return d.toLocaleString('en-IN', { hour12: false });
    } catch (e) {
        return isoString;
    }
}

function setRadioGroupValue(name, value) {
    const radios = document.querySelectorAll(`input[name="${name}"]`);
    radios.forEach(r => {
        r.checked = value != null && r.value === value;
    });
}

function getRadioGroupValue(name) {
    const checked = document.querySelector(`input[name="${name}"]:checked`);
    return checked ? checked.value : null;
}

function formatRelation(rel) {
    switch (rel) {
        case 'father': return 'Father';
        case 'mother': return 'Mother';
        case 'spouse': return 'Spouse';
        case 'child': return 'Child';
        case 'other': return 'Other';
        default: return rel || '-';
    }
}

function formatGender(g) {
    switch (g) {
        case 'male': return 'Male';
        case 'female': return 'Female';
        case 'other': return 'Other';
        default: return g || '-';
    }
}

// Simple label translations for profile (English / Hindi)
const profileTranslations = {
    en: {
        profileTitle: 'Profile',
        profileSubtitle: 'Please complete your profile to unlock Hospital Finder, Past Visits and Card Status.',
        fullName: 'Full Name',
        mobile: 'Mobile Number',
        aadhaarLinked: 'Aadhaar Linked',
        rationType: 'Ration Card Type',
        state: 'State',
        district: 'District',
        village: 'Village / Town',
        headOfFamily: 'Head of Family',
        existingDisease: 'Existing Disease (Optional)',
        rationHint: 'Ration card type is written on your card.',
        headHint: 'Head of family is the main ration card holder.',
        consentText: 'I confirm that the information provided is correct and I consent to storing it locally.',
        offlineText: 'You are offline. Data will be saved locally.'
    },
    hi: {
        profileTitle: 'प्रोफ़ाइल',
        profileSubtitle: 'कृपया पहले प्रोफ़ाइल पूरी करें, फिर अस्पताल खोज, पिछली विज़िट और कार्ड स्थिति दिखेगी।',
        fullName: 'पूरा नाम',
        mobile: 'मोबाइल नंबर',
        aadhaarLinked: 'आधार लिंक है?',
        rationType: 'राशन कार्ड प्रकार',
        state: 'राज्य',
        district: 'जिला',
        village: 'गाँव / शहर',
        headOfFamily: 'परिवार का मुखिया',
        existingDisease: 'पुरानी बीमारी (वैकल्पिक)',
        rationHint: 'राशन कार्ड पर ही प्रकार लिखा होता है।',
        headHint: 'परिवार का मुखिया वही होता है जिसके नाम पर राशन कार्ड है।',
        consentText: 'मैं पुष्टि करता/करती हूँ कि दी गई जानकारी सही है और मैं इसे इस डिवाइस में सेव करने की अनुमति देता/देती हूँ।',
        offlineText: 'आप ऑफ़लाइन हैं। डेटा केवल इस मोबाइल में सेव होगा।'
    }
};

function updateProfileLanguage() {
    const section = document.getElementById('profileSection');
    if (!section) return;

    const t = profileTranslations[currentLanguage] || profileTranslations.en;
    const set = (id, text) => {
        const el = document.getElementById(id);
        if (el) el.textContent = text;
    };

    set('profileTitleText', t.profileTitle);
    set('profileSubtitleText', t.profileSubtitle);
    set('labelFullName', t.fullName);
    set('labelMobile', t.mobile);
    set('labelAadhaarLinked', t.aadhaarLinked);
    set('labelRationType', t.rationType);
    set('labelState', t.state);
    set('labelDistrict', t.district);
    set('labelVillage', t.village);
    set('labelHeadOfFamily', t.headOfFamily);
    set('labelExistingDisease', t.existingDisease);
    set('hintRation', t.rationHint);
    set('hintHeadOfFamily', t.headHint);
    set('consentText', t.consentText);

    const offlineTextEl = document.getElementById('offlineBannerText');
    if (offlineTextEl) offlineTextEl.textContent = t.offlineText;
}

// ==================== STATE/CITY DROPDOWNS ====================
function populateStateDropdowns() {
    const stateSelects = document.querySelectorAll('#profile_state, #filterState');
    stateSelects.forEach(select => {
        if (select && select.options.length <= 1) {
            statesData.forEach(state => {
                const option = document.createElement('option');
                option.value = state;
                option.textContent = state;
                select.appendChild(option);
            });
        }
    });
}

function updateCities() {
    const stateSelect = document.getElementById('profile_state') || document.getElementById('filterState');
    const citySelect = document.getElementById('profile_city') || document.getElementById('filterCity');
    
    if (!stateSelect || !citySelect) return;
    
    const state = stateSelect.value;
    citySelect.innerHTML = '<option value="">Select City</option>';
    
    if (state && citiesData[state]) {
        citiesData[state].forEach(city => {
            const option = document.createElement('option');
            option.value = city;
            option.textContent = city;
            citySelect.appendChild(option);
        });
    }
}

// Initialize city dropdowns
document.addEventListener('DOMContentLoaded', function() {
    const stateSelects = document.querySelectorAll('#profile_state, #filterState');
    stateSelects.forEach(select => {
        if (select) {
            select.addEventListener('change', updateCities);
        }
    });
});

// ==================== CASE TIMELINE ====================
function displayCaseTimeline(caseId) {
    const timeline = [
        { step: 'Applied', date: '2024-01-10', status: 'completed', icon: '📝' },
        { step: 'Agent Contacted', date: '2024-01-12', status: 'completed', icon: '👨‍💼' },
        { step: 'Hospital Visited', date: '2024-01-15', status: 'completed', icon: '🏥' },
        { step: 'Case Closed', date: '2024-01-20', status: 'pending', icon: '✅' }
    ];
    
    const container = document.getElementById('caseTimeline');
    if (!container) return;
    
    container.innerHTML = timeline.map(item => `
        <div class="timeline-item ${item.status}">
            <div class="timeline-icon">${item.icon}</div>
            <div class="timeline-content">
                <h4>${item.step}</h4>
                <p>${item.date}</p>
            </div>
        </div>
    `).join('');
}

// ==================== POST-HOSPITAL FEEDBACK ====================
function showHospitalFeedback() {
    const modal = createModal('Hospital Visit Feedback', `
        <div class="feedback-form">
            <div class="form-group">
                <label>Did you receive cashless treatment?</label>
                <select id="feedbackCashless">
                    <option value="">Select</option>
                    <option value="yes">Yes</option>
                    <option value="no">No</option>
                </select>
            </div>
            <div class="form-group">
                <label>Rate the hospital (1-5)</label>
                <input type="number" id="feedbackRating" min="1" max="5" value="5">
            </div>
            <div class="form-group">
                <label>Any issues? (Optional)</label>
                <textarea id="feedbackIssues" rows="3" placeholder="Describe any issues you faced"></textarea>
            </div>
            <button class="btn btn-primary btn-block" onclick="submitFeedback(); closeModal();">
                Submit Feedback
            </button>
        </div>
    `);
    showModal(modal);
}

function submitFeedback() {
    const cashless = document.getElementById('feedbackCashless')?.value;
    const rating = document.getElementById('feedbackRating')?.value;
    
    if (!cashless) {
        showToast('Please select cashless status', 'error');
        return;
    }
    
    showToast('Thank you for your feedback!', 'success');
}

// ==================== EXPORT FOR GLOBAL USE ====================
window.verifyMobile = verifyMobile;
window.verifyEmail = verifyEmail;
window.verifyAadhaar = verifyAadhaar;
window.logout = logout;
window.showHelp = showHelp;
window.showAgentSupport = showAgentSupport;
window.showVolunteerRequest = showVolunteerRequest;
window.callAgent = callAgent;
window.requestVolunteer = requestVolunteer;
window.confirmAgentCall = confirmAgentCall;
window.submitVolunteerRequest = submitVolunteerRequest;
window.closeModal = closeModal;
window.toggleSeniorMode = toggleSeniorMode;
window.searchHospitals = searchHospitals;
window.displayHospitals = displayHospitals;
window.selectHospital = selectHospital;
window.callHospital = callHospital;
window.saveProfile = saveProfile;
window.loadUserProfile = loadUserProfile;
window.updateCities = updateCities;
window.displayCaseTimeline = displayCaseTimeline;
window.showHospitalFeedback = showHospitalFeedback;
window.submitFeedback = submitFeedback;
window.openProfileSection = openProfileSection;
window.openHospitalFinderFromDashboard = openHospitalFinderFromDashboard;
window.openHospitalFinderFromHeader = openHospitalFinderFromHeader;
window.editFamilyMember = editFamilyMember;
window.removeFamilyMember = removeFamilyMember;

