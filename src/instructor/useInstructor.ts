import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { useNarrator } from "../voice";
import { InstructorSequencer, type Speaker } from "./sequencer";
import { tourStepsFor } from "./tour";
import type { InstructorState } from "./types";

/**
 * React glue for the tour sequencer.
 *
 * The sequencer itself owns every rule (gating, stale utterance ids, skipping),
 * so this hook only does three things:
 *  - keeps one sequencer per route for the component lifetime,
 *  - forwards narrator events into it,
 *  - re-renders the caller whenever the sequencer emits a new state.
 *
 * Steps are chosen at start() time from the current pathname, so a tour never
 * spotlights an anchor that the current page does not render.
 */

const IDLE_STATE: InstructorState = {
  phase: "idle",
  index: -1,
  total: 0,
  step: null,
  seen: [],
  captionsOnly: false,
};

export function useInstructor(): {
  state: InstructorState;
  start: () => void;
  next: () => void;
  back: () => void;
  skipStep: () => void;
  skipAll: () => void;
  active: boolean;
} {
  const location = useLocation();
  const { narrator, prefs } = useNarrator();
  const [state, setState] = useState<InstructorState>(IDLE_STATE);

  // A ref keeps start()/next() stable while still reading the live route.
  const pathRef = useRef(location.pathname);
  pathRef.current = location.pathname;

  const speaker = useMemo<Speaker>(
    () => ({
      speak: (text: string, id: string) => narrator.speak(text, id),
      cancel: () => narrator.cancel(),
    }),
    [narrator],
  );

  const sequencerRef = useRef<{ route: string; sequencer: InstructorSequencer } | null>(null);
  const unsubscribeRef = useRef<(() => void) | null>(null);

  // The tour starts from a click, so read the live preference rather than a
  // value captured when the hook first rendered.
  const enabledRef = useRef(prefs.enabled);
  enabledRef.current = prefs.enabled;

  // One narrator subscription for the life of the component. The sequencer is
  // looked up per event so a route restart still receives completion events.
  useEffect(() => {
    const unsubscribe = narrator.subscribe((event) => {
      sequencerRef.current?.sequencer.onNarratorEvent(event);
    });
    return () => {
      unsubscribe();
      unsubscribeRef.current?.();
      unsubscribeRef.current = null;
      sequencerRef.current?.sequencer.dispose();
      sequencerRef.current = null;
    };
  }, [narrator]);

  const ensureSequencer = useCallback((): InstructorSequencer => {
    const route = pathRef.current;
    const current = sequencerRef.current;
    if (current && current.route === route) return current.sequencer;

    // Starting on a new page: the old step list no longer matches the DOM.
    unsubscribeRef.current?.();
    current?.sequencer.dispose();

    const sequencer = new InstructorSequencer(tourStepsFor(route), speaker);
    // Narration off means captions only: the tour must never speak while the
    // shell says "Sound off", and must never gate a step on silent audio.
    if (!enabledRef.current) sequencer.setCaptionsOnly(true);
    unsubscribeRef.current = sequencer.subscribe(setState);
    sequencerRef.current = { route, sequencer };
    return sequencer;
  }, [speaker]);

  // Honour a mid-tour toggle in both directions.
  useEffect(() => {
    sequencerRef.current?.sequencer.setCaptionsOnly(!prefs.enabled);
  }, [prefs.enabled]);

  // A tour that outlives navigation would spotlight anchors from the previous
  // page. End it rather than pointing at things that are no longer rendered.
  useEffect(() => {
    const current = sequencerRef.current;
    if (!current || current.route === location.pathname) return;
    current.sequencer.skipAll();
  }, [location.pathname]);

  const start = useCallback(() => {
    const sequencer = ensureSequencer();
    sequencer.start();
    setState(sequencer.getState());
  }, [ensureSequencer]);

  // Navigation commands before a tour exists are no-ops.
  const next = useCallback(() => {
    sequencerRef.current?.sequencer.next();
  }, []);

  const back = useCallback(() => {
    sequencerRef.current?.sequencer.back();
  }, []);

  const skipStep = useCallback(() => {
    sequencerRef.current?.sequencer.skipStep();
  }, []);

  const skipAll = useCallback(() => {
    sequencerRef.current?.sequencer.skipAll();
  }, []);

  const active = state.phase !== "idle" && state.phase !== "done";

  return { state, start, next, back, skipStep, skipAll, active };
}
