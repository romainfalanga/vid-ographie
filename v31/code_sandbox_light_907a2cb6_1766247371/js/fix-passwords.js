// ========================================
// SCRIPT DE CORRECTION DES MOTS DE PASSE
// Ajoute les mots de passe manquants pour Mélissa et Romain
// ========================================

async function fixMissingPasswords() {
    console.log('🔧 === CORRECTION DES MOTS DE PASSE ===\n');
    
    try {
        // 1. Charger tous les utilisateurs
        console.log('📥 Chargement des utilisateurs...');
        const response = await fetch('tables/users?limit=100');
        const data = await response.json();
        const users = data.data || [];
        
        console.log(`✅ ${users.length} utilisateurs trouvés\n`);
        
        // 2. Afficher l'état actuel
        console.log('📊 État actuel des mots de passe:');
        users.forEach(user => {
            const hasPassword = user.password && user.password.trim() !== '';
            const status = hasPassword ? '✅' : '❌';
            console.log(`   ${status} ${user.name} (${user.id}): ${hasPassword ? 'MDP OK' : 'MDP MANQUANT'}`);
        });
        
        console.log('\n');
        
        // 3. Définir les mots de passe corrects
        const correctPasswords = {
            'melissa-2024': 'melissa123',
            'romain-2024': 'romain123'
        };
        
        // 4. Identifier les utilisateurs à corriger
        const toUpdate = [];
        users.forEach(user => {
            const expectedPassword = correctPasswords[user.id];
            if (expectedPassword && user.password !== expectedPassword) {
                toUpdate.push({
                    user: user,
                    expectedPassword: expectedPassword
                });
            }
        });
        
        if (toUpdate.length === 0) {
            console.log('✅ Tous les mots de passe sont corrects !');
            alert('✅ Tous les mots de passe sont déjà corrects !');
            return;
        }
        
        console.log(`🔧 ${toUpdate.length} utilisateur(s) à corriger:`);
        toUpdate.forEach(item => {
            console.log(`   - ${item.user.name} → Ajout de "${item.expectedPassword}"`);
        });
        
        // 5. Demander confirmation
        const confirm = window.confirm(
            `🔧 CORRECTION DES MOTS DE PASSE\n\n` +
            `${toUpdate.length} utilisateur(s) vont être mis à jour:\n\n` +
            toUpdate.map(item => `- ${item.user.name} → ${item.expectedPassword}`).join('\n') +
            `\n\nContinuer ?`
        );
        
        if (!confirm) {
            console.log('❌ Correction annulée par l\'utilisateur');
            return;
        }
        
        console.log('\n🚀 Mise à jour en cours...\n');
        
        // 6. Mettre à jour chaque utilisateur
        let updated = 0;
        for (const item of toUpdate) {
            try {
                // Préparer les données complètes de l'utilisateur
                const updatedUser = {
                    id: item.user.id,
                    name: item.user.name,
                    avatar_icon: item.user.avatar_icon,
                    password: item.expectedPassword
                };
                
                // Si avatar_color existe, l'inclure
                if (item.user.avatar_color) {
                    updatedUser.avatar_color = item.user.avatar_color;
                }
                
                // Utiliser l'ID système pour la mise à jour
                const recordId = item.user.gs_id || item.user.id;
                
                // Utiliser PATCH pour mise à jour partielle (juste le mot de passe)
                const updateResponse = await fetch(`tables/users/${recordId}`, {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ password: item.expectedPassword })
                });
                
                if (updateResponse.ok) {
                    console.log(`   ✅ ${item.user.name} → Mot de passe ajouté`);
                    updated++;
                } else {
                    const errorText = await updateResponse.text();
                    console.error(`   ❌ ${item.user.name} → Échec:`, errorText);
                }
            } catch (error) {
                console.error(`   ❌ ${item.user.name} → Erreur:`, error);
            }
        }
        
        console.log('\n🎉 === CORRECTION TERMINÉE ===');
        console.log(`✅ ${updated}/${toUpdate.length} utilisateur(s) mis à jour`);
        
        if (updated > 0) {
            alert(`✅ Mots de passe corrigés !\n\n${updated} utilisateur(s) mis à jour avec succès.\n\nTu peux maintenant te connecter !`);
            
            console.log('\n💡 Tu peux maintenant te connecter avec:');
            console.log('   - Mélissa / melissa123');
            console.log('   - Romain / romain123');
        }
        
    } catch (error) {
        console.error('❌ Erreur lors de la correction:', error);
        alert('❌ Erreur lors de la correction des mots de passe. Consulte la console pour plus de détails.');
    }
}

// Message d'information
console.log('✅ Script de correction des mots de passe chargé !');
console.log('\n💡 Pour corriger les mots de passe manquants, tape:');
console.log('   await fixMissingPasswords()');
