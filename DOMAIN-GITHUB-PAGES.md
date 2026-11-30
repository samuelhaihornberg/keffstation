# Domaine personnalisé — `www.kiffstation.com` sur GitHub Pages

Objectif : l'URL visible devient `https://www.kiffstation.com/` et l'adresse `samuelhaihornberg.github.io/keffstation/` disparaît de la barre d'adresse, des canonical, desOpen Graph, du sitemap et de `llms.txt`.

## État actuel (vérifié le 30/11/2026)

```
www.kiffstation.com --301--> kiffstation.com --301--> samuelhaihornberg.github.io/keffstation/
```

Le domaine est aujourd'hui piloté par base44 : la racine redirige vers GitHub Pages, mais les sous-chemins (ex. `/kifftech.store/`) servent l'application base44. Il faut donc **repointer le DNS** vers GitHub Pages avant d'appliquer les changements d'URL.

## Procédure à appliquer chez base44 / chez le registrar

1. **Enregistrements DNS (apex `kiffstation.com`)** — type `A` :

   ```
   185.199.108.153
   185.199.109.153
   185.199.110.153
   185.199.111.153
   ```

   (optionnel, IPv6 : type `AAAA` → `2606:50c0:8000::153`, `::8001::153`, `::8002::153`, `::8003::153`)

2. **Enregistrement `www`** — type `CNAME` :

   ```
   www  CNAME  samuelhaihornberg.github.io
   ```

3. **GitHub** : repo → *Settings* → *Pages* → *Custom domain* = `www.kiffstation.com` → cocher *Enforce HTTPS*.
   Le fichier `CNAME` à la racine contient déjà `www.kiffstation.com` : ne le supprime pas.

4. Attendre la propagation (24-48 h) et vérifier :

   ```bash
   curl -sSI https://www.kiffstation.com/ | head -1                  # 200, sans redirection github.io
   curl -sSI https://www.kiffstation.com/kifftech.store/ | head -1  # 200
   ```

5. **Appliquer les URL canoniques** une fois le DNS actif :

   ```bash
   node tools/apply-custom-domain.mjs          # aperçu (dry-run)
   node tools/apply-custom-domain.mjs --apply  # écrit les fichiers
   ```

   Puis commit/push : le workflow `deploy.yml` redéploie automatiquement.

## Pourquoi ne pas changer les canonical avant l'étape 5 ?

Tant que base44 redirige la racine vers `github.io`, un canonical `https://www.kiffstation.com/kifftech.store/` pointerait vers une page base44 et non vers la boutique. On garde donc les URL actuelles jusqu'à ce que GitHub serve directement le domaine.

## Limite de confidentialité

Le domaine masque `samuelhaihornberg` dans l'adresse et dans les balises SEO. Le nom reste visible dans l'URL du dépôt public et le `git remote`. Pour le masquer aussi, appliquer `MIGRATION-ORG.md` (transfert vers `KeffStation/keffstation`) puis adapter le CNAME.
