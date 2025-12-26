// ========================================
// SCRIPT DE TEST COMPLET DU FORMULAIRE
// Copie-colle ça dans la console (F12) sur ton site déployé
// ========================================

async function testFormulaire() {
    console.log('🧪 === TEST COMPLET DU FORMULAIRE ===\n');
    
    // 1. Vérifier que les éléments existent
    console.log('1️⃣ Vérification des éléments HTML...');
    const form = document.getElementById('add-video-form');
    const btn = document.getElementById('btn-save-video');
    const urlInput = document.getElementById('youtube-url');
    const titleInput = document.getElementById('video-title');
    const descInput = document.getElementById('video-description');
    const keywordInput = document.getElementById('keyword-main');
    const typeInput = document.getElementById('video-type');
    const showcaseInput = document.getElementById('is-showcase');
    
    console.log('   Formulaire:', !!form);
    console.log('   Bouton:', !!btn);
    console.log('   Input URL:', !!urlInput);
    console.log('   Input Titre:', !!titleInput);
    console.log('   Input Description:', !!descInput);
    console.log('   Input Mot-clé:', !!keywordInput);
    console.log('   Input Type:', !!typeInput);
    console.log('   Input Showcase:', !!showcaseInput);
    
    if (!form || !btn) {
        console.error('❌ PROBLÈME : Le formulaire ou le bouton n\'existe pas !');
        return;
    }
    
    // 2. Vérifier les listeners
    console.log('\n2️⃣ Vérification des event listeners...');
    const listeners = getEventListeners(btn);
    console.log('   Listeners sur le bouton:', listeners);
    
    // 3. Remplir le formulaire automatiquement
    console.log('\n3️⃣ Remplissage automatique du formulaire...');
    urlInput.value = 'https://www.youtube.com/watch?v=jNQXAC9IVRw';
    titleInput.value = 'Vidéo de test automatique';
    descInput.value = 'Description de test';
    keywordInput.value = 'Test';
    typeInput.value = 'video';
    showcaseInput.checked = true;
    
    console.log('   ✅ Formulaire rempli');
    
    // 4. Simuler le clic
    console.log('\n4️⃣ Simulation du clic sur Enregistrer...');
    btn.click();
    
    console.log('\n⏳ Attends 2 secondes pour voir le résultat...');
}

// Lancer le test
await testFormulaire();
