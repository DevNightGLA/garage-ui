import { Role } from '../core/auth/auth.models';

/**
 * Notice d'utilisation (PDF, dans `public/notices`) de chaque profil. Un profil sans notice n'a pas le lien au menu.
 * Sources et génération : `notices/README.md`.
 */
export const NOTICES: Partial<Record<Role, string>> = {
  LOCATAIRE: 'notice-locataire.pdf',
  GESTIONNAIRE: 'notice-gestionnaire.pdf',
  CONSULTANT: 'notice-consultant.pdf',
  ADMIN: 'notice-admin.pdf',
};
