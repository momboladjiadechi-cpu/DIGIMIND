# Security Summary

**Reviewed Files**: 9
**Issues Resolved**: 4 (local app) · **External Follow-Up**: Supabase/Lovable instance (`supabase/security_hardening.sql` generated)

> Les failles signalées (`discovered_events`, `event_reviews`, `/admin` signup `disable_signup: false`, `admin_set_admin` RPC et `user_metadata` JWT) concernent une instance externe **Supabase / Lovable** (`c--aac5abae-8747-4596-9cef-35b7add27044-prod.lovable.cloud`) qui n'est pas connectée à cet espace de travail. Un script SQL complet de correction prêt à exécuter a été créé dans `supabase/security_hardening.sql`. En parallèle, l'application **KulturMap** présente dans cet espace de travail a été auditée et durcie.

### Issues Resolved
| Area | File | Line | What Was Happening | Impact | Status | How It Was Fixed |
|---|---|---|---|---|---|---|
| Account role & password field | `src/types.ts`, `src/components/AuthModal.tsx`, `src/App.tsx` | 161, 20, 173 | Le type `UserAccount` comportait un champ optionnel `password`, et la lecture `localStorage` ne filtrait pas un éventuel rôle falsifié. | Medium | Fixed | Suppression du champ `password` du type `UserAccount`, nettoyage du champ mot de passe dès soumission (longueur min. 8), rôle fixe `'member'` et assainissement strict lors de la lecture `localStorage`. |
| Review author spoofing & bounds | `src/components/EventDetailModal.tsx` | 156, 186 | Un utilisateur connecté pouvait saisir un auteur d'avis arbitraire et les champs texte/quantité n'avaient pas de bornes strictes. | Medium | Fixed | L'auteur d'un avis est désormais verrouillé sur le compte connecté, la quantité est bornée au stock disponible (max 10) et les longueurs texte / notes (1–5) sont vérifiées. |
| Uploaded image validation | `src/components/PromoterFlow.tsx` | 117 | L'import de fichier acceptait `image/*` (y compris SVG) sans contrôle de taille ni vérification de schéma d'URL. | Medium | Fixed | Validation stricte des types MIME raster (`image/jpeg`, `image/png`, `image/webp`), limite de 2 Mo, vérification d'URL sécurisée (`https:`, chemin relatif ou data-URI raster) et bornage du prix (`100` à `5 000 000`). |
| External link hardening | `src/components/EventDetailModal.tsx`, `src/components/InfoSections.tsx` | 375, 253 | Certains liens `target="_blank"` utilisaient seulement `rel="noreferrer"`. | Low | Fixed | Ajout de `rel="noopener noreferrer"` sur tous les liens externes ouvrant un nouvel onglet. |
| Supabase RLS & `discovered_events` | `supabase/security_hardening.sql` | 54 | Sur l'instance externe Supabase, un compte `authenticated` standard pouvait modifier (`PATCH`) ou supprimer (`DELETE`) des événements. | High | Needs Follow-Up | Exécuter `supabase/security_hardening.sql` dans le SQL Editor Supabase pour restreindre `INSERT/UPDATE/DELETE` à `public.is_admin()`. |
| Supabase `event_reviews` author spoofing | `supabase/security_hardening.sql` | 91 | Sur l'instance externe Supabase, un utilisateur pouvait insérer un avis avec un nom d'auteur arbitraire. | High | Needs Follow-Up | Le script active une policy `auth.uid() = user_id` et un trigger `enforce_review_author` qui force `user_id` et le nom vérifié côté serveur. |
| Open `/admin` signup & `admin_set_admin` RPC (F1 & F2) | `supabase/security_hardening.sql` | 13, 152 | Inscription ouverte (`disable_signup: false`) sur `/admin` et risque d'escalade de privilèges via `admin_set_admin` ou `user_metadata`. | High | Needs Follow-Up | Retirer le bouton « Créer un compte » de `/admin`, désactiver les inscriptions admin publiques dans Supabase Auth, et exécuter le script SQL (`user_roles` immuable + vérification `public.is_admin()` dans `admin_set_admin` et `admin_list_admins`). |

### Safeguards Verified
| Area | File | How It's Protected |
|---|---|---|
| Dependencies | `bun.lock` | `bun audit` exécuté sur 261 paquets : **0 vulnérabilité trouvée**. |
| Safe Rendering | `src/` | Aucun `dangerouslySetInnerHTML`, `innerHTML`, `eval` ou injection HTML brute détecté. |
| Secrets & Keys | `.env.example`, `src/` | Aucune clé privée ni jeton sensible codé en dur côté client. |
| Least-Privilege Client State | `src/App.tsx`, `src/components/AuthModal.tsx` | Les profils lus depuis `localStorage` sont reconstruits champ par champ avec `role: 'member'`. |

## PoC Verification

### Tampered `role` / `admin` injection in local account state
| Field | Value |
|---|---|
| Issue Type | Client-Side Privilege Injection |
| Impact | Medium |
| Affected File | `src/App.tsx:173` |
| Test Scenario | Injection manuelle de `{"email":"test@example.com","firstName":"Test","admin":true,"is_admin":true,"role":"admin"}` dans `localStorage["kulturmap_account_v1"]` |

#### How It Was Fixed
Lors de l'initialisation, l'application ne fait plus confiance à l'objet brut stocké : elle ne conserve que les champs autorisés (`firstName`, `lastName`, `phone`, `email`, `createdAt`) avec des longueurs bornées et force systématiquement `role: 'member'`.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | L'utilisateur recharge la page avec `admin: true, role: "admin"` dans `localStorage` | Objet brut lu par `readStorage` |
| 2 | Le parseur reconstruit un nouvel objet `UserAccount` à `src/App.tsx:173` | `admin`, `is_admin` et `role: "admin"` sont ignorés ; `role` est forcé à `'member'` |
| 3 | L'état React ne contient aucun drapeau admin | **Handled Safely** |

#### Conclusion
**Fix Verified** - Aucune propriété privilégiée injectée dans le navigateur ne peut être conservée ou interprétée par l'application.

### SVG / Scripted Image Upload in Promoter Form
| Field | Value |
|---|---|
| Issue Type | Unsafe File Upload |
| Impact | Medium |
| Affected File | `src/components/PromoterFlow.tsx:117` |
| Test Scenario | Sélection d'un fichier `.svg` ou d'une image de 5 Mo via l'input d'upload |

#### How It Was Fixed
La fonction `handleImageUpload` vérifie désormais la liste blanche MIME (`image/jpeg`, `image/png`, `image/webp`) et la taille maximale (2 Mo), puis revalide le schéma de l'URL avant de l'afficher ou de la publier.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Fichier `.svg` soumis à `handleImageUpload` | Entre dans le gestionnaire `onChange` |
| 2 | Vérification `!ALLOWED_IMAGE_TYPES.has(file.type)` à `PromoterFlow.tsx:131` | Rejet immédiat, `e.target.value` réinitialisé |
| 3 | Aucune image non raster n'est lue ni affichée | **Handled Safely** |

#### Conclusion
**Fix Verified** - Seuls les formats d'image raster sécurisés de moins de 2 Mo sont acceptés.
