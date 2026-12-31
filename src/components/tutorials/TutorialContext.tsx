import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useMemo,
  useEffect,
} from "react";
import {
  TutorialId,
  TutorialSeenMap,
  getSeenTutorials,
  markTutorialSeen,
  resetSingleTutorial,
  resetAllTutorials,
} from "../../utils/tutorials";
import {
  NarrationPreferences,
  NarrationState,
  VoiceOption,
  getNarrationPreferences,
  getNarrationState,
  getAvailableNarrationVoices,
  subscribeNarrationPreferences,
  subscribeNarrationState,
  subscribeNarrationVoices,
  updateNarrationPreferences,
  stopNarration,
  primeNarrationOnGesture,
} from "../../utils/tutorialNarration";

interface TutorialContextValue {
  activeTour: TutorialId | null;
  activeTourSource: "auto" | "manual";
  seenMap: TutorialSeenMap;
  hasSeen: (id: TutorialId) => boolean;
  openTour: (id: TutorialId) => void;
  triggerFirstTimeTour: (id: TutorialId) => void;
  completeTour: (id: TutorialId) => void;
  closeTour: () => void;
  resetTour: (id: TutorialId) => void;
  resetAll: () => void;
  refreshSeenFromStorage: () => void;
  narrationPrefs: NarrationPreferences;
  narrationState: NarrationState;
  narrationVoices: VoiceOption[];
  updateNarrationPrefs: (patch: Partial<NarrationPreferences>) => void;
}

const TutorialContext = createContext<TutorialContextValue | null>(null);

export const TutorialProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [activeTour, setActiveTour] = useState<TutorialId | null>(null);
  const [activeTourSource, setActiveTourSource] = useState<"auto" | "manual">("auto");
  const [seenMap, setSeenMap] = useState<TutorialSeenMap>(() =>
    getSeenTutorials(),
  );
  const [narrationPrefs, setNarrationPrefs] = useState<NarrationPreferences>(() =>
    getNarrationPreferences(),
  );
  const [narrationState, setNarrationState] = useState<NarrationState>(() =>
    getNarrationState(),
  );
  const [narrationVoices, setNarrationVoices] = useState<VoiceOption[]>(() =>
    getAvailableNarrationVoices(),
  );

  useEffect(() => {
    const unsubPrefs = subscribeNarrationPreferences(setNarrationPrefs);
    const unsubState = subscribeNarrationState(setNarrationState);
    const unsubVoices = subscribeNarrationVoices(setNarrationVoices);
    return () => {
      unsubPrefs();
      unsubState();
      unsubVoices();
      stopNarration();
    };
  }, []);

  const updateNarrationPrefs = useCallback(
    (patch: Partial<NarrationPreferences>) => {
      updateNarrationPreferences(patch);
    },
    [],
  );

  const refreshSeenFromStorage = useCallback(() => {
    setSeenMap(getSeenTutorials());
  }, []);

  const hasSeen = useCallback(
    (id: TutorialId) => {
      return seenMap[id] === true;
    },
    [seenMap],
  );

  const openTour = useCallback((id: TutorialId) => {
    primeNarrationOnGesture();
    stopNarration();
    setActiveTourSource("manual");
    setActiveTour(id);
  }, []);

  const triggerFirstTimeTour = useCallback((id: TutorialId) => {
    const latest = getSeenTutorials();
    if (latest[id] === true) return;
    setActiveTour((current) => {
      if (current) return current;
      setActiveTourSource("auto");
      return id;
    });
  }, []);

  const completeTour = useCallback((id: TutorialId) => {
    stopNarration();
    const updated = markTutorialSeen(id);
    setSeenMap(updated);
    setActiveTour((current) => (current === id ? null : current));
  }, []);

  const closeTour = useCallback(() => {
    stopNarration();
    setActiveTour((current) => {
      if (current) {
        const updated = markTutorialSeen(current);
        setSeenMap(updated);
      }
      return null;
    });
  }, []);

  const resetTour = useCallback((id: TutorialId) => {
    const updated = resetSingleTutorial(id);
    setSeenMap(updated);
  }, []);

  const resetAll = useCallback(() => {
    stopNarration();
    const updated = resetAllTutorials();
    setSeenMap(updated);
    setActiveTour(null);
  }, []);

  const value = useMemo<TutorialContextValue>(
    () => ({
      activeTour,
      activeTourSource,
      seenMap,
      hasSeen,
      openTour,
      triggerFirstTimeTour,
      completeTour,
      closeTour,
      resetTour,
      resetAll,
      refreshSeenFromStorage,
      narrationPrefs,
      narrationState,
      narrationVoices,
      updateNarrationPrefs,
    }),
    [
      activeTour,
      activeTourSource,
      seenMap,
      hasSeen,
      openTour,
      triggerFirstTimeTour,
      completeTour,
      closeTour,
      resetTour,
      resetAll,
      refreshSeenFromStorage,
      narrationPrefs,
      narrationState,
      narrationVoices,
      updateNarrationPrefs,
    ],
  );

  return (
    <TutorialContext.Provider value={value}>
      {children}
    </TutorialContext.Provider>
  );
};

export function useTutorial(): TutorialContextValue {
  const ctx = useContext(TutorialContext);
  if (!ctx) {
    throw new Error("useTutorial must be used inside a TutorialProvider");
  }
  return ctx;
}
