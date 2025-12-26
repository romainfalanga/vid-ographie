// ========================================
// SCRIPT D'INITIALISATION DE LA BASE DE DONNÉES
// NE S'EXÉCUTE PLUS AUTOMATIQUEMENT
// À utiliser MANUELLEMENT uniquement si nécessaire
// ========================================

async function initializeDatabase() {
    console.log('🚀 Initialisation manuelle de la base de données...');
    
    // Vérifier si déjà initialisé
    const alreadyInitialized = localStorage.getItem('videographie_db_initialized');
    if (alreadyInitialized === 'true') {
        console.log('⚠️ Base de données déjà initialisée (flag local)');
        const confirm = window.confirm('La base semble déjà initialisée. Réinitialiser quand même ?');
        if (!confirm) {
            console.log('❌ Initialisation annulée par l\'utilisateur');
            return;
        }
    }
    
    // 1. Créer les utilisateurs
    const users = [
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
    
    console.log('📝 Création des utilisateurs...');
    let usersCreated = 0;
    for (const user of users) {
        try {
            const response = await fetch('tables/users', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(user)
            });
            if (response.ok) {
                console.log('✅ Utilisateur créé:', user.name);
                usersCreated++;
            } else {
                console.warn('⚠️ Utilisateur déjà existant:', user.name);
            }
        } catch (error) {
            console.error('❌ Erreur création utilisateur:', user.name, error);
        }
    }
    
    // 2. Créer les mots-clés
    const keywords = [
        { label: 'Réflexion', usage_count: 0 },
        { label: 'Projet', usage_count: 0 },
        { label: 'Idée', usage_count: 0 }
    ];
    
    console.log('🏷️ Création des mots-clés...');
    let keywordsCreated = 0;
    for (const keyword of keywords) {
        try {
            const response = await fetch('tables/keywords', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(keyword)
            });
            if (response.ok) {
                console.log('✅ Mot-clé créé:', keyword.label);
                keywordsCreated++;
            } else {
                console.warn('⚠️ Mot-clé déjà existant:', keyword.label);
            }
        } catch (error) {
            console.error('❌ Erreur création mot-clé:', keyword.label, error);
        }
    }
    
    // Marquer comme initialisé
    localStorage.setItem('videographie_db_initialized', 'true');
    
    console.log('🎉 Initialisation terminée !');
    console.log(`📊 Résumé : ${usersCreated} utilisateurs créés, ${keywordsCreated} mots-clés créés`);
    alert(`✅ Base de données initialisée !\n\n${usersCreated} utilisateurs créés\n${keywordsCreated} mots-clés créés\n\nVous pouvez maintenant vous connecter.`);
}

// DÉSACTIVÉ : Plus d'exécution automatique
// Pour initialiser manuellement, ouvrir la console et taper : await initializeDatabase()

console.log('ℹ️ Script d\'initialisation chargé (mode MANUEL uniquement)');
console.log('💡 Pour initialiser la DB : ouvrir la console et taper "await initializeDatabase()"');

