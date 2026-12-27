// Authentification KiffTech - Gestion connexion/inscription/lead
// Utilise Supabase Auth + Lead Manager personnalisé

// Initialiser Supabase
const supabase = supabaseClient(
  '{{SUPABASE_URL}}',
  '{{SUPABASE_ANON_KEY}}'
);

// Éléments du DOM
const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');
const authLinks = document.querySelectorAll('.auth-link');
const authCard = document.querySelector('.auth-card');

// Vérifier l'état de connexion au chargement
document.addEventListener('DOMContentLoaded', async () => {
  const { data: { session } } = await supabase.auth.getSession();
  
  if (session) {
    // Utilisateur connecté -> cacher les liens d'auth, montrer l'interface protégée
    authCard.style.display = 'none';
    // Ici on pourrait charger l'interface protégée
    console.log('Utilisateur connecté :', session.user.email);
  } else {
    // Pas connecté -> montrer les formulaires d'auth
    authCard.style.display = 'block';
  }
});

// Gestionnaire connexion
if (loginForm) {
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    
    if (error) {
      alert(error.message || "Erreur de connexion");
      return;
    }
    
    // Connexion réussie -> cacher le formulaire, montrer l'interface protégée
    authCard.style.display = 'none';
    alert('Connexion réussie ! Bienvenue ' + data.user.email);
  });
}

// Gestionnaire inscription
if (registerForm) {
  registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('registerEmail').value;
    const password = document.getElementById('registerPassword').value;
    const name = document.getElementById('registerName').value;
    
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          name: name,
        },
      },
    });
    
    if (error) {
      alert(error.message || "Erreur lors de l'inscription");
      return;
    }
    
    if (data.user) {
      // Créer le lead anonyme associé
      await fetch('/functions/v1/create-anonymous-lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ visitor_text: data.user.id }),
      });
    }
    
    alert('Inscription réussie ! Bienvenue ' + data.user.email);
    authCard.style.display = 'none';
  });
}

// Gestionnaire clic sur les liens d'auth
authLinks.forEach(link => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    const target = link.getAttribute('href');
    // Charger la page cible (simulation - dans une app réelle, on ferait du routing)
    console.log('Redirection vers : ' + target);
  });
});

// Export pour usage externe
window.supabaseClient = supabaseClient;
