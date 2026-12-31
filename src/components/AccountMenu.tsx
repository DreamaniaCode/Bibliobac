import {useState} from 'react';
import {CheckCircle2, Cloud, Loader2, LogIn, LogOut, UserCircle2, X} from 'lucide-react';
import {
  LEVEL_LABELS,
  MOROCCAN_ACADEMIES,
  useAuth,
  type StudentLevel,
} from '../contexts/AuthContext';

export function AccountMenu() {
  const {user, profile, authReady, authBusy, authError, signInWithGoogle, logout, updateStudentProfile, clearAuthError} =
    useAuth();

  const [modalOpen, setModalOpen] = useState(false);
  const [nameInput, setNameInput] = useState('');
  const [levelInput, setLevelInput] = useState<StudentLevel>('1ere-bac-sciences');
  const [academyInput, setAcademyInput] = useState<string>(MOROCCAN_ACADEMIES[0]);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  const openProfile = () => {
    setNameInput(profile?.displayName ?? user?.displayName ?? '');
    setLevelInput(profile?.level ?? '1ere-bac-sciences');
    setAcademyInput(profile?.academy ?? MOROCCAN_ACADEMIES[0]);
    setSavedMsg(null);
    clearAuthError();
    setModalOpen(true);
  };

  const handleSave = async () => {
    setSaving(true);
    setSavedMsg(null);
    try {
      await updateStudentProfile({
        displayName: nameInput,
        level: levelInput,
        academy: academyInput,
      });
      setSavedMsg('Profil enregistré.');
    } catch {
      setSavedMsg('Impossible de sauvegarder pour le moment.');
    } finally {
      setSaving(false);
    }
  };

  if (!authReady) {
    return (
      <div className="h-9 rounded-lg bg-[#EBE3D7]/60 animate-pulse" aria-hidden="true" />
    );
  }

  return (
    <>
      {user ? (
        <button
          type="button"
          onClick={openProfile}
          className="w-full flex items-center gap-2.5 rounded-lg border border-[#E2D9CB] bg-white px-2.5 py-2 text-left hover:bg-[#FBF9F5] transition-colors"
        >
          {user.photoURL ? (
            <img
              src={user.photoURL}
              alt={profile?.displayName ?? 'Profil élève'}
              referrerPolicy="no-referrer"
              className="w-8 h-8 rounded-full object-cover shrink-0 border border-[#E5DDD0]"
            />
          ) : (
            <UserCircle2 className="w-7 h-7 text-[#1E3A5F] shrink-0" />
          )}
          <span className="min-w-0 flex-1">
            <span className="block text-xs font-medium text-[#1C1917] truncate">
              {profile?.displayName ?? user.displayName ?? 'Élève connecté'}
            </span>
            <span className="flex items-center gap-1 text-[10px] text-[#166534]">
              <Cloud className="w-3 h-3 shrink-0" />
              <span className="truncate">{profile?.academy ?? 'Synchronisé'}</span>
            </span>
          </span>
        </button>
      ) : (
        <button
          type="button"
          disabled={authBusy}
          onClick={() => void signInWithGoogle()}
          className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-[#1E3A5F]/25 bg-white px-3 py-2 text-xs font-medium text-[#1E3A5F] hover:bg-[#1E3A5F] hover:text-white transition-colors min-h-[38px]"
        >
          {authBusy ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <LogIn className="w-3.5 h-3.5" />
          )}
          <span>Connexion élève (Google)</span>
        </button>
      )}

      {authError && !modalOpen && (
        <p className="text-[11px] leading-snug text-[#9A3412]">{authError}</p>
      )}

      {modalOpen && user && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1917]/45 backdrop-blur-xs p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalOpen(false);
          }}
        >
          <div className="w-full max-w-md bg-white border border-[#E5DDD0] rounded-2xl shadow-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-[#EBE3D7] flex items-center justify-between gap-3 bg-[#FBF9F5]">
              <div>
                <p className="text-xs font-medium text-[#9A3412]">Compte synchronisé</p>
                <h2 className="font-display text-xl font-medium text-[#1C1917]">Mon profil 1ère Bac</h2>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Fermer"
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[#574F46] hover:bg-[#EBE3D7]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="flex items-center gap-3 pb-3 border-b border-[#EBE3D7]">
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="w-11 h-11 rounded-full object-cover border border-[#E5DDD0]"
                  />
                ) : (
                  <UserCircle2 className="w-11 h-11 text-[#1E3A5F]" />
                )}
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[#1C1917] truncate">{user.email}</p>
                  <p className="text-xs text-[#166534] inline-flex items-center gap-1">
                    <Cloud className="w-3.5 h-3.5" />
                    <span>Progression & examens sauvegardés en ligne</span>
                  </p>
                </div>
              </div>

              <label className="block space-y-1">
                <span className="text-xs font-medium text-[#574F46]">Nom affiché</span>
                <input
                  type="text"
                  maxLength={100}
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  className="w-full rounded-lg border border-[#E5DDD0] bg-[#FBF9F5] px-3 py-2 text-sm text-[#1C1917]"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-medium text-[#574F46]">Filière 1ère Bac</span>
                <select
                  value={levelInput}
                  onChange={(e) => setLevelInput(e.target.value as StudentLevel)}
                  className="w-full rounded-lg border border-[#E5DDD0] bg-[#FBF9F5] px-3 py-2 text-sm text-[#1C1917]"
                >
                  {(Object.keys(LEVEL_LABELS) as StudentLevel[]).map((key) => (
                    <option key={key} value={key}>
                      {LEVEL_LABELS[key]}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-medium text-[#574F46]">Académie régionale (AREF)</span>
                <select
                  value={academyInput}
                  onChange={(e) => setAcademyInput(e.target.value)}
                  className="w-full rounded-lg border border-[#E5DDD0] bg-[#FBF9F5] px-3 py-2 text-sm text-[#1C1917]"
                >
                  {MOROCCAN_ACADEMIES.map((a) => (
                    <option key={a} value={a}>
                      {a}
                    </option>
                  ))}
                </select>
              </label>

              {savedMsg && (
                <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#166534]">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{savedMsg}</span>
                </p>
              )}

              {authError && <p className="text-xs text-[#9A3412]">{authError}</p>}

              <div className="pt-2 flex items-center justify-between gap-3">
                <button
                  type="button"
                  disabled={authBusy}
                  onClick={() => {
                    void logout();
                    setModalOpen(false);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5DDD0] px-3.5 py-2 text-xs font-medium text-[#9A3412] hover:bg-[#9A3412]/6 min-h-[38px]"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Déconnexion</span>
                </button>

                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void handleSave()}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#1E3A5F] px-5 py-2 text-xs font-medium text-white hover:bg-[#152A46] disabled:opacity-50 min-h-[38px]"
                >
                  {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Enregistrer</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
