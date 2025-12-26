// ========================================
// STATE & GLOBALS
// ========================================

let allVideos = [];
let allSubcategories = [];
let allComments = [];
let allFavorites = [];
let allKeywords = []; // NEW: Mots-clés principaux
let allUsers = []; // NEW: Tous les utilisateurs
let currentUser = null;
let currentFilters = {
    type: 'all',
    category: 'all',
    search: ''
};

// ========================================
// LOGIN SYSTEM
// ========================================

let authMode = 'login'; // 'login' ou 'signup'

// Basculer entre connexion et inscription
function switchAuthMode(mode) {
    authMode = mode;
    const btnLogin = document.getElementById('btn-login');
    const btnSignup = document.getElementById('btn-signup');
    const nameGroup = document.getElementById('name-group');
    const confirmPasswordGroup = document.getElementById('confirm-password-group');
    const btnSubmit = document.getElementById('btn-auth-submit');
    const authError = document.getElementById('auth-error');
    
    // Masquer les erreurs
    authError.style.display = 'none';
    
    if (mode === 'login') {
        btnLogin.classList.add('active');
        btnSignup.classList.remove('active');
        nameGroup.style.display = 'none';
        confirmPasswordGroup.style.display = 'none';
        btnSubmit.innerHTML = '<i class="fas fa-sign-in-alt"></i> Se connecter';
        document.getElementById('auth-name').removeAttribute('required');
        document.getElementById('auth-confirm-password').removeAttribute('required');
    } else {
        btnLogin.classList.remove('active');
        btnSignup.classList.add('active');
        nameGroup.style.display = 'block';
        confirmPasswordGroup.style.display = 'block';
        btnSubmit.innerHTML = '<i class="fas fa-user-plus"></i> S\'inscrire';
        document.getElementById('auth-name').setAttribute('required', 'required');
        document.getElementById('auth-confirm-password').setAttribute('required', 'required');
    }
}

// Gérer la soumission du formulaire
async function handleAuth(event) {
    event.preventDefault();
    
    if (authMode === 'login') {
        await handleLogin();
    } else {
        await handleSignup();
    }
}

// Fonction de connexion
async function handleLogin() {
    const username = document.getElementById('auth-username').value.trim().toLowerCase();
    const password = document.getElementById('auth-password').value;
    const errorElement = document.getElementById('auth-error');
    
    errorElement.style.display = 'none';
    
    if (!username || !password) {
        errorElement.textContent = 'Veuillez remplir tous les champs';
        errorElement.style.display = 'block';
        return;
    }
    
    try {
        // Charger tous les users si pas encore fait
        if (allUsers.length === 0) {
            try {
                const response = await fetch('tables/users?limit=100');
                const data = await response.json();
                allUsers = data.data || [];
                console.log('Users chargés depuis DB:', allUsers);
            } catch (error) {
                console.warn('Impossible de charger les users depuis DB', error);
                allUsers = [];
            }
        }
        
        // Trouver l'utilisateur par username (qui est l'ID)
        const user = allUsers.find(u => u.id === username);
        
        if (!user) {
            errorElement.textContent = 'Nom d\'utilisateur incorrect';
            errorElement.style.display = 'block';
            return;
        }
        
        // Vérifier le mot de passe
        if (user.password !== password) {
            errorElement.textContent = 'Mot de passe incorrect';
            errorElement.style.display = 'block';
            return;
        }
        
        // Connexion réussie
        currentUser = user;
        localStorage.setItem('videographie_current_user', JSON.stringify(currentUser));
        localStorage.setItem('videographie_session_active', 'true');
        
        console.log('Connexion réussie pour:', currentUser);
        
        // Masquer la page de login
        document.getElementById('page-login').style.display = 'none';
        
        // Afficher l'app
        document.getElementById('app-main').style.display = 'block';
        
        // Charger les données et afficher Mes Réflexions
        await loadData();
        updateInterfaceForUser();
        navigateTo('page-all-my-reflexions');
        updateStats();
        
    } catch (error) {
        console.error('Erreur lors de la connexion:', error);
        errorElement.textContent = 'Erreur de connexion';
        errorElement.style.display = 'block';
    }
}

// Fonction d'inscription
async function handleSignup() {
    const username = document.getElementById('auth-username').value.trim().toLowerCase();
    const name = document.getElementById('auth-name').value.trim();
    const password = document.getElementById('auth-password').value;
    const confirmPassword = document.getElementById('auth-confirm-password').value;
    const errorElement = document.getElementById('auth-error');
    
    errorElement.style.display = 'none';
    
    // Validations
    if (!username || !name || !password || !confirmPassword) {
        errorElement.textContent = 'Veuillez remplir tous les champs';
        errorElement.style.display = 'block';
        return;
    }
    
    if (username.length < 3) {
        errorElement.textContent = 'Le nom d\'utilisateur doit contenir au moins 3 caractères';
        errorElement.style.display = 'block';
        return;
    }
    
    if (password.length < 6) {
        errorElement.textContent = 'Le mot de passe doit contenir au moins 6 caractères';
        errorElement.style.display = 'block';
        return;
    }
    
    if (password !== confirmPassword) {
        errorElement.textContent = 'Les mots de passe ne correspondent pas';
        errorElement.style.display = 'block';
        return;
    }
    
    try {
        // Charger tous les users pour vérifier si le username existe déjà
        if (allUsers.length === 0) {
            try {
                const response = await fetch('tables/users?limit=100');
                const data = await response.json();
                allUsers = data.data || [];
            } catch (error) {
                console.warn('Impossible de charger les users depuis DB', error);
                allUsers = [];
            }
        }
        
        // Vérifier si l'utilisateur existe déjà
        if (allUsers.find(u => u.id === username)) {
            errorElement.textContent = 'Ce nom d\'utilisateur est déjà pris';
            errorElement.style.display = 'block';
            return;
        }
        
        // Créer le nouvel utilisateur
        const newUser = {
            id: username,
            name: name,
            avatar_icon: getRandomEmoji(),
            password: password
        };
        
        // Enregistrer en base de données
        try {
            const response = await fetch('tables/users', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newUser)
            });
            
            if (!response.ok) {
                throw new Error('Erreur lors de la création du compte');
            }
            
            console.log('Nouvel utilisateur créé:', newUser);
            allUsers.push(newUser);
            
        } catch (error) {
            console.error('Erreur DB:', error);
            errorElement.textContent = 'Erreur lors de la création du compte';
            errorElement.style.display = 'block';
            return;
        }
        
        // Connexion automatique après inscription
        currentUser = newUser;
        localStorage.setItem('videographie_current_user', JSON.stringify(currentUser));
        localStorage.setItem('videographie_session_active', 'true');
        
        console.log('Inscription et connexion réussies pour:', currentUser);
        
        // Masquer la page de login
        document.getElementById('page-login').style.display = 'none';
        
        // Afficher l'app
        document.getElementById('app-main').style.display = 'block';
        
        // Charger les données et afficher Mes Réflexions
        await loadData();
        updateInterfaceForUser();
        navigateTo('page-all-my-reflexions');
        updateStats();
        
    } catch (error) {
        console.error('Erreur lors de l\'inscription:', error);
        errorElement.textContent = 'Erreur lors de l\'inscription';
        errorElement.style.display = 'block';
    }
}

// Fonction pour obtenir un emoji aléatoire pour l'avatar
function getRandomEmoji() {
    const emojis = ['🌸', '🌌', '🎨', '🚀', '🌟', '🎭', '🎪', '🎯', '🎲', '🎸', '🎺', '🎻', '🎮', '🎧', '📚', '💎', '🌈', '🦋', '🦄', '🐉'];
    return emojis[Math.floor(Math.random() * emojis.length)];
}

async function quickLogin(userId) {
    console.log('🚀 Connexion rapide pour:', userId);
    
    try {
        // Charger tous les users si pas encore fait
        if (allUsers.length === 0) {
            try {
                const response = await fetch('tables/users?limit=100');
                const data = await response.json();
                allUsers = data.data || [];
                console.log('Users chargés depuis DB:', allUsers);
            } catch (error) {
                console.warn('Impossible de charger les users depuis DB, utilisation des données par défaut', error);
                allUsers = createDefaultUsers();
            }
        }
        
        // Trouver l'utilisateur
        let user = allUsers.find(u => u.id === userId);
        
        // Si l'utilisateur n'existe pas en DB, le créer localement
        if (!user) {
            console.log('User non trouvé en DB, création locale pour:', userId);
            user = createDefaultUsers().find(u => u.id === userId);
            
            if (!user) {
                alert('Utilisateur introuvable');
                return;
            }
            
            // Essayer de créer l'utilisateur en DB (sans bloquer si ça échoue)
            try {
                await fetch('tables/users', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(user)
                });
                console.log('Utilisateur créé en DB:', user);
            } catch (error) {
                console.warn('Impossible de créer user en DB, mode local:', error);
            }
        }
        
        console.log('User trouvé:', user);
        
        // Connexion réussie
        currentUser = user;
        localStorage.setItem('videographie_current_user', JSON.stringify(currentUser));
        localStorage.setItem('videographie_session_active', 'true');
        
        console.log('Connexion réussie pour:', currentUser);
        
        // Masquer la page de login
        document.getElementById('page-login').style.display = 'none';
        
        // Afficher l'app
        document.getElementById('app-main').style.display = 'block';
        
        // Charger les données et afficher Mes Réflexions
        await loadData();
        updateInterfaceForUser();
        navigateTo('page-all-my-reflexions');
        updateStats();
        
    } catch (error) {
        console.error('Erreur lors de la connexion:', error);
        alert('Erreur de connexion');
    }
}

async function handleLogin(event) {
    event.preventDefault();
    
    const userId = document.getElementById('login-username').value;
    const password = document.getElementById('login-password').value;
    const errorElement = document.getElementById('login-error');
    
    errorElement.style.display = 'none';
    
    if (!userId) {
        errorElement.textContent = 'Sélectionne un prénom';
        errorElement.style.display = 'block';
        return;
    }
    
    try {
        // Charger tous les users si pas encore fait
        if (allUsers.length === 0) {
            try {
                const response = await fetch('tables/users?limit=100');
                const data = await response.json();
                allUsers = data.data || [];
                console.log('Users chargés depuis DB:', allUsers);
            } catch (error) {
                console.warn('Impossible de charger les users depuis DB, utilisation des données par défaut', error);
                // Si la DB n'est pas accessible, créer les users par défaut
                allUsers = createDefaultUsers();
            }
        }
        
        // Trouver l'utilisateur
        let user = allUsers.find(u => u.id === userId);
        
        // Si l'utilisateur n'existe pas en DB, le créer localement
        if (!user) {
            console.log('User non trouvé en DB, création locale pour:', userId);
            user = createDefaultUsers().find(u => u.id === userId);
            
            if (!user) {
                errorElement.textContent = 'Utilisateur introuvable';
                errorElement.style.display = 'block';
                return;
            }
            
            // Essayer de créer l'utilisateur en DB (sans bloquer si ça échoue)
            try {
                await fetch('tables/users', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(user)
                });
                console.log('Utilisateur créé en DB:', user);
            } catch (error) {
                console.warn('Impossible de créer user en DB, mode local:', error);
            }
        }
        
        console.log('User trouvé:', user);
        
        // Vérifier le mot de passe
        const expectedPassword = user.password || getUserDefaultPassword(userId);
        
        console.log('Vérification mot de passe - Attendu:', expectedPassword, 'Reçu:', password);
        
        if (password !== expectedPassword) {
            errorElement.textContent = 'Mot de passe incorrect';
            errorElement.style.display = 'block';
            return;
        }
        
        // Connexion réussie
        currentUser = user;
        localStorage.setItem('videographie_current_user', JSON.stringify(currentUser));
        localStorage.setItem('videographie_session_active', 'true');
        
        console.log('Connexion réussie pour:', currentUser);
        
        // Masquer la page de login
        document.getElementById('page-login').style.display = 'none';
        
        // Afficher l'app
        document.getElementById('app-main').style.display = 'block';
        
        // Charger les données et afficher Mes Réflexions
        await loadData();
        updateInterfaceForUser();
        navigateTo('page-all-my-reflexions');
        updateStats();
        
    } catch (error) {
        console.error('Erreur lors de la connexion:', error);
        errorElement.textContent = 'Erreur de connexion';
        errorElement.style.display = 'block';
    }
}


function getUserDefaultPassword(userId) {
    // Mots de passe par défaut pour les users existants
    const defaults = {
        'melissa-2024': 'melissa123',
        'romain-2024': 'romain123'
    };
    return defaults[userId] || 'password';
}

function createDefaultUsers() {
    // Créer les 2 utilisateurs par défaut
    return [
        {
            id: 'melissa-2024',
            name: 'Mélissa',
            avatar_icon: '🌸',
            password: 'melissa123'
        },
        {
            id: 'romain-2024',
            name: 'Romain',
            avatar_icon: '🌌',
            password: 'romain123'
        }
    ];
}

function updateInterfaceForUser() {
    if (!currentUser) {
        console.error('updateInterfaceForUser: currentUser est null !');
        return;
    }
    
    console.log('Mise à jour interface pour:', currentUser.name);
    
    // Mettre à jour le header avec le NOM uniquement
    const headerUserName = document.getElementById('header-user-name');
    if (headerUserName) {
        headerUserName.textContent = currentUser.name;
        console.log('Header mis à jour:', currentUser.name);
    } else {
        console.error('Élément header-user-name introuvable !');
    }
}

function logout() {
    localStorage.removeItem('videographie_current_user');
    localStorage.removeItem('videographie_session_active');
    currentUser = null;
    
    // Masquer l'app
    document.getElementById('app-main').style.display = 'none';
    
    // Afficher la page de login
    const loginPage = document.getElementById('page-login');
    loginPage.style.display = 'flex';
    
    // Réinitialiser le formulaire d'authentification
    const authForm = document.getElementById('auth-form');
    if (authForm) {
        authForm.reset();
    }
    const authError = document.getElementById('auth-error');
    if (authError) {
        authError.style.display = 'none';
    }
    
    // Remettre le mode connexion par défaut
    switchAuthMode('login');
    
    // Fermer le menu de logout si ouvert
    const logoutMenu = document.getElementById('logout-menu');
    if (logoutMenu) {
        logoutMenu.classList.remove('active');
    }
}

function showLogoutMenu() {
    const menu = document.getElementById('logout-menu');
    menu.classList.toggle('active');
}

// Fermer le menu logout si on clique ailleurs
document.addEventListener('click', (e) => {
    const logoutMenu = document.getElementById('logout-menu');
    const appUser = document.querySelector('.app-user');
    
    if (logoutMenu && !logoutMenu.contains(e.target) && !appUser.contains(e.target)) {
        logoutMenu.classList.remove('active');
    }
});

function checkSavedSession() {
    const savedUser = localStorage.getItem('videographie_current_user');
    const sessionActive = localStorage.getItem('videographie_session_active');
    
    if (savedUser && sessionActive === 'true') {
        currentUser = JSON.parse(savedUser);
        console.log('Session restaurée pour:', currentUser.name);
        document.getElementById('page-login').style.display = 'none';
        document.getElementById('app-main').style.display = 'block';
        updateInterfaceForUser(); // IMPORTANT: Mettre à jour le nom
        return true;
    }
    return false;
}

// ========================================
// GESTION DES MOTS-CLÉS
// ========================================

let secondaryKeywords = [];

function addKeyword() {
    const input = document.getElementById('keywords-secondary-input');
    const keyword = input.value.trim();
    
    if (keyword && !secondaryKeywords.includes(keyword)) {
        secondaryKeywords.push(keyword);
        renderKeywords();
        input.value = '';
    }
}

function removeKeyword(keyword) {
    secondaryKeywords = secondaryKeywords.filter(k => k !== keyword);
    renderKeywords();
}

function renderKeywords() {
    const container = document.getElementById('keywords-list');
    if (!container) return;
    
    if (secondaryKeywords.length === 0) {
        container.innerHTML = '';
        return;
    }
    
    container.innerHTML = secondaryKeywords.map(keyword => `
        <span class="keyword-tag">
            ${keyword}
            <button onclick="removeKeyword('${keyword}')" type="button">
                <i class="fas fa-times"></i>
            </button>
        </span>
    `).join('');
}

// Permettre d'ajouter avec la touche Entrée
document.addEventListener('DOMContentLoaded', () => {
    const keywordInput = document.getElementById('keywords-secondary-input');
    if (keywordInput) {
        keywordInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                addKeyword();
            }
        });
    }
    
    // Event listener pour la barre de recherche
    const searchInput = document.getElementById('search-keywords-input');
    if (searchInput) {
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                addSearchKeyword();
            }
        });
    }
});

// ========================================
// INITIALISATION
// ========================================

document.addEventListener('DOMContentLoaded', async () => {
    // RESET pour debug - À ENLEVER APRÈS TEST
    // localStorage.clear();
    
    // Setup event listeners
    setupEventListeners();
    
    // Vérifier si session existe
    const hasSession = checkSavedSession();
    
    if (hasSession) {
        await loadData();
        navigateTo('page-all-my-reflexions');
        updateStats();
    } else {
        // Afficher la page de login
        document.getElementById('page-login').style.display = 'flex';
        document.getElementById('app-main').style.display = 'none';
    }
});

// ========================================
// CHARGEMENT DES DONNÉES
// ========================================

async function loadData() {
    try {
        // Charger les users
        try {
            const usersResponse = await fetch('tables/users?limit=100');
            const usersData = await usersResponse.json();
            allUsers = usersData.data || [];
        } catch (error) {
            console.warn('Erreur chargement users, utilisation des données par défaut:', error);
            allUsers = createDefaultUsers();
        }
        
        // Charger les vidéos
        try {
            const videosResponse = await fetch('tables/videos?limit=1000');
            const videosData = await videosResponse.json();
            allVideos = videosData.data || [];
        } catch (error) {
            console.warn('Erreur chargement videos:', error);
            allVideos = [];
        }

        // Charger les sous-catégories
        try {
            const subcategoriesResponse = await fetch('tables/subcategories?limit=1000');
            const subcategoriesData = await subcategoriesResponse.json();
            allSubcategories = subcategoriesData.data || [];
        } catch (error) {
            console.warn('Erreur chargement subcategories:', error);
            allSubcategories = [];
        }

        // Charger les commentaires
        try {
            const commentsResponse = await fetch('tables/comments?limit=1000');
            const commentsData = await commentsResponse.json();
            allComments = commentsData.data || [];
        } catch (error) {
            console.warn('Erreur chargement comments:', error);
            allComments = [];
        }

        // Charger les favoris
        try {
            const favoritesResponse = await fetch('tables/favorites?limit=1000');
            const favoritesData = await favoritesResponse.json();
            allFavorites = favoritesData.data || [];
        } catch (error) {
            console.warn('Erreur chargement favorites:', error);
            allFavorites = [];
        }

        // Charger les mots-clés principaux
        try {
            const keywordsResponse = await fetch('tables/keywords?limit=1000');
            const keywordsData = await keywordsResponse.json();
            allKeywords = keywordsData.data || [];
        } catch (error) {
            console.warn('Erreur chargement keywords, utilisation des données par défaut:', error);
            allKeywords = [
                { id: '1', label: 'Intelligence Artificielle', usage_count: 0 },
                { id: '2', label: 'Design', usage_count: 0 },
                { id: '3', label: 'Business', usage_count: 0 },
                { id: '4', label: 'Développement', usage_count: 0 },
                { id: '5', label: 'Marketing', usage_count: 0 },
                { id: '6', label: 'UX/UI', usage_count: 0 },
                { id: '7', label: 'Santé', usage_count: 0 },
                { id: '8', label: 'Tech', usage_count: 0 }
            ];
        }

        console.log('Données chargées:', { 
            users: allUsers.length,
            videos: allVideos.length, 
            subcategories: allSubcategories.length,
            comments: allComments.length,
            favorites: allFavorites.length,
            keywords: allKeywords.length
        });
    } catch (error) {
        console.error('Erreur lors du chargement des données:', error);
    }
}

// ========================================
// GESTION DES PAGES
// ========================================

function navigateTo(pageId) {
    // Masquer toutes les pages
    document.querySelectorAll('.app-page').forEach(page => {
        page.classList.remove('active');
    });

    // Afficher la page demandée
    const targetPage = document.getElementById(pageId);
    if (targetPage) {
        targetPage.classList.add('active');
    }

    // Mettre à jour la bottom nav
    document.querySelectorAll('.bottom-nav-item').forEach(item => {
        item.classList.remove('active');
        if (item.dataset.page === pageId) {
            item.classList.add('active');
        }
    });

    // Charger les données selon la page
    if (pageId === 'page-feed') {
        renderFeedPage();
    } else if (pageId === 'page-all-my-reflexions') {
        renderAllMyReflexions();
    } else if (pageId === 'page-organize') {
        renderSubcategories();
        updateOrganizeStats();
    }
}

function showPage(pageId) {
    navigateTo(pageId);
}

// ========================================
// EVENT LISTENERS
// ========================================

function setupEventListeners() {
    console.log('🔧 === SETUP EVENT LISTENERS ===');
    
    // Auth form (connexion/inscription)
    const authForm = document.getElementById('auth-form');
    console.log('Auth form trouvé:', !!authForm);
    if (authForm) {
        authForm.addEventListener('submit', handleAuth);
    }

    // Transcription form
    const transcriptionForm = document.getElementById('transcription-form');
    console.log('Transcription form trouvé:', !!transcriptionForm);
    if (transcriptionForm) {
        transcriptionForm.addEventListener('submit', handleTranscriptionSubmit);
    }

    // Navigation
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            showPage(btn.dataset.page);
        });
    });

    // Recherche - Mes réflexions
    const searchToggle = document.getElementById('search-toggle');
    const searchBar = document.getElementById('search-bar');
    const searchInput = document.getElementById('search-input');

    if (searchToggle) {
        searchToggle.addEventListener('click', () => {
            searchBar.classList.toggle('hidden');
            if (!searchBar.classList.contains('hidden')) {
                searchInput.focus();
            }
        });
    }

    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            currentFilters.search = e.target.value.toLowerCase();
            renderVideos();
        });
    }

    // Recherche - Ses réflexions
    const searchToggleShared = document.getElementById('search-toggle-shared');
    const searchBarShared = document.getElementById('search-bar-shared');
    const searchInputShared = document.getElementById('search-input-shared');

    if (searchToggleShared) {
        searchToggleShared.addEventListener('click', () => {
            searchBarShared.classList.toggle('hidden');
            if (!searchBarShared.classList.contains('hidden')) {
                searchInputShared.focus();
            }
        });
    }

    if (searchInputShared) {
        searchInputShared.addEventListener('input', (e) => {
            sharedFilters.search = e.target.value.toLowerCase();
            renderSharedVideos();
        });
    }

    // Filtres de type - Mes réflexions
    document.querySelectorAll('[data-filter-type]').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('[data-filter-type]').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilters.type = btn.dataset.filterType;
            renderVideos();
        });
    });

    // Filtres de catégorie - Mes réflexions
    document.querySelectorAll('[data-filter-category]').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('[data-filter-category]').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilters.category = btn.dataset.filterCategory;
            renderVideos();
        });
    });

    // Filtres de type - Ses réflexions
    document.querySelectorAll('[data-filter-type-shared]').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('[data-filter-type-shared]').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            sharedFilters.type = btn.dataset.filterTypeShared;
            renderSharedVideos();
        });
    });

    // Filtres de catégorie - Ses réflexions
    document.querySelectorAll('[data-filter-category-shared]').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('[data-filter-category-shared]').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            sharedFilters.category = btn.dataset.filterCategoryShared;
            renderSharedVideos();
        });
    });

    // Sélection du type de contenu
    document.querySelectorAll('.type-card-mini').forEach(card => {
        card.addEventListener('click', () => {
            const type = card.dataset.type;
            showAddForm(type);
        });
    });

    // NOTE : Le listener du formulaire est maintenant attaché dans showAddForm()
    // car le formulaire est dans une page cachée au chargement

    // Changement de catégorie
    const categorySelect = document.getElementById('video-category');
    if (categorySelect) {
        categorySelect.addEventListener('change', () => {
            loadSubcategoriesForCategory(categorySelect.value);
        });
    }

    // Formulaire d'ajout de sous-catégorie
    const addSubcategoryForm = document.getElementById('add-subcategory-form');
    if (addSubcategoryForm) {
        addSubcategoryForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            await handleAddSubcategory();
        });
    }

    // Export
    const exportBtn = document.getElementById('export-btn');
    if (exportBtn) {
        exportBtn.addEventListener('click', exportData);
    }

    // Mots-clés secondaires - touche Enter
    const keywordsInput = document.getElementById('keywords-secondary-input');
    if (keywordsInput) {
        keywordsInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                addKeyword();
            }
        });
    }
}

// ========================================
// AFFICHAGE DES VIDÉOS - MES RÉFLEXIONS
// ========================================

function renderVideos() {
    if (!currentUser) return;
    
    const container = document.getElementById('videos-list');
    const emptyState = document.getElementById('empty-state');

    // Filtrer MES vidéos
    const myVideos = allVideos.filter(v => v.user_id === currentUser.id);
    
    const filteredVideos = myVideos.filter(video => {
        const matchType = currentFilters.type === 'all' || video.type === currentFilters.type;
        const matchCategory = currentFilters.category === 'all' || video.category === currentFilters.category;
        const matchSearch = !currentFilters.search || 
            video.title.toLowerCase().includes(currentFilters.search) ||
            (video.subcategory && video.subcategory.toLowerCase().includes(currentFilters.search));
        
        return matchType && matchCategory && matchSearch;
    });

    document.getElementById('total-count').textContent = myVideos.length;
    document.getElementById('filtered-count').textContent = filteredVideos.length;

    if (filteredVideos.length === 0) {
        container.innerHTML = '';
        emptyState.classList.remove('hidden');
    } else {
        emptyState.classList.add('hidden');
        container.innerHTML = filteredVideos.map(video => createVideoCard(video, false)).join('');
    }
}

// ========================================
// AFFICHAGE DES VIDÉOS - SES RÉFLEXIONS
// ========================================

function renderSharedVideos() {
    if (!otherUser) return;
    
    const container = document.getElementById('videos-list-shared');
    const emptyState = document.getElementById('empty-state-shared');

    // Filtrer SES vidéos
    const theirVideos = allVideos.filter(v => v.user_id === otherUser.id);
    
    const filteredVideos = theirVideos.filter(video => {
        const matchType = sharedFilters.type === 'all' || video.type === sharedFilters.type;
        const matchCategory = sharedFilters.category === 'all' || video.category === sharedFilters.category;
        const matchSearch = !sharedFilters.search || 
            video.title.toLowerCase().includes(sharedFilters.search) ||
            (video.subcategory && video.subcategory.toLowerCase().includes(sharedFilters.search));
        
        return matchType && matchCategory && matchSearch;
    });

    document.getElementById('shared-count').textContent = filteredVideos.length;

    if (filteredVideos.length === 0) {
        container.innerHTML = '';
        emptyState.classList.remove('hidden');
    } else {
        emptyState.classList.add('hidden');
        container.innerHTML = filteredVideos.map(video => createVideoCard(video, true)).join('');
    }
}

function createVideoCard(video, isShared = false) {
    const typeIcons = {
        video: 'fa-video',
        presentation: 'fa-presentation',
        debat: 'fa-comments',
        musique: 'fa-music'
    };

    const categoryLabels = {
        reflexion: 'Réflexion',
        projet: 'Projet',
        idee: 'Idée'
    };

    const typeLabels = {
        video: 'Vidéo',
        presentation: 'Présentation',
        debat: 'Débat',
        musique: 'Musique'
    };

    // Compter les commentaires
    const commentsCount = allComments.filter(c => c.video_id === video.id).length;
    
    // Vérifier si c'est un favori
    const isFavorite = allFavorites.some(f => f.video_id === video.id && f.user_id === currentUser.id);

    const authorBadge = isShared ? `<span class="badge badge-author">${video.user_name || otherUser.name}</span>` : '';

    return `
        <div class="video-card" data-video-id="${video.id}">
            <div class="video-thumbnail" onclick="openVideoModal('${video.id}', ${isShared})">
                <img src="${video.thumbnail_url}" alt="${video.title}">
                <div class="play-overlay">
                    <i class="fas fa-play"></i>
                </div>
            </div>
            <div class="video-info">
                <h3 class="video-title" onclick="openVideoModal('${video.id}', ${isShared})">${video.title}</h3>
                <div class="video-meta">
                    <span class="badge badge-type">
                        <i class="fas ${typeIcons[video.type]}"></i>
                        ${typeLabels[video.type]}
                    </span>
                    <span class="badge badge-category">${categoryLabels[video.category]}</span>
                    ${video.subcategory ? `<span class="badge badge-subcategory">${video.subcategory}</span>` : ''}
                    ${authorBadge}
                </div>
                <div class="video-actions">
                    <a href="${video.video_url}" target="_blank" class="action-btn action-btn-small">
                        <i class="fas fa-external-link-alt"></i> Ouvrir
                    </a>
                    ${isShared ? `
                        <button onclick="toggleFavorite('${video.id}')" class="action-btn action-btn-small ${isFavorite ? 'favorited' : ''}">
                            <i class="fas fa-heart"></i> ${isFavorite ? 'Favori' : 'Aimer'}
                        </button>
                    ` : `
                        <button onclick="deleteVideo('${video.id}')" class="action-btn action-btn-small delete-btn">
                            <i class="fas fa-trash"></i> Supprimer
                        </button>
                    `}
                    ${isShared && commentsCount > 0 ? `
                        <span class="comments-badge">${commentsCount} <i class="fas fa-comment"></i></span>
                    ` : ''}
                </div>
            </div>
        </div>
    `;
}

// ========================================
// MODAL VIDÉO AVEC COMMENTAIRES
// ========================================

function openVideoModal(videoId, isShared = false) {
    const video = allVideos.find(v => v.id === videoId);
    if (!video) return;

    const modal = document.getElementById('video-modal');
    const modalBody = document.getElementById('video-modal-body');

    // Extraire l'ID Google Drive et créer l'URL embed
    const embedUrl = getDriveEmbedUrl(video.video_url);

    const categoryLabels = {
        reflexion: 'Réflexion',
        projet: 'Projet',
        idee: 'Idée'
    };

    const typeLabels = {
        video: 'Vidéo',
        presentation: 'Présentation',
        debat: 'Débat',
        musique: 'Musique'
    };

    // Récupérer les commentaires
    const videoComments = allComments.filter(c => c.video_id === videoId);

    // Vérifier si c'est un favori
    const isFavorite = allFavorites.some(f => f.video_id === videoId && f.user_id === currentUser.id);

    modalBody.innerHTML = `
        <h2>${video.title}</h2>
        <div class="modal-meta">
            <span class="badge badge-type">${typeLabels[video.type]}</span>
            <span class="badge badge-category">${categoryLabels[video.category]}</span>
            ${video.subcategory ? `<span class="badge badge-subcategory">${video.subcategory}</span>` : ''}
            ${isShared ? `<span class="badge badge-author">${video.user_name || otherUser.name}</span>` : ''}
        </div>
        ${embedUrl ? `
            <div class="video-embed">
                <iframe src="${embedUrl}" frameborder="0" allowfullscreen></iframe>
            </div>
        ` : ''}
        <div class="modal-actions">
            <a href="${video.video_url}" target="_blank" class="btn-primary">
                <i class="fas fa-external-link-alt"></i> Ouvrir dans Google Drive
            </a>
            ${isShared ? `
                <button onclick="toggleFavorite('${videoId}')" class="btn-secondary ${isFavorite ? 'favorited' : ''}">
                    <i class="fas fa-heart"></i> ${isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
                </button>
            ` : ''}
        </div>
        ${isShared ? `
            <div class="comments-section">
                <h3><i class="fas fa-comments"></i> Commentaires (${videoComments.length})</h3>
                <div class="comments-list">
                    ${videoComments.map(comment => `
                        <div class="comment-item">
                            <div class="comment-header">
                                <strong>${comment.user_name}</strong>
                                <span class="comment-date">${formatDate(comment.created_at)}</span>
                            </div>
                            <p class="comment-text">${comment.comment_text}</p>
                            ${comment.user_id === currentUser.id ? `
                                <button onclick="deleteComment('${comment.id}')" class="delete-comment-btn">
                                    <i class="fas fa-trash"></i>
                                </button>
                            ` : ''}
                        </div>
                    `).join('')}
                </div>
                <form class="comment-form" onsubmit="handleAddComment(event, '${videoId}')">
                    <textarea placeholder="Ajoute ton commentaire..." required></textarea>
                    <button type="submit" class="btn-primary">
                        <i class="fas fa-paper-plane"></i> Envoyer
                    </button>
                </form>
            </div>
        ` : ''}
    `;

    modal.classList.add('active');
}

function closeVideoModal() {
    const modal = document.getElementById('video-modal');
    modal.classList.remove('active');
}

function formatDate(timestamp) {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now - date;
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    if (days === 0) return 'Aujourd\'hui';
    if (days === 1) return 'Hier';
    if (days < 7) return `Il y a ${days} jours`;
    return date.toLocaleDateString('fr-FR');
}

// Le reste continue...

// ========================================
// COMMENTAIRES
// ========================================

async function handleAddComment(event, videoId) {
    event.preventDefault();
    const form = event.target;
    const textarea = form.querySelector('textarea');
    const commentText = textarea.value.trim();
    
    if (!commentText) return;

    const commentData = {
        video_id: videoId,
        user_id: currentUser.id,
        user_name: currentUser.name,
        comment_text: commentText
    };

    try {
        const response = await fetch('tables/comments', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(commentData)
        });

        if (response.ok) {
            const newComment = await response.json();
            allComments.push(newComment);
            showNotification('Commentaire ajouté !', 'success');
            // Recharger la modal
            openVideoModal(videoId, true);
        }
    } catch (error) {
        console.error('Erreur:', error);
        showNotification('Erreur lors de l\'ajout du commentaire', 'error');
    }
}

async function deleteComment(commentId) {
    if (!confirm('Supprimer ce commentaire ?')) return;

    try {
        const response = await fetch(`tables/comments/${commentId}`, {
            method: 'DELETE'
        });

        if (response.ok || response.status === 204) {
            allComments = allComments.filter(c => c.id !== commentId);
            showNotification('Commentaire supprimé', 'success');
            // Recharger la liste
            const modal = document.querySelector('.modal.active');
            if (modal) {
                const videoId = allComments[0]?.video_id; // Trouver la vidéo
                if (videoId) openVideoModal(videoId, true);
            }
        }
    } catch (error) {
        console.error('Erreur:', error);
    }
}

// ========================================
// FAVORIS
// ========================================

async function toggleFavorite(videoId) {
    const existing = allFavorites.find(f => f.video_id === videoId && f.user_id === currentUser.id);

    if (existing) {
        // Retirer des favoris
        try {
            const response = await fetch(`tables/favorites/${existing.id}`, {
                method: 'DELETE'
            });

            if (response.ok || response.status === 204) {
                allFavorites = allFavorites.filter(f => f.id !== existing.id);
                showNotification('Retiré des favoris', 'success');
                renderSharedVideos();
                // Recharger modal si ouverte
                const modal = document.querySelector('.modal.active');
                if (modal) openVideoModal(videoId, true);
            }
        } catch (error) {
            console.error('Erreur:', error);
        }
    } else {
        // Ajouter aux favoris
        const favoriteData = {
            video_id: videoId,
            user_id: currentUser.id
        };

        try {
            const response = await fetch('tables/favorites', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(favoriteData)
            });

            if (response.ok) {
                const newFavorite = await response.json();
                allFavorites.push(newFavorite);
                showNotification('Ajouté aux favoris ❤️', 'success');
                renderSharedVideos();
                // Recharger modal si ouverte
                const modal = document.querySelector('.modal.active');
                if (modal) openVideoModal(videoId, true);
            }
        } catch (error) {
            console.error('Erreur:', error);
        }
    }
}

// ========================================
// AJOUT DE VIDÉO
// ========================================

function showAddForm(type) {
    const typeLabels = {
        video: 'une vidéo',
        presentation: 'une présentation',
        debat: 'un débat',
        musique: 'une musique'
    };

    document.getElementById('form-title').innerHTML = `
        <i class="fas fa-plus"></i> Archiver ${typeLabels[type]}
    `;
    
    // IMPORTANT : Reset AVANT de définir le type
    document.getElementById('add-video-form').reset();
    
    // Définir le type APRÈS le reset
    document.getElementById('video-type').value = type;
    
    // Réinitialiser les mots-clés secondaires
    secondaryKeywords = [];
    renderKeywords();
    
    // Charger les mots-clés dynamiquement
    loadKeywordsSuggestions();
    
    // CRUCIAL : Attacher le listener ICI car le formulaire est maintenant visible
    const addVideoForm = document.getElementById('add-video-form');
    if (addVideoForm) {
        // Supprimer les anciens listeners pour éviter les doublons
        addVideoForm.replaceWith(addVideoForm.cloneNode(true));
        
        // Récupérer la nouvelle référence
        const newForm = document.getElementById('add-video-form');
        
        // Empêcher la soumission du formulaire par la touche Entrée dans les inputs
        newForm.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && e.target.tagName === 'INPUT') {
                // Sauf si c'est le champ des keywords secondaires (géré ailleurs)
                if (e.target.id !== 'keywords-secondary-input') {
                    e.preventDefault();
                    console.log('⚠️ Soumission par Entrée bloquée pour:', e.target.id);
                }
            }
        });
        
        newForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            console.log('📝 FORMULAIRE SOUMIS');
            await handleAddVideo();
        });
        
        console.log('✅ Listener attaché au formulaire');
    }
    
    navigateTo('page-form');
}

function loadKeywordsSuggestions() {
    const datalist = document.getElementById('keywords-suggestions');
    if (!datalist) return;
    
    datalist.innerHTML = '';
    allKeywords.forEach(kw => {
        const option = document.createElement('option');
        option.value = kw.label;
        datalist.appendChild(option);
    });
}

function loadSubcategoriesForCategory(category) {
    const subcategorySelect = document.getElementById('video-subcategory');
    subcategorySelect.innerHTML = '<option value="">Aucune</option>';

    if (category) {
        const filtered = allSubcategories.filter(sub => sub.parent_category === category);
        filtered.forEach(sub => {
            const option = document.createElement('option');
            option.value = sub.name;
            option.textContent = sub.name;
            subcategorySelect.appendChild(option);
        });
    }
}

function extractDriveFileId(url) {
    if (!url) return null;
    
    // Formats Google Drive acceptés:
    // https://drive.google.com/file/d/FILE_ID/view
    // https://drive.google.com/file/d/FILE_ID/edit
    // https://drive.google.com/open?id=FILE_ID
    // https://drive.google.com/uc?id=FILE_ID
    
    const patterns = [
        /\/file\/d\/([a-zA-Z0-9_-]+)/,           // /file/d/FILE_ID
        /[?&]id=([a-zA-Z0-9_-]+)/,               // ?id=FILE_ID ou &id=FILE_ID
        /\/open\?id=([a-zA-Z0-9_-]+)/,          // /open?id=FILE_ID
    ];

    for (const pattern of patterns) {
        const match = url.match(pattern);
        if (match && match[1]) {
            console.log('Drive File ID extrait:', match[1], 'depuis', url);
            return match[1];
        }
    }
    
    console.error('Impossible d\'extraire le File ID Google Drive de:', url);
    return null;
}

function getDriveEmbedUrl(url) {
    const fileId = extractDriveFileId(url);
    if (fileId) {
        const embedUrl = `https://drive.google.com/file/d/${fileId}/preview`;
        console.log('Drive embed URL généré:', embedUrl);
        return embedUrl;
    }
    console.error('Impossible de générer l\'URL embed pour:', url);
    return null;
}

async function handleAddVideo() {
    console.log('🚀 === DÉBUT AJOUT VIDÉO ===');
    
    const videoUrl = document.getElementById('video-url').value;
    const title = document.getElementById('video-title').value;
    const description = document.getElementById('video-description').value;
    const keywordMain = document.getElementById('keyword-main').value;
    const type = document.getElementById('video-type').value;
    const transcription = document.getElementById('video-transcription').value.trim();
    const password = document.getElementById('video-password').value.trim();

    console.log('📝 Valeurs du formulaire:');
    console.log('  - URL Google Drive:', videoUrl);
    console.log('  - Titre:', title);
    console.log('  - Description:', description);
    console.log('  - Mot-clé principal:', keywordMain);
    console.log('  - Type:', type);
    console.log('  - Mots-clés secondaires:', secondaryKeywords);
    console.log('  - Transcription:', transcription ? 'Présente (' + transcription.length + ' caractères)' : 'Absente');
    console.log('  - Mot de passe:', password ? 'Présent (🔒 Protégé)' : 'Absent (🔓 Public)');

    // Validation
    if (!videoUrl || !title || !description || !keywordMain || !type) {
        console.error('❌ VALIDATION ÉCHOUÉE - Champs manquants:');
        if (!videoUrl) console.error('  - URL Google Drive manquante');
        if (!title) console.error('  - Titre manquant');
        if (!description) console.error('  - Description manquante');
        if (!keywordMain) console.error('  - Mot-clé principal manquant');
        if (!type) console.error('  - Type manquant');
        
        showNotification('Tous les champs obligatoires doivent être remplis', 'error');
        return;
    }
    
    console.log('✅ Validation OK');

    const videoData = {
        user_id: currentUser.id,
        user_name: currentUser.name,
        video_url: videoUrl,
        title: title,
        description: description,
        type: type,
        keyword_main: keywordMain,
        keywords_secondary: secondaryKeywords,
        is_showcase: false,
        showcase_date: null,
        transcription: transcription || null,
        transcription_date: transcription ? new Date().toISOString() : null,
        password: password || null
    };

    console.log('📦 Données à envoyer:', videoData);

    try {
        console.log('🌐 Envoi de la requête POST...');
        
        const response = await fetch('tables/videos', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(videoData)
        });

        console.log('📡 Réponse reçue - Status:', response.status);

        if (response.ok) {
            const newVideo = await response.json();
            console.log('✅ Vidéo créée avec succès:', newVideo);
            allVideos.push(newVideo);
            showNotification('Réflexion archivée avec succès !', 'success');
            
            // Reset
            secondaryKeywords = [];
            renderKeywords();
            document.getElementById('add-video-form').reset();
            
            console.log('🔄 Redirection vers Mes Réflexions');
            
            // Toujours rediriger vers Mes Réflexions
            navigateTo('page-all-my-reflexions');
        } else {
            const errorText = await response.text();
            console.error('❌ Erreur serveur:', errorText);
            showNotification('Erreur lors de l\'archivage', 'error');
        }
    } catch (error) {
        console.error('❌ Erreur lors de l\'ajout:', error);
        showNotification('Erreur lors de l\'archivage', 'error');
    }
}

// ========================================
// SUPPRESSION DE VIDÉO
// ========================================

async function deleteVideo(videoId) {
    if (!confirm('Supprimer cette réflexion de ton archive ?')) {
        return;
    }

    try {
        const response = await fetch(`tables/videos/${videoId}`, {
            method: 'DELETE'
        });

        if (response.ok || response.status === 204) {
            allVideos = allVideos.filter(v => v.id !== videoId);
            renderVideos();
            showNotification('Réflexion supprimée', 'success');
        } else {
            showNotification('Erreur lors de la suppression', 'error');
        }
    } catch (error) {
        console.error('Erreur:', error);
        showNotification('Erreur lors de la suppression', 'error');
    }
}

// ========================================
// GESTION DES SOUS-CATÉGORIES
// ========================================

function renderSubcategories() {
    const container = document.getElementById('subcategories-container');

    if (allSubcategories.length === 0) {
        container.innerHTML = '<p class="empty-message">Aucun thème créé</p>';
        return;
    }

    const categoryLabels = {
        reflexion: 'Réflexion',
        projet: 'Projet',
        idee: 'Idée'
    };

    const grouped = {};
    allSubcategories.forEach(sub => {
        if (!grouped[sub.parent_category]) {
            grouped[sub.parent_category] = [];
        }
        grouped[sub.parent_category].push(sub);
    });

    let html = '';
    for (const [category, subs] of Object.entries(grouped)) {
        html += `
            <div class="subcategory-group">
                <h4>${categoryLabels[category]}</h4>
                <div class="subcategory-items">
                    ${subs.map(sub => `
                        <div class="subcategory-item">
                            <span>${sub.name}</span>
                            <button onclick="deleteSubcategory('${sub.id}')" class="delete-btn-small">
                                <i class="fas fa-times"></i>
                            </button>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }

    container.innerHTML = html;
}

async function handleAddSubcategory() {
    const name = document.getElementById('subcategory-name').value;
    const parent = document.getElementById('subcategory-parent').value;

    const subcategoryData = {
        name: name,
        parent_category: parent
    };

    try {
        const response = await fetch('tables/subcategories', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(subcategoryData)
        });

        if (response.ok) {
            const newSubcategory = await response.json();
            allSubcategories.push(newSubcategory);
            renderSubcategories();
            updateSettingsStats();
            document.getElementById('add-subcategory-form').reset();
            showNotification('Thème créé avec succès !', 'success');
        } else {
            showNotification('Erreur lors de la création du thème', 'error');
        }
    } catch (error) {
        console.error('Erreur:', error);
        showNotification('Erreur lors de la création du thème', 'error');
    }
}

async function deleteSubcategory(subcategoryId) {
    if (!confirm('Supprimer ce thème de réflexion ?')) {
        return;
    }

    try {
        const response = await fetch(`tables/subcategories/${subcategoryId}`, {
            method: 'DELETE'
        });

        if (response.ok || response.status === 204) {
            allSubcategories = allSubcategories.filter(s => s.id !== subcategoryId);
            renderSubcategories();
            updateSettingsStats();
            showNotification('Thème supprimé', 'success');
        } else {
            showNotification('Erreur lors de la suppression', 'error');
        }
    } catch (error) {
        console.error('Erreur:', error);
        showNotification('Erreur lors de la suppression', 'error');
    }
}

// Fonctions feed supprimées (page Actualités retirée)

// Carte pour le fil partagé - VERSION SIMPLIFIÉE

// PAGE: MES RÉFLEXIONS (avec filtres showcase/privé)
// RECHERCHE PAR MOTS-CLÉS MULTIPLES
let searchKeywords = [];

function addSearchKeyword() {
    const input = document.getElementById('search-keywords-input');
    const keyword = input.value.trim();
    
    if (keyword && !searchKeywords.includes(keyword)) {
        searchKeywords.push(keyword);
        renderSearchKeywords();
        renderAllMyReflexions();
    }
    
    input.value = '';
}

function removeSearchKeyword(keyword) {
    searchKeywords = searchKeywords.filter(k => k !== keyword);
    renderSearchKeywords();
    renderAllMyReflexions();
}

function renderSearchKeywords() {
    const container = document.getElementById('search-keywords-list');
    if (!container) return;
    
    container.innerHTML = searchKeywords.map(keyword => `
        <div class="search-keyword-chip">
            <span>${keyword}</span>
            <button onclick="removeSearchKeyword('${keyword}')">
                <i class="fas fa-times"></i>
            </button>
        </div>
    `).join('');
}

function renderAllMyReflexions() {
    if (!currentUser) return;
    
    const container = document.getElementById('all-reflexions-grid');
    const emptyState = document.getElementById('empty-all-reflexions');
    
    // Toutes mes vidéos
    let myVideos = allVideos.filter(v => v.user_id === currentUser.id);
    
    // Filtrage par mots-clés si des mots-clés sont sélectionnés
    if (searchKeywords.length > 0) {
        myVideos = myVideos.filter(video => {
            // Vérifier si au moins un des mots-clés recherchés correspond
            return searchKeywords.some(searchKeyword => {
                const searchLower = searchKeyword.toLowerCase();
                
                // Chercher dans le mot-clé principal
                const mainMatch = video.keyword_main && 
                    video.keyword_main.toLowerCase().includes(searchLower);
                
                // Chercher dans les mots-clés secondaires
                const secondaryMatch = video.keywords_secondary && 
                    video.keywords_secondary.some(k => k.toLowerCase().includes(searchLower));
                
                return mainMatch || secondaryMatch;
            });
        });
    }
    
    if (myVideos.length === 0) {
        container.innerHTML = '';
        emptyState.classList.remove('hidden');
    } else {
        emptyState.classList.add('hidden');
        container.innerHTML = myVideos.map(video => createShowcaseCard(video, true)).join('');
    }
    
    // Filtres supprimés (simplification du processus)
}

// Carte showcase - VERSION SIMPLIFIÉE
function createShowcaseCard(video, isMyVideo) {
    const typeIcons = {
        video: 'fa-video',
        presentation: 'fa-file-powerpoint',
        debat: 'fa-comments',
        musique: 'fa-music'
    };

    const typeLabels = {
        video: 'Vidéo',
        presentation: 'Présentation',
        debat: 'Débat',
        musique: 'Musique'
    };
    
    const commentsCount = allComments.filter(c => c.video_id === video.id).length;
    const isFavorite = allFavorites.some(f => f.video_id === video.id && f.user_id === currentUser.id);
    
    // Vérifier si le contenu est protégé par mot de passe
    const isProtected = video.password && video.password.trim() !== '';
    
    // Vérifier si déjà déverrouillé (stocké localement)
    const unlockedVideos = JSON.parse(localStorage.getItem('unlocked_videos') || '[]');
    const isUnlocked = unlockedVideos.includes(video.id);
    
    // Si protégé et non déverrouillé, afficher version verrouillée
    if (isProtected && !isUnlocked && !isMyVideo) {
        return `
            <div class="video-card-simple video-locked">
                <div class="video-header-simple">
                    <span class="badge badge-type">
                        <i class="fas ${typeIcons[video.type]}"></i>
                        ${typeLabels[video.type]}
                    </span>
                    <span class="badge badge-locked">
                        <i class="fas fa-lock"></i> Protégé
                    </span>
                </div>
                
                <div class="video-body-simple">
                    <h3 class="video-title-simple">${video.title}</h3>
                    <p class="locked-message">
                        <i class="fas fa-lock"></i> Ce contenu est protégé par un mot de passe
                    </p>
                    
                    <div class="unlock-form">
                        <input type="password" id="unlock-${video.id}" placeholder="Entrer le mot de passe" class="unlock-input">
                        <button onclick="unlockVideo('${video.id}')" class="btn-primary">
                            <i class="fas fa-unlock"></i> Déverrouiller
                        </button>
                    </div>
                </div>
            </div>
        `;
    }
    
    // Sinon, afficher version complète
    const embedUrl = getDriveEmbedUrl(video.video_url);

    return `
        <div class="video-card-simple">
            <div class="video-header-simple">
                <span class="badge badge-type">
                    <i class="fas ${typeIcons[video.type]}"></i>
                    ${typeLabels[video.type]}
                </span>
                ${isProtected ? '<span class="badge badge-unlocked"><i class="fas fa-unlock"></i> Déverrouillé</span>' : ''}
            </div>
            
            ${embedUrl ? `
                <div class="drive-preview">
                    <iframe src="${embedUrl}" frameborder="0" allow="autoplay"></iframe>
                </div>
            ` : ''}
            
            <div class="video-body-simple">
                <h3 class="video-title-simple">${video.title}</h3>
                <p class="video-description-simple">${video.description || 'Aucune description'}</p>
                
                <div class="video-meta-simple">
                    ${video.keyword_main ? `<span class="badge badge-keyword-main"><i class="fas fa-tag"></i> ${video.keyword_main}</span>` : ''}
                    ${(video.keywords_secondary || []).map(k => `<span class="keyword-badge">${k}</span>`).join('')}
                </div>
                
                ${video.transcription ? `
                    <div class="transcription-preview">
                        <h4><i class="fas fa-file-alt"></i> Transcription</h4>
                        <p>${video.transcription.substring(0, 200)}${video.transcription.length > 200 ? '...' : ''}</p>
                    </div>
                ` : ''}
                
                <div class="video-actions-simple">
                    ${isMyVideo ? `
                        <button onclick="deleteVideo('${video.id}')" class="action-btn delete-btn">
                            <i class="fas fa-trash"></i> Supprimer
                        </button>
                        <button onclick="showTranscriptionInfo('${video.id}')" class="action-btn">
                            <i class="fas fa-microphone-alt"></i> ${video.transcription ? 'Modifier transcription' : 'Ajouter transcription'}
                        </button>
                    ` : `
                        <button onclick="toggleFavorite('${video.id}')" class="action-btn ${isFavorite ? 'favorited' : ''}">
                            <i class="fas fa-heart"></i> ${isFavorite ? 'Aimé' : 'Aimer'}
                        </button>
                    `}
                    ${commentsCount > 0 ? `
                        <span class="comments-badge">${commentsCount} <i class="fas fa-comment"></i></span>
                    ` : ''}
                </div>
            </div>
        </div>
    `;
}

// ========================================
// TRANSCRIPTION GEMINI
// ========================================

let currentTranscriptionVideoId = null;

function showTranscriptionInfo(videoId) {
    console.log('🟢 showTranscriptionInfo appelé avec videoId:', videoId);
    const video = allVideos.find(v => v.id === videoId);
    if (!video) {
        console.error('❌ Vidéo non trouvée pour ID:', videoId);
        return;
    }
    
    currentTranscriptionVideoId = videoId;
    console.log('✅ currentTranscriptionVideoId défini:', currentTranscriptionVideoId);
    
    // Ouvrir la modal
    const modal = document.getElementById('transcription-modal');
    const titleElement = document.getElementById('transcription-modal-title');
    const textArea = document.getElementById('transcription-text');
    
    titleElement.textContent = video.title;
    textArea.value = video.transcription || '';
    
    modal.style.display = 'flex';
}

function closeTranscriptionModal() {
    const modal = document.getElementById('transcription-modal');
    modal.style.display = 'none';
    currentTranscriptionVideoId = null;
    document.getElementById('transcription-text').value = '';
}

async function handleTranscriptionSubmit(event) {
    event.preventDefault();
    console.log('🔵 handleTranscriptionSubmit appelé - videoId:', currentTranscriptionVideoId);
    
    if (!currentTranscriptionVideoId) {
        console.error('❌ Pas de currentTranscriptionVideoId');
        showNotification('Erreur : aucune vidéo sélectionnée', 'error');
        return;
    }
    
    const transcriptionText = document.getElementById('transcription-text').value.trim();
    
    if (!transcriptionText) {
        showNotification('La transcription ne peut pas être vide', 'error');
        return;
    }
    
    try {
        // Mettre à jour la vidéo avec la transcription
        const response = await fetch(`tables/videos/${currentTranscriptionVideoId}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                transcription: transcriptionText,
                transcription_date: new Date().toISOString()
            })
        });
        
        if (!response.ok) {
            throw new Error('Erreur lors de la mise à jour');
        }
        
        // Mettre à jour localement
        const video = allVideos.find(v => v.id === currentTranscriptionVideoId);
        if (video) {
            video.transcription = transcriptionText;
            video.transcription_date = new Date().toISOString();
        }
        
        showNotification('Transcription enregistrée avec succès !', 'success');
        closeTranscriptionModal();
        
        // Rafraîchir l'affichage
        renderAllMyReflexions();
        
    } catch (error) {
        console.error('Erreur lors de l\'enregistrement de la transcription:', error);
        showNotification('Erreur lors de l\'enregistrement', 'error');
    }
}

// ========================================
// DÉVERROUILLAGE PAR MOT DE PASSE
// ========================================

function unlockVideo(videoId) {
    const video = allVideos.find(v => v.id === videoId);
    if (!video) return;
    
    const inputPassword = document.getElementById(`unlock-${videoId}`).value.trim();
    
    if (!inputPassword) {
        showNotification('Entre un mot de passe', 'error');
        return;
    }
    
    // Vérifier le mot de passe
    if (inputPassword === video.password) {
        // Stocker le déverrouillage localement
        const unlockedVideos = JSON.parse(localStorage.getItem('unlocked_videos') || '[]');
        if (!unlockedVideos.includes(videoId)) {
            unlockedVideos.push(videoId);
            localStorage.setItem('unlocked_videos', JSON.stringify(unlockedVideos));
        }
        
        showNotification('Contenu déverrouillé !', 'success');
        
        // Rafraîchir l'affichage
        renderAllMyReflexions();
    } else {
        showNotification('Mot de passe incorrect', 'error');
    }
}

// Fonctions de filtrage supprimées (simplification du processus)

// Fonction toggleShowcase() supprimée (simplification du processus)


// ========================================
// STATISTIQUES
// ========================================

function updateStats() {
    if (!currentUser) return;
    const myVideos = allVideos.filter(v => v.user_id === currentUser.id);
    const showcaseCount = myVideos.filter(v => v.is_showcase === true).length;
    
    const totalElem = document.getElementById('total-count');
    const filteredElem = document.getElementById('filtered-count');
    
    if (totalElem) totalElem.textContent = myVideos.length;
    if (filteredElem) filteredElem.textContent = myVideos.length;
}

function updateOrganizeStats() {
    if (!currentUser) return;
    const myVideos = allVideos.filter(v => v.user_id === currentUser.id);
    const showcaseVideos = myVideos.filter(v => v.is_showcase === true);
    
    document.getElementById('stat-total').textContent = myVideos.length;
    document.getElementById('stat-showcase').textContent = showcaseVideos.length;
    document.getElementById('stat-themes').textContent = allSubcategories.length;
}

function updateSettingsStats() {
    updateOrganizeStats();
}

// ========================================
// EXPORT
// ========================================

function exportData() {
    const myVideos = allVideos.filter(v => v.user_id === currentUser.id);
    const data = {
        user: currentUser.name,
        videos: myVideos,
        subcategories: allSubcategories,
        exportDate: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `videographie-${currentUser.name}-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);

    showNotification('Export réussi !', 'success');
}

// ========================================
// NOTIFICATIONS
// ========================================

function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i>
        <span>${message}</span>
    `;

    document.body.appendChild(notification);

    setTimeout(() => notification.classList.add('show'), 10);

    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// ========================================
// GESTION DES CLICS SUR LA MODAL
// ========================================

document.addEventListener('click', (e) => {
    const modal = document.getElementById('video-modal');
    if (e.target === modal) {
        closeVideoModal();
    }
});
