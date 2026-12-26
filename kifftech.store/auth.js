// Authentification KiffTech - Gestion connexion/inscription/lead + Tracking commerce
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

// Fonctionifier le tracking d'événement lead
async function trackLeadEvent(eventType, payload) {
  try {
    const { data, error } = await supabase.rpc('track-lead-event', {
      lead_id: window.visitorId,
      event_type: eventType,
      event_data: JSON.stringify({ payload })
    });
    
    if (error) console.error('Erreur tracking:', error.message);
    return data;
  } catch (err) {
    console.error('Erreur tracked event:', err);
  }
}

// Vérifier l'état de connexion au chargement
document.addEventListener('DOMContentLoaded', async () => {
  const { data: { session} } = await supabase.auth.getSession();
  window.visitorId = localStorage.getItem('visitorId') || crypto.randomUUID();
  localStorage.setItem('visitorId', window.visitorId);
  
  if (session) {
    // Utilisateur connecté -> cacher les liens d'auth, montrer l'interface protégée
    authCard.style.display = 'none';
    // Charger les leads existants pour cet utilisateur
    await loadUserLeads();
    console.log('Utilisateur connecté :', session.user.email);
  } else {
    // Pas connecté -> montrer les formulaires d'auth
    authCard.style.display = 'block';
  }
  
  // Initialiser le tracking des événements commerce de base
  initializeCommerceTracking();
});

// Enregistrer un événement lead
window.trackLeadEvent = trackLeadEvent;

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
    // Recharger les leads pour cet utilisateur
    await loadUserLeads();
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
    console.log('Redirection vers : ' + target);
  });
})

// Fonctionifier le tracking lorsqu'un article est ajouté au panier
function initializeCommerceTracking() {
  // Surcharger la fonction cartManager.add pour tracker les événements
  const originalAdd = cartManager.add;
  cartManager.add = function(productId, choice, qty) {
    const result = originalAdd.call(cartManager, productId, choice, qty);
    // Track l'événement cart_add
    if (window.visitorId) {
      trackLeadEvent('cart_add', {
        productId,
        quantity: qty,
        productName: productId ? 'Produit' : 'Inconnu'
      });
    }
    return result;
  };
  
  // Surcharger la fonction de suppression du panier
  const originalRemove = cartManager.remove;
  cartManager.remove = function(index) {
    const item = state.cart[index];
    const result = originalRemove.call(cartManager, index);
    // Track l'événement cart_remove
    if (window.visitorId) {
      trackLeadEvent('cart_remove', {
        productId: item ? item.productId : null,
        quantity: item ? item.quantity : 0,
        productName: item ? item.productName : 'Inconnu'
      });
    }
    return result;
  };
  
  // Surcharger la détection de paiement
  const originalPayNow = window.paypal ? window.paypal.renderCheckoutHandlers : null;
}

// Fonction pour charger les leads utilisateur
async function loadUserLeads() {
  const { data, error } = await supabase
    .from('leads')
    .select('*')
    .or(`user_id.eq.${currentUserId},visitor_id.eq.${window.visitorId}`)
    .order('created_at', { ascending: false });
  
  if (error) console.error('Erreur lead loading:', error);
  else leadsData = data || [];
}

// Exporter pour usage global
window.loadUserLeads = loadUserLeads;
