import React, { useCallback, useEffect, useState } from 'react';
import { Search, Sun, Moon, Database } from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { fetchInitialStaticWiki } from './lib/wikiClient';
import {
  Affiliation,
  CalendarDay,
  GameCharacter,
  GameItem,
  GameSpecies,
  TimetableSlot,
  WikiDataset,
  WikiSection,
} from './types/wiki';
import { Header } from './components/Header';
import { OverviewSection } from './components/OverviewSection';
import { CharactersSection } from './components/CharactersSection';
import { CatalogSection } from './components/CatalogSection';
import { CalendarSection } from './components/CalendarSection';
import { WorldSection } from './components/WorldSection';
import {
  AffiliationEditorModal,
  BulkImportModal,
  CalendarEditorModal,
  CharacterDetailModal,
  CharacterEditorModal,
  ItemDetailModal,
  ItemEditorModal,
  SpeciesEditorModal,
  TimetableEditorModal,
} from './components/EditorModals';

function WikiAppShell() {
  const { user, idToken, loading: authLoading, authError, signInWithGoogle, signOut, getFreshToken } =
    useAuth();

  const [isNightTheme, setIsNightTheme] = useState(false);
  const [activeSection, setActiveSection] = useState<WikiSection>('overview');
  const [selectedDay, setSelectedDay] = useState<number>(1);
  const [searchQuery, setSearchQuery] = useState('');

  const [data, setData] = useState<WikiDataset | null>(null);
  const [dataLoading, setDataLoading] = useState(true);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Detail / Editor modals
  const [showImport, setShowImport] = useState(false);
  const [detailChar, setDetailChar] = useState<GameCharacter | null>(null);
  const [detailItem, setDetailItem] = useState<GameItem | null>(null);

  const [editChar, setEditChar] = useState<{ open: boolean; value: GameCharacter | null }>({
    open: false,
    value: null,
  });
  const [editItem, setEditItem] = useState<{ open: boolean; value: GameItem | null }>({
    open: false,
    value: null,
  });
  const [editSpecies, setEditSpecies] = useState<{ open: boolean; value: GameSpecies | null }>({
    open: false,
    value: null,
  });
  const [editDay, setEditDay] = useState<CalendarDay | null>(null);
  const [editAffiliation, setEditAffiliation] = useState<Affiliation | null>(null);
  const [editTimetable, setEditTimetable] = useState<TimetableSlot | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (isNightTheme) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [isNightTheme]);

  const loadWiki = useCallback(async () => {
    setDataLoading(true);
    setErrorBanner(null);
    try {
      if (user && idToken) {
        const res = await fetch('/api/wiki', {
          headers: {
            Authorization: `Bearer ${idToken}`,
          },
        });
        if (!res.ok) {
          const errJson = await res.json().catch(() => ({}));
          throw new Error(errJson.error || '데이터를 불러오지 못했습니다.');
        }
        const liveData: WikiDataset = await res.json();
        setData(liveData);
      } else {
        const staticData = await fetchInitialStaticWiki();
        setData(staticData);
      }
    } catch (err: any) {
      console.error('Failed to load wiki:', err);
      setErrorBanner(err.message || '위키 데이터를 불러오는 중 오류가 발생했습니다.');
      // Keep interactive fallback if static snapshot succeeds
      if (!data) {
        try {
          const fallback = await fetchInitialStaticWiki();
          setData(fallback);
        } catch {
          // ignore
        }
      }
    } finally {
      setDataLoading(false);
    }
  }, [user, idToken]);

  useEffect(() => {
    if (!authLoading) {
      loadWiki();
    }
  }, [authLoading, loadWiki]);

  const authorizedPost = async (url: string, body: unknown) => {
    const token = await getFreshToken();
    if (!token) throw new Error('로그인이 필요합니다.');
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || '저장에 실패했습니다.');
    }
    return res.json();
  };

  const authorizedDelete = async (url: string) => {
    const token = await getFreshToken();
    if (!token) throw new Error('로그인이 필요합니다.');
    const res = await fetch(url, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || '삭제에 실패했습니다.');
    }
    return res.json();
  };

  const handleSaveCharacter = async (val: GameCharacter) => {
    setSaving(true);
    setErrorBanner(null);
    try {
      await authorizedPost('/api/wiki/characters', val);
      setEditChar({ open: false, value: null });
      await loadWiki();
    } catch (err: any) {
      setErrorBanner(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteCharacter = async (characterId: string) => {
    setErrorBanner(null);
    try {
      await authorizedDelete(`/api/wiki/characters/${encodeURIComponent(characterId)}`);
      await loadWiki();
    } catch (err: any) {
      setErrorBanner(err.message);
    }
  };

  const handleSaveItem = async (val: GameItem) => {
    setSaving(true);
    setErrorBanner(null);
    try {
      await authorizedPost('/api/wiki/items', val);
      setEditItem({ open: false, value: null });
      await loadWiki();
    } catch (err: any) {
      setErrorBanner(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteItem = async (name: string) => {
    setErrorBanner(null);
    try {
      await authorizedDelete(`/api/wiki/items/${encodeURIComponent(name)}`);
      await loadWiki();
    } catch (err: any) {
      setErrorBanner(err.message);
    }
  };

  const handleSaveSpecies = async (val: GameSpecies) => {
    setSaving(true);
    setErrorBanner(null);
    try {
      await authorizedPost('/api/wiki/species', val);
      setEditSpecies({ open: false, value: null });
      await loadWiki();
    } catch (err: any) {
      setErrorBanner(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteSpecies = async (name: string) => {
    setErrorBanner(null);
    try {
      await authorizedDelete(`/api/wiki/species/${encodeURIComponent(name)}`);
      await loadWiki();
    } catch (err: any) {
      setErrorBanner(err.message);
    }
  };

  const handleSaveCalendarDay = async (val: CalendarDay) => {
    setSaving(true);
    setErrorBanner(null);
    try {
      await authorizedPost('/api/wiki/calendar', val);
      setEditDay(null);
      await loadWiki();
    } catch (err: any) {
      setErrorBanner(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleSaveAffiliation = async (val: Affiliation) => {
    setSaving(true);
    setErrorBanner(null);
    try {
      await authorizedPost('/api/wiki/affiliations', val);
      setEditAffiliation(null);
      await loadWiki();
    } catch (err: any) {
      setErrorBanner(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleSaveTimetable = async (val: TimetableSlot) => {
    setSaving(true);
    setErrorBanner(null);
    try {
      await authorizedPost('/api/wiki/timetable', val);
      setEditTimetable(null);
      await loadWiki();
    } catch (err: any) {
      setErrorBanner(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleBulkImport = async (table: string, rows: Record<string, any>[]) => {
    setSaving(true);
    setErrorBanner(null);
    try {
      const result = await authorizedPost('/api/wiki/import', { table, rows });
      if (result.data) {
        setData(result.data);
      } else {
        await loadWiki();
      }
      setShowImport(false);
    } catch (err: any) {
      setErrorBanner(err.message);
    } finally {
      setSaving(false);
    }
  };

  const openItemByName = (name: string) => {
    const found = data?.items.find((i) => i.name === name);
    if (found) setDetailItem(found);
  };

  const openCharById = (id: string) => {
    const found = data?.characters.find((c) => c.characterId === id);
    if (found) setDetailChar(found);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F0] text-[#1C1917] dark:bg-[#0D1017] dark:text-[#F4F1EA] transition-colors duration-200">
      <Header
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        user={user}
        authLoading={authLoading}
        onSignIn={signInWithGoogle}
        onSignOut={signOut}
      />

      {/* Workspace Toolbar below header */}
      <div className="border-b border-stone-200/80 dark:border-slate-800/80 bg-[#F2ECE1]/50 dark:bg-[#11151E]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[220px] max-w-md">
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search..."
              aria-label="Search wiki"
              className="w-full pl-9 pr-3 py-1.5 text-xs rounded-md border border-stone-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-stone-900 dark:text-stone-100 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-[#8C4A27]/40 dark:focus:ring-[#C89B54]/40"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Day / Night Theme Toggle */}
            <div
              role="group"
              aria-label="낮/밤 테마 전환"
              className="flex items-center p-0.5 bg-stone-200/80 dark:bg-slate-800 rounded-md text-xs"
            >
              <button
                type="button"
                onClick={() => setIsNightTheme(false)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  !isNightTheme
                    ? 'bg-white text-stone-950 shadow-sm'
                    : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
                }`}
              >
                <Sun className="w-3.5 h-3.5" />
                낮
              </button>
              <button
                type="button"
                onClick={() => setIsNightTheme(true)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  isNightTheme
                    ? 'bg-slate-900 text-amber-300 shadow-sm'
                    : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
                }`}
              >
                <Moon className="w-3.5 h-3.5" />
                밤
              </button>
            </div>

            {user && (
              <button
                type="button"
                onClick={() => setShowImport(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-stone-300 dark:border-slate-700 bg-white/80 dark:bg-slate-900 text-stone-800 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-slate-800 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Database className="w-3.5 h-3.5" />
                JSON 가져오기
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
        {(errorBanner || authError) && (
          <div
            role="alert"
            className="flex items-center justify-between gap-4 px-4 py-3 text-xs rounded-md border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/60 text-rose-900 dark:text-rose-200"
          >
            <span>{errorBanner || authError}</span>
            <button
              type="button"
              onClick={() => setErrorBanner(null)}
              className="underline shrink-0 cursor-pointer"
            >
              닫기
            </button>
          </div>
        )}

        {!user && !authLoading && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 text-xs rounded-md border border-stone-200 dark:border-slate-800 bg-[#F2ECE1]/60 dark:bg-[#151A24]">
            <span className="text-stone-700 dark:text-stone-300">
              현재 열람 전용 모드로 보고 계십니다. 항목을 추가·수정하거나 JSON을 가져오려면 Google 계정으로 로그인해 주세요.
            </span>
            <button
              type="button"
              onClick={signInWithGoogle}
              className="font-semibold text-[#8C4A27] dark:text-[#C89B54] hover:underline whitespace-nowrap self-start sm:self-auto cursor-pointer"
            >
              로그인하여 편집 시작하기
            </button>
          </div>
        )}

        {dataLoading || !data ? (
          <div className="space-y-6 animate-pulse">
            <div className="h-44 rounded-lg bg-stone-200/70 dark:bg-slate-800/60" />
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-24 rounded-lg bg-stone-200/70 dark:bg-slate-800/60" />
              ))}
            </div>
          </div>
        ) : (
          <>
            {activeSection === 'overview' && (
              <OverviewSection
                data={data}
                onNavigate={setActiveSection}
                onSelectCharacter={(c) => setDetailChar(c)}
                onSelectDay={(d) => setSelectedDay(d)}
                onOpenImport={() => setShowImport(true)}
                isAuthenticated={Boolean(user)}
              />
            )}

            {activeSection === 'characters' && (
              <CharactersSection
                data={data}
                searchQuery={searchQuery}
                isAuthenticated={Boolean(user)}
                onSelectCharacter={(c) => setDetailChar(c)}
                onSelectItemByName={openItemByName}
                onAddCharacter={() => setEditChar({ open: true, value: null })}
                onEditCharacter={(c) => setEditChar({ open: true, value: c })}
                onDeleteCharacter={handleDeleteCharacter}
              />
            )}

            {activeSection === 'catalog' && (
              <CatalogSection
                data={data}
                searchQuery={searchQuery}
                isAuthenticated={Boolean(user)}
                onSelectItem={(it) => setDetailItem(it)}
                onSelectCharacterById={openCharById}
                onSelectDay={(d) => {
                  setSelectedDay(d);
                  setActiveSection('calendar');
                }}
                onAddItem={() => setEditItem({ open: true, value: null })}
                onEditItem={(it) => setEditItem({ open: true, value: it })}
                onDeleteItem={handleDeleteItem}
                onAddSpecies={() => setEditSpecies({ open: true, value: null })}
                onEditSpecies={(sp) => setEditSpecies({ open: true, value: sp })}
                onDeleteSpecies={handleDeleteSpecies}
              />
            )}

            {activeSection === 'calendar' && (
              <CalendarSection
                data={data}
                selectedDay={selectedDay}
                onSelectDay={setSelectedDay}
                searchQuery={searchQuery}
                isAuthenticated={Boolean(user)}
                onEditDay={(d) => setEditDay(d)}
                onSelectItem={(it) => setDetailItem(it)}
                onSelectCharacter={(c) => setDetailChar(c)}
              />
            )}

            {activeSection === 'world' && (
              <WorldSection
                data={data}
                isAuthenticated={Boolean(user)}
                onSelectCharacter={(c) => setDetailChar(c)}
                onEditAffiliation={(a) => setEditAffiliation(a)}
                onEditTimetable={(s) => setEditTimetable(s)}
              />
            )}
          </>
        )}
      </main>

      <footer className="border-t border-stone-200 dark:border-slate-800 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-500 dark:text-stone-400">
          <span>Mystic Day and Night (MDNN) Archive Wiki</span>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setActiveSection('overview')}
              className="hover:text-stone-800 dark:hover:text-stone-200 cursor-pointer"
            >
              Overview
            </button>
            <button
              type="button"
              onClick={() => setActiveSection('characters')}
              className="hover:text-stone-800 dark:hover:text-stone-200 cursor-pointer"
            >
              Characters
            </button>
            <button
              type="button"
              onClick={() => setActiveSection('calendar')}
              className="hover:text-stone-800 dark:hover:text-stone-200 cursor-pointer"
            >
              Calendar
            </button>
          </div>
        </div>
      </footer>

      {/* Modals */}
      {showImport && (
        <BulkImportModal
          saving={saving}
          onImport={handleBulkImport}
          onClose={() => setShowImport(false)}
        />
      )}

      {detailChar && data && (
        <CharacterDetailModal
          character={detailChar}
          data={data}
          onClose={() => setDetailChar(null)}
          onSelectItem={(it) => {
            setDetailChar(null);
            setDetailItem(it);
          }}
        />
      )}

      {detailItem && data && (
        <ItemDetailModal
          item={detailItem}
          data={data}
          onClose={() => setDetailItem(null)}
          onSelectDay={(d) => {
            setDetailItem(null);
            setSelectedDay(d);
            setActiveSection('calendar');
          }}
          onSelectCharacter={(c) => {
            setDetailItem(null);
            setDetailChar(c);
          }}
        />
      )}

      {editChar.open && data && (
        <CharacterEditorModal
          initial={editChar.value}
          data={data}
          saving={saving}
          onSave={handleSaveCharacter}
          onClose={() => setEditChar({ open: false, value: null })}
        />
      )}

      {editItem.open && (
        <ItemEditorModal
          initial={editItem.value}
          saving={saving}
          onSave={handleSaveItem}
          onClose={() => setEditItem({ open: false, value: null })}
        />
      )}

      {editSpecies.open && data && (
        <SpeciesEditorModal
          initial={editSpecies.value}
          data={data}
          saving={saving}
          onSave={handleSaveSpecies}
          onClose={() => setEditSpecies({ open: false, value: null })}
        />
      )}

      {editDay && (
        <CalendarEditorModal
          day={editDay}
          saving={saving}
          onSave={handleSaveCalendarDay}
          onClose={() => setEditDay(null)}
        />
      )}

      {editAffiliation && (
        <AffiliationEditorModal
          affiliation={editAffiliation}
          saving={saving}
          onSave={handleSaveAffiliation}
          onClose={() => setEditAffiliation(null)}
        />
      )}

      {editTimetable && (
        <TimetableEditorModal
          slot={editTimetable}
          saving={saving}
          onSave={handleSaveTimetable}
          onClose={() => setEditTimetable(null)}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <WikiAppShell />
    </AuthProvider>
  );
}
