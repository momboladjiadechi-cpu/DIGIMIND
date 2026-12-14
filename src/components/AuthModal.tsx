import { useState } from 'react';
import { X } from 'lucide-react';
import { UserAccount } from '../types';

interface AuthModalProps {
  initialMode?: 'register' | 'login';
  onClose: () => void;
  onSuccess: (account: UserAccount, mode: 'register' | 'login') => void;
}

export function AuthModal({
  initialMode = 'register',
  onClose,
  onSuccess,
}: AuthModalProps) {
  const [mode, setMode] = useState<'register' | 'login'>(initialMode);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    if (mode === 'register') {
      if (
        !firstName.trim() ||
        !lastName.trim() ||
        !phone.trim() ||
        !cleanEmail ||
        !password.trim()
      ) {
        setError('Remplis tous les champs obligatoires pour continuer.');
        return;
      }
      if (password.length < 8) {
        setError('Le mot de passe doit contenir au moins 8 caractères.');
        return;
      }
      setError('');
      setPassword('');
      onSuccess(
        {
          firstName: firstName.trim().slice(0, 60),
          lastName: lastName.trim().slice(0, 60),
          phone: phone.trim().slice(0, 30),
          email: cleanEmail.slice(0, 120),
          role: 'member',
          createdAt: new Date().toLocaleDateString('fr-FR'),
        },
        'register',
      );
    } else {
      if (!cleanEmail || !password.trim()) {
        setError('Saisis ton email et ton mot de passe.');
        return;
      }
      setError('');
      setPassword('');
      onSuccess(
        {
          firstName: cleanEmail.split('@')[0].slice(0, 40),
          lastName: '',
          phone: '',
          email: cleanEmail.slice(0, 120),
          role: 'member',
          createdAt: new Date().toLocaleDateString('fr-FR'),
        },
        'login',
      );
    }
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-[#3B2212]/65 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={mode === 'register' ? 'Créer un compte' : 'Connexion'}
    >
      <div
        className="relative w-full max-w-md rounded-3xl bg-[#FFFCF6] p-6 text-[#3B2212] shadow-2xl sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Fermer"
          className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-xl bg-[#EFE5D3] text-[#3B2212] hover:bg-[#3B2212] hover:text-[#FFFCF6]"
        >
          <X className="h-4 w-4" />
        </button>

        <h2 className="text-2xl font-bold text-[#3B2212]">
          {mode === 'register' ? (
            <>
              Créer un <span className="italic font-semibold">compte</span>
            </>
          ) : (
            <span className="italic font-semibold">Connexion</span>
          )}
        </h2>
        <p className="mt-1 text-xs font-medium text-[#6B3F22]">
          Inscris-toi pour acheter ton billet et retrouver tes pass.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
          {mode === 'register' && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#3B2212]">
                    Prénom
                  </label>
                  <input
                    type="text"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="Jémia"
                    className="min-h-[42px] w-full rounded-xl border border-[#6B3F22]/25 bg-[#F8F3EA] px-3 text-sm text-[#3B2212] focus:border-[#3B2212] focus:outline-none focus:ring-2 focus:ring-[#E9A820]/30"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#3B2212]">
                    Nom
                  </label>
                  <input
                    type="text"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="ADECHI"
                    className="min-h-[42px] w-full rounded-xl border border-[#6B3F22]/25 bg-[#F8F3EA] px-3 text-sm text-[#3B2212] focus:border-[#3B2212] focus:outline-none focus:ring-2 focus:ring-[#E9A820]/30"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#3B2212]">
                  Téléphone
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="01 97 00 00 00"
                  className="min-h-[42px] w-full rounded-xl border border-[#6B3F22]/25 bg-[#F8F3EA] px-3 text-sm text-[#3B2212] focus:border-[#3B2212] focus:outline-none focus:ring-2 focus:ring-[#E9A820]/30"
                />
              </div>
            </>
          )}

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#3B2212]">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="exemple@email.com"
              className="min-h-[42px] w-full rounded-xl border border-[#6B3F22]/25 bg-[#F8F3EA] px-3 text-sm text-[#3B2212] focus:border-[#3B2212] focus:outline-none focus:ring-2 focus:ring-[#E9A820]/30"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#3B2212]">
              Mot de passe
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="min-h-[42px] w-full rounded-xl border border-[#6B3F22]/25 bg-[#F8F3EA] px-3 text-sm text-[#3B2212] focus:border-[#3B2212] focus:outline-none focus:ring-2 focus:ring-[#E9A820]/30"
            />
          </div>

          {error && (
            <p className="rounded-xl bg-[#3B2212]/10 p-2.5 text-xs font-semibold text-[#3B2212]">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="mt-2 inline-flex min-h-[46px] w-full items-center justify-center rounded-full bg-[#3B2212] text-sm font-bold text-[#FFFCF6] transition-colors hover:bg-[#6B3F22]"
          >
            {mode === 'register' ? "S'inscrire" : 'Se connecter'}
          </button>

          <p className="pt-1 text-center text-xs text-[#6B3F22]">
            {mode === 'register' ? 'Déjà un compte ? ' : 'Pas encore de compte ? '}
            <button
              type="button"
              onClick={() => {
                setMode(mode === 'register' ? 'login' : 'register');
                setError('');
              }}
              className="font-bold text-[#3B2212] underline underline-offset-4"
            >
              {mode === 'register' ? 'Se connecter' : "S'inscrire"}
            </button>
          </p>
        </form>
      </div>
    </div>
  );
}
