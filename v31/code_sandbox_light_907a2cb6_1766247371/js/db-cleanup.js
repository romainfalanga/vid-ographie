// ========================================
// SCRIPT DE DIAGNOSTIC ET NETTOYAGE DE LA BASE DE DONNÉES
// À exécuter dans la console (F12) pour vérifier et nettoyer les doublons
// ========================================

async function checkDatabaseHealth() {
    console.log('🔍 === DIAGNOSTIC DE LA BASE DE DONNÉES ===\n');
    
    const report = {
        users: { total: 0, duplicates: [], toDelete: [] },
        keywords: { total: 0, duplicates: [], toDelete: [] },
        videos: { total: 0 },
        comments: { total: 0 },
        favorites: { total: 0 }
    };
    
    try {
        // 1. Vérifier les UTILISATEURS
        console.log('👥 Vérification des UTILISATEURS...');
        const usersResponse = await fetch('tables/users?limit=1000');
        const usersData = await usersResponse.json();
        const users = usersData.data || [];
        report.users.total = users.length;
        
        console.log(`   📊 Total utilisateurs: ${users.length}`);
        
        // Détection des doublons par ID
        const userIds = {};
        users.forEach(user => {
            if (!userIds[user.id]) {
                userIds[user.id] = [];
            }
            userIds[user.id].push(user);
        });
        
        // Identifier les doublons
        Object.keys(userIds).forEach(id => {
            if (userIds[id].length > 1) {
                console.log(`   ⚠️ DOUBLON détecté: "${id}" (${userIds[id].length} fois)`);
                report.users.duplicates.push({
                    id: id,
                    count: userIds[id].length,
                    records: userIds[id]
                });
                
                // Garder le premier, marquer les autres pour suppression
                for (let i = 1; i < userIds[id].length; i++) {
                    report.users.toDelete.push(userIds[id][i]);
                }
            }
        });
        
        if (report.users.duplicates.length === 0) {
            console.log('   ✅ Aucun doublon utilisateur détecté');
        }
        
        // Afficher les utilisateurs uniques
        console.log('\n   📋 Utilisateurs uniques:');
        Object.keys(userIds).forEach(id => {
            const user = userIds[id][0];
            console.log(`      - ${user.name} (${user.id})`);
        });
        
        // 2. Vérifier les MOTS-CLÉS
        console.log('\n🏷️ Vérification des MOTS-CLÉS...');
        const keywordsResponse = await fetch('tables/keywords?limit=1000');
        const keywordsData = await keywordsResponse.json();
        const keywords = keywordsData.data || [];
        report.keywords.total = keywords.length;
        
        console.log(`   📊 Total mots-clés: ${keywords.length}`);
        
        // Détection des doublons par label
        const keywordLabels = {};
        keywords.forEach(kw => {
            if (!keywordLabels[kw.label]) {
                keywordLabels[kw.label] = [];
            }
            keywordLabels[kw.label].push(kw);
        });
        
        // Identifier les doublons
        Object.keys(keywordLabels).forEach(label => {
            if (keywordLabels[label].length > 1) {
                console.log(`   ⚠️ DOUBLON détecté: "${label}" (${keywordLabels[label].length} fois)`);
                report.keywords.duplicates.push({
                    label: label,
                    count: keywordLabels[label].length,
                    records: keywordLabels[label]
                });
                
                // Garder le premier, marquer les autres pour suppression
                for (let i = 1; i < keywordLabels[label].length; i++) {
                    report.keywords.toDelete.push(keywordLabels[label][i]);
                }
            }
        });
        
        if (report.keywords.duplicates.length === 0) {
            console.log('   ✅ Aucun doublon mot-clé détecté');
        }
        
        // Afficher les mots-clés uniques
        console.log('\n   📋 Mots-clés uniques:');
        Object.keys(keywordLabels).forEach(label => {
            console.log(`      - ${label}`);
        });
        
        // 3. Statistiques générales
        console.log('\n📊 Vérification des AUTRES TABLES...');
        
        try {
            const videosResponse = await fetch('tables/videos?limit=1000');
            const videosData = await videosResponse.json();
            report.videos.total = (videosData.data || []).length;
            console.log(`   📹 Vidéos: ${report.videos.total}`);
        } catch (e) {
            console.log('   📹 Vidéos: 0');
        }
        
        try {
            const commentsResponse = await fetch('tables/comments?limit=1000');
            const commentsData = await commentsResponse.json();
            report.comments.total = (commentsData.data || []).length;
            console.log(`   💬 Commentaires: ${report.comments.total}`);
        } catch (e) {
            console.log('   💬 Commentaires: 0');
        }
        
        try {
            const favoritesResponse = await fetch('tables/favorites?limit=1000');
            const favoritesData = await favoritesResponse.json();
            report.favorites.total = (favoritesData.data || []).length;
            console.log(`   ❤️ Favoris: ${report.favorites.total}`);
        } catch (e) {
            console.log('   ❤️ Favoris: 0');
        }
        
        // 4. RÉSUMÉ FINAL
        console.log('\n\n📋 === RÉSUMÉ DU DIAGNOSTIC ===');
        console.log(`👥 Utilisateurs: ${report.users.total} (${report.users.duplicates.length} doublons détectés)`);
        console.log(`🏷️ Mots-clés: ${report.keywords.total} (${report.keywords.duplicates.length} doublons détectés)`);
        console.log(`📹 Vidéos: ${report.videos.total}`);
        console.log(`💬 Commentaires: ${report.comments.total}`);
        console.log(`❤️ Favoris: ${report.favorites.total}`);
        
        // 5. PROPOSITION DE NETTOYAGE
        const totalToDelete = report.users.toDelete.length + report.keywords.toDelete.length;
        
        if (totalToDelete > 0) {
            console.log(`\n⚠️ ${totalToDelete} doublons à supprimer !`);
            console.log(`   - ${report.users.toDelete.length} utilisateurs en double`);
            console.log(`   - ${report.keywords.toDelete.length} mots-clés en double`);
            console.log('\n💡 Pour nettoyer automatiquement, tape:');
            console.log('   await cleanDuplicates()');
        } else {
            console.log('\n✅ Aucun doublon à nettoyer ! Base de données saine.');
        }
        
        return report;
        
    } catch (error) {
        console.error('❌ Erreur lors du diagnostic:', error);
        return null;
    }
}

async function cleanDuplicates() {
    console.log('🧹 === NETTOYAGE DES DOUBLONS ===\n');
    
    // D'abord, faire le diagnostic
    const report = await checkDatabaseHealth();
    
    if (!report) {
        console.error('❌ Impossible de faire le diagnostic');
        return;
    }
    
    const totalToDelete = report.users.toDelete.length + report.keywords.toDelete.length;
    
    if (totalToDelete === 0) {
        console.log('✅ Aucun doublon à supprimer !');
        return;
    }
    
    // Confirmation
    const confirm = window.confirm(
        `⚠️ ATTENTION !\n\n` +
        `Tu es sur le point de supprimer ${totalToDelete} doublons:\n` +
        `- ${report.users.toDelete.length} utilisateurs\n` +
        `- ${report.keywords.toDelete.length} mots-clés\n\n` +
        `Continuer ?`
    );
    
    if (!confirm) {
        console.log('❌ Nettoyage annulé par l\'utilisateur');
        return;
    }
    
    let deleted = { users: 0, keywords: 0 };
    
    // Supprimer les utilisateurs en double
    console.log('\n👥 Suppression des utilisateurs en double...');
    for (const user of report.users.toDelete) {
        try {
            const response = await fetch(`tables/users/${user.gs_id || user.id}`, {
                method: 'DELETE'
            });
            if (response.ok) {
                console.log(`   ✅ Supprimé: ${user.name} (${user.id})`);
                deleted.users++;
            } else {
                console.warn(`   ⚠️ Échec: ${user.name}`);
            }
        } catch (error) {
            console.error(`   ❌ Erreur: ${user.name}`, error);
        }
    }
    
    // Supprimer les mots-clés en double
    console.log('\n🏷️ Suppression des mots-clés en double...');
    for (const keyword of report.keywords.toDelete) {
        try {
            const response = await fetch(`tables/keywords/${keyword.gs_id || keyword.id}`, {
                method: 'DELETE'
            });
            if (response.ok) {
                console.log(`   ✅ Supprimé: ${keyword.label}`);
                deleted.keywords++;
            } else {
                console.warn(`   ⚠️ Échec: ${keyword.label}`);
            }
        } catch (error) {
            console.error(`   ❌ Erreur: ${keyword.label}`, error);
        }
    }
    
    // Résumé du nettoyage
    console.log('\n\n🎉 === NETTOYAGE TERMINÉ ===');
    console.log(`✅ ${deleted.users} utilisateurs supprimés`);
    console.log(`✅ ${deleted.keywords} mots-clés supprimés`);
    console.log(`📊 Total: ${deleted.users + deleted.keywords} doublons supprimés`);
    
    alert(`✅ Nettoyage terminé !\n\n${deleted.users + deleted.keywords} doublons supprimés avec succès.`);
    
    console.log('\n💡 Pour vérifier à nouveau, tape: await checkDatabaseHealth()');
}

// Message d'information au chargement
console.log('✅ Scripts de diagnostic chargés !');
console.log('\n💡 Commandes disponibles:');
console.log('   - await checkDatabaseHealth()  → Vérifier les doublons');
console.log('   - await cleanDuplicates()      → Nettoyer les doublons');
