// Lead Manager - Visualisation des statistiques par utilisateur
// Utilise Supabase Realtime et API REST

// Configuration
const SUPABASE_URL = '{{SUPABASE_URL}}';
const SUPABASE_ANON_KEY = '{{SUPABASE_ANON_KEY}}';

let leadsData = [];
let filteredLeads = [];
let currentUserId = null;

// Initialiser Supabase
const supabase = supabaseClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Éléments du DOM
const leadTableBody = document.getElementById('leadTableBody');
const statusFilter = document.getElementById('statusFilter');
const searchLead = document.getElementById('searchLead');
const totalCumulativeEl = document.getElementById('totalCumulative');
const totalLeadsEl = document.getElementById('totalLeads');
const totalConvertedEl = document.getElementById('totalConverted');

// Se connecter et charger les données au chargement
document.addEventListener('DOMContentLoaded', async () => {
  // Vérifier l'authentification
  const { data: { session} } = await supabase.auth.getSession();
  if (!session) {
    alert('Accès requis : connectez-vous d\'abord');
    window.location.href = 'login.html';
    return;
  }
  currentUserId = session.user.id;
  
  // Charger les leads
  await loadLeads();
  // Setup Supabase Realtime
  setupRealtime();
});

// Charger tous les leads
async function loadLeads() {
  // Récupérer tous les leads
  const { data, error } = await supabase
    .from('leads')
    .select('*')
    .order('created_at', { ascending: false });
  
  if (error) {
    console.error('Erreur lead loading:', error);
    return;
  }
  
  leadsData = data || [];
  filteredLeads = leadsData;
  renderLeads();
  updateSummary();
}

// Filtrer et rendre les leads
function renderLeads() {
  // Appliquer le filtre de statut
  const status = statusFilter.value;
  
  filteredLeads = leadsData.filter(lead => {
    if (status === 'new') return !lead.converted_at;
    if (status === 'converted') return lead.converted_at !== null;
    if (status === 'active') return lead.converted_at === null && lead.total_clicks > 0;
    return true;
  });
  
  // Appliquer la recherche
  const searchTerm = searchLead.value.toLowerCase();
  if (searchTerm) {
    filteredLeads = filteredLeads.filter(lead =>
      (lead.visitor_id && lead.visitor_id.toLowerCase().includes(searchTerm)) ||
      (lead.email && lead.email.toLowerCase().includes(searchTerm)) ||
      (lead.name && lead.name.toLowerCase().includes(searchTerm))
    );
  }
  
  // Réinitialiser la table
  leadTableBody.innerHTML = '';
  
  // Générer les lignes
  filteredLeads.forEach((lead, index) => {
    const converted = lead.converted_at ? 'Oui' : 'Non';
    const lastEvent = lead.last_event_at ? new Date(lead.last_event_at).toLocaleString() : 'N/A';
    
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${lead.visitor_id.substring(0, 8)}...</td>
      <td>${lead.name || 'Non défini'}</td>
      <td>${lead.email || 'Non défini'}</td>
      <td>${lead.total_clicks || 0}</td>
      <td>${lead.total_page_views || 0}</td>
      <td>${lead.cart_value_cents ? (lead.cart_value_cents/100).toFixed(2) + ' EUR' : '0,00 EUR'}</td>
      <td>${lastEvent}</td>
      <td>${converted}</td>
      <td>
        <button class="detail-btn" data-visitor="${lead.visitor_id}" onclick="showLeadDetail('${lead.visitor_id}')">Détail</button>
      </td>
    `;
    leadTableBody.appendChild(row);
  });
  
  // Mise à jour du TOTAL cumulative
  updateSummary();
}

// Mettre à jour le résumé global
function updateSummary() {
  const totalCumulative = filteredLeads.reduce((sum, lead) => {
    // Récupérer les stats user associées
    return sum + (lead.converted_at ? 0 : 0); // À améliorer avec user_stats
  }, 0);
  
  totalCumulativeEl.textContent = filteredLeads.length > 0 ? 'En calcul...' : '0';
  totalLeadsEl.textContent = filteredLeads.length;
  const convertedCount = filteredLeads.filter(l => l.converted_at).length;
  totalConvertedEl.textContent = convertedCount;
}

// Setup Supabase Realtime pour les mises à jour en temps réel
function setupRealtime() {
  const channel = supabase.channel('lead_changes');
  
  channel.on('postgres_changes', {
    event: 'INSERT',
    schema: 'public',
    table: 'leads'
  }, (payload) => {
    console.log('Nouveau lead ajouté:', payload.new);
    leadsData.unshift(payload.new);
    filteredLeads = [...leadsData].sort((a, b) => b.created_at - a.created_at);
    renderLeads();
    updateSummary();
  });
  
  channel.on('postgres_changes', {
    event: 'UPDATE',
    schema: 'public',
    table: 'leads'
  }, (payload) => {
    console.log('Lead mis à jour:', payload.new);
    // Mettre à jour l'interface si le lead est dans la liste
    const index = leadsData.findIndex(l => l.id === payload.new.id);
    if (index !== -1) {
      leadsData[index] = payload.new;
      renderLeads();
      updateSummary();
    }
  });
  
  channel.subscribe();
}

// Afficher le détail d'un lead
function showLeadDetail(visitorId) {
  const lead = leadsData.find(l => l.visitor_id === visitorId);
  if (!lead) return;
  
  // Construire le détail chronologique
  const events = lead.metadata ? JSON.parse(lead.metadata) : [];
  
  const detailHTML = `
    <div class="detail-modal">
      <h3>Détail lead - ${lead.visitor_id.substring(0, 8)}...</h3>
      <div class="detail-section">
        <h4>Informations de base</h4>
        <p><strong>Visitor ID :</strong> ${lead.visitor_id}</p>
        <p><strong>Email :</strong> ${lead.email || 'Non défini'}</p>
        <p><strong>Nom :</strong> ${lead.name || 'Non défini'}</p>
        <p><strong>Converti :</strong> ${lead.converted_at ? 'Oui le ' + new Date(lead.converted_at).toLocaleDateString() : 'Non'}</p>
        <p><strong>Source :</strong> ${lead.source || 'Inconnu'}</p>
      </div>
      <div class="detail-section">
        <h4>Statistiques de tracking</h4>
        <p><strong>Clics :</strong> ${lead.total_clicks || 0}</p>
        <p><strong>Vue pages :</strong> ${lead.total_page_views || 0}</p>
        <p><strong>Scroll total :</strong> ${lead.total_scroll_pixels || 0} px</p>
        <p><strong>Valeur panier :</strong> ${lead.cart_value_cents ? (lead.cart_value_cents/100).toFixed(2) + ' EUR' : '0,00 EUR'}</p>
        <p><strong>Dépensé :</strong> ${lead.spent_micro_cents ? (lead.spent_micro_cents/10000).toFixed(2) + ' EUR' : '0,00 EUR'}</p>
        <p><strong>Dernier événement :</strong> ${lead.last_event_at ? new Date(lead.last_event_at).toLocaleString() : 'Aucun'}</p>
      </div>
      <div class="detail-section">
        <h4>Historique des événements</h4>
        <div class="events-list">
          ${events.length > 0 ? events.map((ev, i) => `
            <div class="event-item">
              <span class="event-time">${new Date(ev.timestamp).toLocaleString()}</span>
              <span class="event-type">${ev.event_type}</span>
              <span class="event-details">${ev.details || ''}</span>
            </div>
          `).join('') : '<p>Aucun événement enregistré</p>'}
        </div>
        </div>
      </div>
      <button class="close-btn" onclick="closeDetail()">Fermer</button>
    </div>
  `;
  
  // Afficher dans une modale (simplifié - afficher en dessous du tableau)
  const modalContainer = document.createElement('div');
  modalContainer.className = 'detail-modal';
  modalContainer.innerHTML = detailHTML;
  document.body.appendChild(modalContainer);
  
  // Auto-close après 10 secondes ou sur bouton
  setTimeout(() => {
    if (modalContainer.parentNode) {
      modalContainer.parentNode.removeChild(modalContainer);
    }
  }, 10000);
}

function closeDetail() {
  const modals = document.querySelectorAll('.detail-modal');
  modals.forEach(m => m.parentNode.removeChild(m));
}

// Evenements pour les filtres
statusFilter.addEventListener('change', renderLeads);
searchLead.addEventListener('input', renderLeads);

// Export CSV
function exportCSV() {
  // ... implémentation export CSV
  alert('Export CSV en préparation');
}

// Bouton d'export
document.querySelector('.export-csv')?.addEventListener('click', exportCSV);
